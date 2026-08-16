(() => {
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
          let pageType = 'website';
          
          // ─── FLIGHT EXTRACTION HEURISTIC ───
          const flightCards = Array.from(doc.querySelectorAll('div, article, li')).filter(el => {
              if (el.children.length === 0) return false;
              const text = el.innerText || '';
              const hasPrice = /(?:[\\$£€¥৳]|Tk\\.?|BDT)\\s*[\\d,.]+/i.test(text);
              const hasDuration = /\\d{1,2}h\\s*\\d{0,2}m?/i.test(text) || /^\\d{1,2}:\\d{2}/m.test(text);
              const hasFlightTerms = /return|one way|economy|business|class|select|depart/i.test(text);
              return hasPrice && (hasDuration || hasFlightTerms) && text.length > 50 && text.length < 800;
          });
          
          const filteredFlights = flightCards.filter(card => {
              return !flightCards.some(other => other !== card && card.contains(other));
          });
          
          if (filteredFlights.length > 0) {
              for (let i = 0; i < filteredFlights.length && searchResults.length < 10; i++) {
                  const card = filteredFlights[i];
                  const text = card.innerText || '';
                  
                  const priceMatch = text.match(/(?:[\\$£€¥৳]|Tk\\.?|BDT)\\s*[\\d,.]+/i);
                  const durationMatch = text.match(/\\d{1,2}h\\s*\\d{0,2}m?/i) || text.match(/\\d{1,2} hrs?/i);
                  
                  const lines = text.split('\\n').map(l => l.trim()).filter(l => l.length > 0);
                  // Find the first line that looks like a name (not a price, not a short code, not a date)
                  const airline = lines.find(l => !/(?:[\\$£€¥৳]|Tk\\.?|BDT)/i.test(l) && !/\\d{1,2}h/i.test(l) && l.length > 4 && l.length < 30) || 'Unknown Airline';
                  
                  searchResults.push({
                      airline: airline,
                      origin: "Dhaka" || null,
                      destination: "London" || null,
                      price: priceMatch ? priceMatch[0] : null,
                      duration: durationMatch ? durationMatch[0] : null,
                      productUrl: "https://flightcentre.com.au/flights",
                      availability: text.toLowerCase().includes('sold out') ? 'Sold Out' : 'Available'
                  });
              }
              pageType = 'flight_results';
          } else {
              // ─── E-COMMERCE EXTRACTION HEURISTIC ───
              // 1. Structural Heuristic: Find elements matching price formats
          const priceRegex = /(?:[\\$£€¥৳]|Tk\\.?|BDT)\\s*[\\d,.]+/i;
          const allElements = Array.from(doc.body.querySelectorAll('*'));
          
          const priceNodes = allElements.filter(el => {
              if (el.children.length > 0) return false;
              const text = (el.textContent || '').trim();
              if (text.length > 30) return false;
              return priceRegex.test(text);
          });
          
          // 2. Traverse up to find the Lowest Common Ancestor (LCA) containing an img and link
          const candidateCards = new Set();
          priceNodes.forEach(priceNode => {
              let current = priceNode.parentElement;
              let depth = 0;
              while (current && current.tagName !== 'BODY' && depth < 10) {
                  const hasImg = current.querySelector('img');
                  const hasLink = current.tagName === 'A' || current.querySelector('a');
                  if (hasImg && hasLink) {
                      candidateCards.add(current);
                      break;
                  }
                  current = current.parentElement;
                  depth++;
              }
          });
          
          // 3. Filter out wrapper cards (cards containing other candidate cards)
          let finalCards = Array.from(candidateCards).filter(card => {
              return !Array.from(candidateCards).some(other => other !== card && card.contains(other));
          });
          
          // 4. Fallback to generic semantic heuristic (finds a, article, or cards containing price and significant text)
          if (finalCards.length <= 1) {
              const genericCards = Array.from(doc.querySelectorAll('div, a, article, li, [class*="card" i], [class*="item" i], [data-testid*="card" i], [class*="deal" i]')).filter(el => {
                  const text = el.innerText || '';
                  return text.length > 50 && text.length < 500 && priceRegex.test(text);
              });
              const filteredGeneric = genericCards.filter(card => {
                  return !genericCards.some(other => other !== card && card.contains(other));
              });
              if (filteredGeneric.length > 0) finalCards = filteredGeneric;
          }

          // 5. Fallback to CSS heuristic if still failing
          if (finalCards.length <= 1) {
              const classCards = Array.from(doc.querySelectorAll('.product-card, .product-item, .item, .s-result-item, .product, .grid-item, .search-result-item, .product-box, .product-layout, .product-thumb, .col-item, .single-prodcut, .single-product'));
              if (classCards.length > 0) finalCards = classCards;
          }

          if (finalCards.length > 0) {
             for (let i = 0; i < finalCards.length && searchResults.length < 5; i++) {
                 const card = finalCards[i];
                 
                 let titleEl = card.querySelector('.title, .name, h2, h3, h4, .product-title, .product-name');
                 if (!titleEl) {
                     const aTags = Array.from(card.querySelectorAll('a')).filter(a => (a.innerText || '').trim().length > 5);
                     if (aTags.length > 0) titleEl = aTags[0];
                 }
                 let pName = titleEl ? (titleEl.innerText || '').trim() : null;
                 if (!pName) {
                     // Fallback to the first text content that isn't a price
                     const firstText = Array.from(card.querySelectorAll('*')).find(el => el.children.length === 0 && (el.textContent || '').trim().length > 3 && !priceRegex.test((el.textContent || '').trim()));
                     if (firstText) pName = (firstText.textContent || '').trim();
                 }
                 
                 const priceEl = card.querySelector('.price, .a-price .a-offscreen, .product-price, .price-new, .sale-price, [class*="price"]');
                 let pPrice = priceEl ? (priceEl.innerText || '').trim() : null;
                 if (!pPrice) {
                     const textNodes = Array.from(card.querySelectorAll('*')).filter(el => el.children.length === 0 && priceRegex.test((el.textContent || '').trim()));
                     if (textNodes.length > 0) pPrice = (textNodes[0].textContent || '').trim();
                     else {
                         const match = (card.textContent || '').replace(/\\n/g, '').match(priceRegex);
                         if (match) pPrice = match[0];
                     }
                 }
                 
                 const imgEl = card.querySelector('img');
                 const pImageUrl = imgEl
                   ? (imgEl.getAttribute('data-lazy-src') || imgEl.getAttribute('data-original') || imgEl.getAttribute('data-src') || imgEl.getAttribute('data-image') || (imgEl.src && imgEl.src.indexOf('data:image') === -1 ? imgEl.src : null) || null)
                   : null;
                 
                 const linkEl = card.tagName === 'A' ? card : card.querySelector('a');
                 const pProductUrl = linkEl ? linkEl.href : null;
                 
                 const availEl = card.querySelector('.stock, .availability, .in-stock, .out-of-stock, [class*="stock"], [class*="avail"]');
                 let pAvailability = availEl ? ((availEl.innerText || '').trim() || null) : null;
                 if (!pAvailability) {
                   var cardText = (card.textContent || '').toLowerCase();
                   if (cardText.includes('in stock') || cardText.includes('instock')) pAvailability = 'In Stock';
                   else if (cardText.includes('out of stock') || cardText.includes('outofstock')) pAvailability = 'Out of Stock';
                 }
                 
                 if (pName || pPrice) {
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

          } // closes E-Commerce heuristic finalCards > 0 block
          } // Closes E-COMMERCE EXTRACTION HEURISTIC else block

          const metaType = doc.querySelector('meta[property="og:type"]');
          if (searchResults.length > 0) {
              if (pageType !== 'flight_results') pageType = 'search_results';
          } else if (metaType && metaType.getAttribute('content')) {
              pageType = metaType.getAttribute('content');
          } else if (productName && price) {
              pageType = 'product';
          } else {
              if (pageType === 'website') pageType = 'general';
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
        })()