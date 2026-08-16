import { chromium } from 'playwright';

async function testFCHide() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/', { waitUntil: 'domcontentloaded' });
    
    await page.waitForTimeout(5000); 
    
    const text = await page.evaluate(() => document.body.innerText);
    console.log("BODY TEXT:", text.substring(0, 500));
    
    await browser.close();
}

testFCHide().catch(console.error);
