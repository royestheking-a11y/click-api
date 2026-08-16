const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();

chromium.use(stealth);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('Navigating to Daraz...');
  await page.goto('https://www.daraz.com.bd/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  
  const searchInputHTML = await page.evaluate(() => {
    const qEl = document.querySelector('#q');
    if (qEl) return 'Found #q!';
    
    // Check if slider exists
    if (document.body.innerText.includes('slider to verify')) {
       return 'CAPTCHA SLIDER DETECTED';
    }
    
    return 'NOT FOUND. Body length: ' + document.body.innerHTML.length;
  });
  console.log('Search Input status:', searchInputHTML);
  await browser.close();
})();
