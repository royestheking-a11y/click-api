import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/', { waitUntil: 'domcontentloaded' });
    
    console.log("Waiting for search form...");
    await page.waitForTimeout(5000); // let UI load
    
    const inputs = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('input, button')).map(el => ({
            tag: el.tagName,
            type: (el as HTMLInputElement).type || '',
            id: el.id,
            className: el.className,
            name: (el as HTMLInputElement).name || '',
            placeholder: (el as HTMLInputElement).placeholder || '',
            text: (el as HTMLElement).innerText || ''
        }));
    });
    
    console.log(JSON.stringify(inputs.filter(i => i.tag === 'INPUT' || i.text.toLowerCase().includes('search')), null, 2));
    
    await browser.close();
}

testFC().catch(console.error);
