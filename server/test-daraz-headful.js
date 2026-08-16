const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  console.log('Navigating to Daraz...');
  await page.goto('https://www.daraz.com.bd/');
  await page.waitForTimeout(5000);
  const searchInputHTML = await page.evaluate(() => {
    const qEl = document.querySelector('#q');
    return qEl ? 'Found #q!' : 'NOT FOUND';
  });
  console.log('Search Input status:', searchInputHTML);
  await browser.close();
})();
