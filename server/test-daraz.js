const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('Navigating to Daraz...');
  await page.goto('https://www.daraz.com.bd/');
  
  // Wait a bit for the page to load fully
  await page.waitForTimeout(5000);
  
  await page.screenshot({ path: 'daraz-headless.png' });
  const html = await page.content();
  fs.writeFileSync('daraz-headless.html', html);
  
  console.log('Saved screenshot and HTML');
  
  await browser.close();
})();
