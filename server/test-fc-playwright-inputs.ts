import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); 
    
    // Dump all text inputs BEFORE clicking
    console.log("BEFORE CLICK:");
    const before = await page.evaluate(() => Array.from(document.querySelectorAll('input')).map(i => ({ type: i.type, id: i.id, placeholder: i.placeholder, name: i.name })));
    console.log(before);
    
    // Click "Where to?"
    try {
        await page.click('text="Where to?"');
        await page.waitForTimeout(2000);
    } catch(e) {
        console.log("Failed to click 'Where to?'");
    }
    
    // Dump all text inputs AFTER clicking
    console.log("AFTER CLICK:");
    const after = await page.evaluate(() => Array.from(document.querySelectorAll('input')).map(i => ({ type: i.type, id: i.id, placeholder: i.placeholder, name: i.name, className: i.className })));
    console.log(after);
    
    await browser.close();
}

testFC().catch(console.error);
