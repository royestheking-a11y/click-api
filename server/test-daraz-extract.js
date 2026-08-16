const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();
chromium.use(stealth);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('Navigating to Daraz search results...');
  await page.goto('https://www.daraz.com.bd/catalog/?q=laptop', { waitUntil: 'domcontentloaded', timeout: 60000 });
  
  // Wait for the main grid to load
  try {
     await page.waitForSelector('.gridItem--Yd0sa, [data-qa-locator="product-item"]', { timeout: 15000 });
  } catch (e) {
     console.log('Timeout waiting for product items');
  }
  
  // Evaluate Daraz-specific selectors
  const results = await page.evaluate(() => {
    // Look for common Daraz item wrappers
    const cards = Array.from(document.querySelectorAll('.gridItem--Yd0sa, [data-qa-locator="product-item"]')).slice(0, 5);
    
    return cards.map(card => {
       const nameEl = card.querySelector('.title--wFj93, a[title]');
       const priceEl = card.querySelector('.price--NVB62, .currency--GVKjl');
       const imgEl = card.querySelector('img[src]');
       const linkEl = card.querySelector('a[href]');
       
       return {
         productName: nameEl ? (nameEl.getAttribute('title') || nameEl.innerText.trim()) : null,
         price: priceEl ? priceEl.innerText.trim() : null,
         imageUrl: imgEl ? imgEl.getAttribute('src') : null,
         productUrl: linkEl ? linkEl.href : null
       };
    });
  });
  
  console.log('Sample Extraction:', JSON.stringify(results, null, 2));
  await browser.close();
})();
