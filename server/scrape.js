const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log('Navigating to FlightCentre...');
  await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
  
  console.log('Filling origin and destination...');
  await page.waitForSelector('[data-testid="FlightDeparture"]');
  await page.click('[data-testid="FlightDeparture"]', { force: true });
  await page.fill('#FlightDeparture', 'Dhaka');
  await page.waitForTimeout(2000);
  await page.click('#FlightDeparture-option-0', { force: true });
  
  await page.click('[data-testid="FlightDestination"]', { force: true });
  await page.fill('#FlightDestination', 'London');
  await page.waitForTimeout(2000);
  await page.click('#FlightDestination-option-0', { force: true });
  
  console.log('Clicking search natively...');
  await page.evaluate(() => document.querySelector('[data-testid="FlightSearchSubmit"]').click());
  
  console.log('Waiting for search results...');
  await page.waitForTimeout(20000); // 20 seconds hard wait
  
  const pages = context.pages();
  const activePage = pages[pages.length - 1];
  
  console.log('Capturing screenshot of ' + activePage.url());
  await activePage.screenshot({ path: 'C:\\Users\\sanju\\.gemini\\antigravity-ide\\brain\\95f87292-0607-4741-b7cf-34a509c2302e\\scrape-screenshot.png', fullPage: true });
  
  console.log('Dumping HTML...');
  const html = await activePage.content();
  fs.writeFileSync('server/fc-results.html', html);
  
  console.log('Done! Wrote to server/fc-results.html');
  await browser.close();
})();
