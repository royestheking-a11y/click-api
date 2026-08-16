import { chromium } from 'playwright';
import fs from 'fs';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
    
    await page.waitForTimeout(5000); 
    
    await page.screenshot({ path: 'server/fc-flights.png' });
    
    const elements = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('input, button, a[href*="flights"], [aria-label*="Where"], [data-testid*="input"]')).map(el => ({
            tag: el.tagName,
            type: (el as HTMLInputElement).type || '',
            id: el.id,
            className: el.className,
            name: (el as HTMLInputElement).name || '',
            placeholder: (el as HTMLInputElement).placeholder || '',
            ariaLabel: el.getAttribute('aria-label') || '',
            text: (el as HTMLElement).innerText || ''
        })).filter(e => e.id || e.ariaLabel.includes('Where') || e.text.includes('Search'));
    });
    
    fs.writeFileSync('server/fc-elements.json', JSON.stringify(elements, null, 2));
    
    await browser.close();
}

testFC().catch(console.error);
