const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://waltonbd.com/index.php?route=product/search&search=water%20heater&description=true', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(4000);
  
  const enrichedData = await page.evaluate(() => {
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
            '.stock-status', '.availability', '.in-stock', '.pdp-mod-product-badge-stock'
          ]) || 'Unknown';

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
          const cards = Array.from(doc.querySelectorAll('.product-card, .product-item, .item, .s-result-item, .product, .grid-item, .search-result-item, .product-box, .product-layout, .product-thumb, .col-item, .single-prodcut, .single-product'));
          
          if (cards.length > 1) {
             for (let i = 0; i < cards.length && searchResults.length < 5; i++) {
                 const card = cards[i];
                 
                 let titleEl = card.querySelector('.title, .name, h2, h3, h4, .product-title, .product-name');
                 if (!titleEl) {
                     const aTags = Array.from(card.querySelectorAll('a')).filter(a => a.innerText.trim().length > 5);
                     if (aTags.length > 0) titleEl = aTags[0];
                 }
                 const pName = titleEl ? titleEl.innerText.trim() : null;
                 
                 const priceEl = card.querySelector('.price, .a-price .a-offscreen, .product-price, .price-new, .sale-price');
                 let pPrice = priceEl ? priceEl.innerText.trim() : null;
                 if (!pPrice) {
                     const textNodes = Array.from(card.querySelectorAll('*')).filter(el => el.children.length === 0 && (el.textContent || '').match(/(?:[\\$£€¥৳]|Tk\.?|BDT)\s*[\d,.]+/i));
                     if (textNodes.length > 0) pPrice = textNodes[0].textContent.trim();
                 }
                 
                 const imgEl = card.querySelector('img');
                 const pImageUrl = imgEl ? (imgEl.getAttribute('data-src') || imgEl.src) : null;
                 
                 const linkEl = card.tagName === 'A' ? card : card.querySelector('a');
                 const pProductUrl = linkEl ? linkEl.href : null;
                 
                 const availEl = card.querySelector('.stock, .availability, .in-stock, .out-of-stock');
                 const pAvailability = availEl ? availEl.innerText.trim() : null;
                 
                 if (pName || (pPrice && pImageUrl)) {
                     searchResults.push({
                         productName: pName,
                         price: pPrice,
                         imageUrl: pImageUrl,
                         productUrl: pProductUrl,
                         availability: pAvailability
                     });
                 }
             }
          }

          let pageType = 'general';
          const metaType = doc.querySelector('meta[property="og:type"]');
          if (searchResults.length > 1) {
              pageType = 'search_results';
          } else if (metaType && metaType.getAttribute('content')) {
              pageType = metaType.getAttribute('content') || pageType;
          } else if (productName && price) {
              pageType = 'product';
          }

          const result = {
            pageType: pageType,
          };

          if (pageType === 'search_results') {
              result.searchResults = searchResults;
          } else {
              result.productName = productName;
              result.price = price;
              result.currency = currency;
              result.seller = seller;
              result.rating = rating;
              result.reviewCount = reviewCount;
              result.availability = availability;
              result.imageUrl = imageUrl;
              result.brand = brand;
              result.breadcrumb = breadcrumb;
          }

          return result;
  });
  
  const dataRecord = enrichedData;
  Object.keys(dataRecord).forEach((key) => {
      if (dataRecord[key] === null) {
         delete dataRecord[key];
      }
  });

  console.log(JSON.stringify(dataRecord, null, 2));
  await browser.close();
})();
