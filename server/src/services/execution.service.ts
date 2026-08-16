import { Api, ApiExecutionLog, ApiMetrics, ExecutionStatus } from '@clickapi/types';
import crypto from 'crypto';
import { chromium } from 'playwright-extra';
import stealth from 'puppeteer-extra-plugin-stealth';

chromium.use(stealth());
import { recordingsDB } from '../db/mockStorage';

export class ExecutionService {
  /**
   * Executes a browser workflow via Playwright
   */
  private async interactWithElement(page: any, actionType: 'click' | 'fill' | 'press', selector: string, value?: string, timeout = 15000) {
    await page.waitForSelector(selector, { state: 'attached', timeout });
    const elements = page.locator(selector);
    
    let target = elements.first();
    const count = await elements.count();
    
    if (count > 1) {
        let foundVisible = false;
        // Poll for up to (timeout/500) iterations to find a visible element among the matches
        const maxAttempts = Math.min(30, Math.ceil(timeout / 500));
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const currentCount = await elements.count();
            for (let i = 0; i < currentCount; i++) {
                if (await elements.nth(i).isVisible()) {
                    target = elements.nth(i);
                    foundVisible = true;
                    break;
                }
            }
            if (foundVisible) break;
            await page.waitForTimeout(500);
        }
    }

