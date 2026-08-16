const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://www.waltonbd.com/water-heater-geyser', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(4000);
  
  const classes = await page.evaluate(() => {
     const imgs = Array.from(document.querySelectorAll('img'));
     const parents = new Set();
     imgs.forEach(img => {
         let curr = img.parentElement;
         for (let i=0; i<4 && curr; i++) {
             if (curr.className && typeof curr.className === 'string') parents.add(curr.className);
             curr = curr.parentElement;
         }
     });
     return Array.from(parents);
  });
  console.log(JSON.stringify(classes, null, 2));
  await browser.close();
})();
