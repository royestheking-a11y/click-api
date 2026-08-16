import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); 
    
    const data = await page.evaluate(() => {
        // Find the button that contains "Where to?"
        const whereTo = Array.from(document.querySelectorAll('*')).find(el => (el.textContent || '').includes('Where to?') && el.tagName !== 'BODY' && el.tagName !== 'HTML' && el.children.length === 0);
        if (!whereTo) return 'Where to not found';
        
        let container = whereTo.parentElement;
        while (container && container.children.length < 3 && container.tagName !== 'BODY') {
            container = container.parentElement;
        }
        
        return {
            whereToTag: whereTo.tagName,
            whereToText: whereTo.textContent,
            whereToHTML: whereTo.outerHTML,
            containerHTML: container ? container.outerHTML : 'No container'
        };
    });
    
    console.log(JSON.stringify(data, null, 2));
    
    await browser.close();
}

testFC().catch(console.error);