    if (actionType === 'click') {
        await target.click({ timeout, force: true });
    } else if (actionType === 'fill') {
        await target.fill(value || '', { timeout });
    } else if (actionType === 'press') {
        await target.press(value || 'Enter', { timeout });
    }
  }

  public async executeApi(api: Api, userId: string, inputs: Record<string, unknown>): Promise<ApiExecutionLog> {
    const startTime = Date.now();
    let status: ExecutionStatus = 'running';
    let responseCode = 200;
    let responseBody: Record<string, unknown> | undefined;
    let errorMessage: string | undefined;

    try {
      // 1. Basic validation against API schema
      const endpoint = api.endpoints[0];
      if (!endpoint) throw new Error('API has no configured endpoints');

      const missingParams = endpoint.parameters
        .filter(p => p.required)
        .filter(p => inputs[p.name] === undefined || inputs[p.name] === '');

      if (missingParams.length > 0) {
        responseCode = 400;
        throw new Error(`Missing required parameters: ${missingParams.map(p => p.name).join(', ')}`);
      }

      // Extract recording ID from path: /api/v1/workflows/{recordingId}/execute
      const match = endpoint.path.match(/\/workflows\/([^/]+)\/execute/);
      const recordingId = match ? match[1] : null;
      if (!recordingId) {
        responseCode = 500;
        throw new Error('Invalid endpoint path: Cannot extract recording ID');
      }

      const recording = recordingsDB.get(recordingId);
      if (!recording) {
        responseCode = 404;
        throw new Error('Source recording not found for execution');
      }

      const browser = await chromium.launch({ 
          headless: false, // Run headful locally to guarantee bypass of strict anti-bot protections like Daraz CAPTCHAs
          args: ['--disable-blink-features=AutomationControlled']
      });
      const context = await browser.newContext();
      let page: any = undefined;

      try {
        page = await context.newPage();
        // Ensure the browser starts on the correct page if the first action isn't a navigation
        const startingUrl = (recording as any).url;
        if (startingUrl && recording.actions.length > 0 && recording.actions[0]?.type !== 'navigate') {
          await page.goto(startingUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
        }

        for (const action of recording.actions) {
          if (action.type === 'navigate' && action.url) {
            let mappedUrl = action.url;
            for (const param of endpoint.parameters) {
                const placeholder = `{{${param.name}}}`;
                if (mappedUrl.includes(placeholder) && inputs[param.name] !== undefined) {
                    mappedUrl = mappedUrl.replace(placeholder, encodeURIComponent(String(inputs[param.name])));
                }
            }
            await page.goto(mappedUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
          } else if (action.type === 'click' && action.selector) {
            let isOptional = !!(action.metadata as any)?.optional;
            // Heuristic: Brittle, deeply nested selectors (like autocomplete dropdown items) 
            // should be treated as optional so they don't break the flow if an "Enter" press already navigated away.
            if (action.selector.split('>').length > 5 && action.selector.includes('nth-of-type')) {
                isOptional = true;
            }
            
            const clickTimeout = (action.metadata as any)?.timeout || 15000;
            try {
              const navPromise = page.waitForNavigation({ waitUntil: 'networkidle', timeout: 5000 }).catch(() => {});
              await this.interactWithElement(page, 'click', action.selector, undefined, clickTimeout);
              await navPromise;
            } catch (e) {
              if (!isOptional) throw e;
              // Optional click (e.g. search toggle) — silently continue if element not found
              console.log(`[Execution] Optional click skipped (selector not found): ${action.selector?.slice(0, 60)}...`);
            }
          } else if (action.type === 'type' && action.selector && action.value) {
            // Find if this action corresponds to an input parameter
            let mappedValue = action.value;
            for (const param of endpoint.parameters) {
              // 1. Direct placeholder replacement
              const placeholder = `{{${param.name}}}`;
              if (mappedValue.includes(placeholder) && inputs[param.name] !== undefined) {
                  mappedValue = mappedValue.replace(placeholder, String(inputs[param.name]));
              }
              // 2. Example matching (legacy fallback)
              else if (param.example === action.value && inputs[param.name] !== undefined) {
                mappedValue = String(inputs[param.name]);
              }
            }
            
            // If no exact match by example or placeholder, fallback to check if we can infer by selector name
            if (mappedValue === action.value && !mappedValue.includes('{{')) {
                const paramNameMatch = action.selector.match(/name="([^"]+)"/)?.[1] || action.selector.match(/id="([^"]+)"/)?.[1];
                if (paramNameMatch) {
                    const sanitizedName = paramNameMatch.replace(/[^a-zA-Z0-9]/g, '');
                    if (inputs[sanitizedName] !== undefined) {
                        mappedValue = String(inputs[sanitizedName]);
                    }
                }
            }

            await this.interactWithElement(page, 'fill', action.selector, mappedValue);
            
            if (!action.metadata?.skipEnter) {
              const navPromise = page.waitForNavigation({ waitUntil: 'networkidle', timeout: 5000 }).catch(() => {});
              await this.interactWithElement(page, 'press', action.selector, 'Enter');
              await navPromise;
            }
          } else if (action.type === 'scroll') {
             // simplified scroll
             await page.mouse.wheel(0, 500);
          } else if (action.type === 'wait') {
             if (action.selector === 'navigation') {
                await page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: action.metadata?.timeout || 45000 }).catch(() => {});
             } else if (action.selector) {
                await page.waitForSelector(action.selector, { timeout: action.metadata?.timeout || 30000 }).catch(() => {});
             } else {
                await page.waitForTimeout(2000);
             }
          }
          
          // Add a small delay between actions for stability
          await page.waitForTimeout(500);
        }

        // 3. Extract Data
        // Wait for final page loads and network requests to ensure dynamic content is visible
        await page.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
        
        const pageTitle = await page.title();
        const pageUrl = await page.url();
        
        // Get the most recently opened tab in case the website opened results in a new tab (e.g. FlightCentre)
        const pages = context.pages();
        const activePage = pages[pages.length - 1];

        // Ensure the active page has finished loading its search results
        await activePage.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
        if (activePage.url().includes('flightcentre')) {
            await activePage.waitForSelector('.test-priceWholeValue', { timeout: 20000 }).catch(() => {});
        }

        // Extract results using our heuristic algorithm
        const searchResults = await activePage.evaluate(`(() => {
          const inputs = ${JSON.stringify(inputs)};
          const doc = window.document;
          function trySelect(selectors, attr) {
            attr = attr || 'innerText';
            for (let i = 0; i < selectors.length; i++) {
              try {
                const el = doc.querySelector(selectors[i]);
                if (el) {
                  const val = attr === 'innerText' ? el.innerText : el.getAttribute(attr);
                  if (val) return val.trim();
                }
              } catch (e) {}
            }
            return null;
          }

          const productName = trySelect([
            'h1',
            '.product-title', '.pdp-title', '.pdp-mod-product-badge-title',
            '[data-ui-id="page-title-wrapper"]'
          ]);

          const price = trySelect([
            '.price', '.pdp-price', '.pdp-product-price', '.product-price',
            '[data-test="product-price"]', '.a-price .a-offscreen'
          ]);

          let currency = null;
          if (price) {
            const match = price.match(/[\\$£€¥৳]/);
            if (match) currency = match[0];
            else {
                const metaCurrency = doc.querySelector('meta[property="product:price:currency"]');
                if (metaCurrency) currency = metaCurrency.getAttribute('content');
            }
          }

          const seller = trySelect([
            '.seller-name', '.seller-name__detail', '.brand',
            '.seller-info-name', '.pdp-mod-product-badge-brand'
          ]);

          const rating = trySelect([
            '.rating', '.stars', '.review-rating', '.score'
          ]);

          const reviewCount = trySelect([
            '.review-count', '.pdp-review-summary', '.ratings-count', '.a-size-base'
          ]);

          const availability = trySelect([
            '.stock-status', '.availability', '.in-stock', '.pdp-mod-product-badge-stock',
            '[class*="stock"]', '[class*="avail"]'
          ]) || null;

          const imageUrl = trySelect([
            'meta[property="og:image"]'
          ], 'content') || trySelect(['.gallery img', '.product-image img', '.pdp-mod-common-image'], 'src');

          const brand = trySelect([
            'meta[property="product:brand"]'
          ], 'content') || trySelect(['.brand', '.pdp-mod-product-badge-brand']);

          const breadcrumb = trySelect([
          '.breadcrumb', '.breadcrumbs', '.nav-breadcrumb'
          ]);

          let searchResults = [];
          
          // ─── FLIGHT EXTRACTION HEURISTIC ───
          const isFlightCentre = window.location.hostname.includes('flightcentre');
          
          if (isFlightCentre) {
              // Find cards by looking for elements containing test-priceWholeValue
              const prices = Array.from(doc.querySelectorAll('.test-priceWholeValue, [class*="test-price"]'));
              
              let fcCards = prices.map(priceEl => {
                  let curr = priceEl.parentElement;
                  while (curr && curr !== doc.body) {
                      // A flight card typically contains the price, duration, and airline logo
                      if (curr.querySelector('.test-duration') || curr.querySelector('.test-airlineLogo') || curr.querySelector('.test-journey')) {
                          return curr;
                      }
                      curr = curr.parentElement;
                  }
                  return null;
              }).filter(Boolean);
              
              fcCards = Array.from(new Set(fcCards));
              // Remove wrapper cards (cards that contain other cards)
              fcCards = fcCards.filter(card => !fcCards.some(other => other !== card && card.contains(other)));
              
              for (let i = 0; i < fcCards.length && searchResults.length < 15; i++) {
                  const card = fcCards[i];
                  
                  // Extract airline
                  let airline = 'Unknown Airline';
                  const logoImg = card.querySelector('.test-airlineLogo img');
                  if (logoImg && logoImg.getAttribute('alt')) {
                      airline = logoImg.getAttribute('alt');
                  } else {
                      const textNodes = Array.from(card.querySelectorAll('*'))
                          .filter(el => el.children.length === 0)
                          .map(el => (el.textContent || '').trim())
                          .filter(t => t.length > 0);
                      const possibleAirlines = textNodes.filter(t => t.length > 4 && t.length < 30 && !/\d/.test(t) && !/stop/i.test(t) && t !== 'VIEW' && t !== 'From');
                      if (possibleAirlines.length > 0) airline = possibleAirlines[0];
                  }
                  
                  // Extract price
                  let price = null;
                  const priceEl = card.querySelector('.test-priceWholeValue');
                  if (priceEl) {
                      price = '$' + (priceEl.innerText || '').trim();
                  } else {
                      const match = (card.innerText || '').match(/\$[\d,.]+/);
                      if (match) price = match[0];
                  }
                  
                  // Extract duration
                  let duration = null;
                  const durationEl = card.querySelector('.test-duration');
                  if (durationEl) {
                      duration = (durationEl.innerText || '').trim();
                  } else {
                      const durationMatch = (card.innerText || '').match(/\d{1,2}h\s*\d{0,2}m?/i);
                      if (durationMatch) duration = durationMatch[0];
                  }
                  
                  // Extract origin/destination
                  const airports = Array.from(card.querySelectorAll('.test-journeyStopAirport')).map(el => (el.innerText || '').trim());
                  const origin = airports.length > 0 ? airports[0] : (inputs['origin'] || null);
                  const destination = airports.length > 1 ? airports[airports.length - 1] : (inputs['destination'] || null);
                  
                  searchResults.push({
                      airline: airline,
                      origin: origin,
                      destination: destination,
                      price: price,
                      duration: duration,
                      productUrl: window.location.href, // Link to the search results
                      availability: 'Available'
                  });
              }
          }
          
          if (searchResults.length === 0 && !isFlightCentre) {
              // Generic E-commerce Search Results Heuristic
              const productCards = Array.from(doc.querySelectorAll('div, li, article, .gridItem--Yd0sa, [data-qa-locator="product-item"]')).filter(el => {
                  if (el.children.length === 0) return false;
                  // Look for elements that look like product cards
                  const text = el.innerText || '';
                  const hasPrice = /(?:[\\$£€¥৳]|Tk\\.?|BDT|Rs\\.?)\\s*[\\d,.]+/i.test(text);
                  const hasImg = el.querySelector('img');
                  const hasLink = el.querySelector('a');
                  // Exclude huge wrapper containers by checking text length and children count
                  return hasPrice && hasImg && hasLink && text.length > 10 && text.length < 1000;
              });
              
              const filteredProducts = productCards.filter(card => {
                  return !productCards.some(other => other !== card && card.contains(other));
              });
              
              if (filteredProducts.length > 0) {
                  for (let i = 0; i < filteredProducts.length && searchResults.length < 15; i++) {
                      const card = filteredProducts[i];
                      
                      // Title usually in h2, h3, or an anchor tag, or a specific title class
                      let titleEl = card.querySelector('h2, h3, h4, .title--wFj93, .product-title, .title, a[title]');
                      if (!titleEl) {
                          // fallback: find the longest text node
                          titleEl = Array.from(card.querySelectorAll('a, span, div')).reduce((longest, el) => {
                             if (el.children.length > 0) return longest;
                             const text = (el.innerText || '').trim();
                             return text.length > (longest ? (longest.innerText || '').trim().length : 0) ? el : longest;
                          }, null);
                      }
                      
                      const pName = titleEl ? (titleEl.getAttribute('title') || titleEl.innerText.trim()) : null;
                      
                      // Price
                      const priceEl = card.querySelector('.price--NVB62, .currency--GVKjl, [class*="price"], .a-price');
                      let pPrice = priceEl ? priceEl.innerText.trim() : null;
                      if (!pPrice) {
                          const match = (card.innerText || '').match(/(?:[\\$£€¥৳]|Tk\\.?|BDT|Rs\\.?)\\s*[\\d,.]+/i);
                          if (match) pPrice = match[0];
                      }
                      
                      // Image
                      const imgEl = card.querySelector('img');
                      const pImg = imgEl ? (imgEl.getAttribute('src') || imgEl.getAttribute('data-src')) : null;
                      
                      // Link
                      const linkEl = card.querySelector('a');
                      const pLink = linkEl ? linkEl.href : null;
                      
                      // Availability (if any)
                      const stockEl = card.querySelector('[class*="stock"], [class*="avail"]');
                      const pStock = stockEl ? stockEl.innerText.trim() : null;
                      
                      if (pName && pPrice) {
                          searchResults.push({
                              productName: pName,
                              price: pPrice,
                              imageUrl: pImg,
                              productUrl: pLink,
                              availability: pStock
                          });
                      }
                  }
              }
          }
          
          return searchResults;
        })()`);

        responseBody = {
          success: true,
          data: {
            result: `Workflow "${api.name}" executed successfully on real browser.`,
            extractedData: {
              title: await activePage.title(),
              url: activePage.url(),
              timestamp: new Date().toISOString(),
              processedInputs: inputs,
              pageType: searchResults.length > 0 ? 'search_results' : 'general',
              searchResults: searchResults.length > 0 ? searchResults : undefined,
              productName: searchResults.length === 0 ? (await activePage.title()) : undefined
            }
          }
        };
        status = 'success';
      } finally {
        await browser.close();
      }

    } catch (error: any) {
      status = 'failed';
      responseCode = responseCode === 200 ? 500 : responseCode;
      errorMessage = error.message || 'Internal Execution Error';
      try {
        if (typeof page !== 'undefined' && !page.isClosed()) {
           await page.screenshot({ path: `fc-execution-failure-${api.id}.png`, fullPage: true }).catch(() => {});
        }
      } catch (e) {}
    }

    const durationMs = Date.now() - startTime;

    // 4. Construct Execution Log
    const log: ApiExecutionLog = {
      id: crypto.randomUUID(),
      apiId: api.id,
      userId,
      status,
      requestBody: inputs,
      responseCode,
      responseBody,
      errorMessage,
      durationMs,
      createdAt: new Date().toISOString()
    };

    return log;
  }

  /**
   * Calculates metrics for a specific API
   */
  public calculateMetrics(logs: ApiExecutionLog[]): ApiMetrics {
    const total = logs.length;
    if (total === 0) {
      return { totalExecutions: 0, successfulRuns: 0, failedRuns: 0, averageExecutionTimeMs: 0 };
    }

    const success = logs.filter(l => l.status === 'success');
    const failed = logs.filter(l => l.status === 'failed');
    
    const totalDuration = logs.reduce((acc, log) => acc + log.durationMs, 0);

    return {
      totalExecutions: total,
      successfulRuns: success.length,
      failedRuns: failed.length,
      averageExecutionTimeMs: Math.round(totalDuration / total),
      lastExecutionAt: logs[0]?.createdAt
    };
  }
}

export const executionService = new ExecutionService();
