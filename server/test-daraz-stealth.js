const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-blink-features=AutomationControlled'
    ]
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  // Also override webdriver
  await context.addInitScript("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})");

  const page = await context.newPage();
  
  console.log('Navigating to Daraz...');
  await page.goto('https://www.daraz.com.bd/');
  
  await page.waitForTimeout(5000);
  
  await page.screenshot({ path: 'daraz-stealth.png' });
  
  const searchInputHTML = await page.evaluate(() => {
    const qEl = document.querySelector('#q');
    return qEl ? 'Found #q!' : 'NOT FOUND';
  });
  
  console.log('Search Input status:', searchInputHTML);
  
  await browser.close();
})();
