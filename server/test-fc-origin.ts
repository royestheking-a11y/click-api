import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); 
    
    const text = await page.evaluate(() => {
        // Find the button that is right before "Where to?"
        const whereTo = Array.from(document.querySelectorAll('*')).find(el => el.textContent === 'Where to?');
        if (!whereTo) return 'Where to not found';
        
        // Go up to the container
        let container = whereTo.parentElement;
        while (container && container.children.length < 2) {
            container = container.parentElement;
        }
        if (!container) return 'Container not found';
        
        return Array.from(container.children).map(c => c.textContent).join(' | ');
    });
    console.log("ROW CONTENTS:", text);
    
    await browser.close();
}

testFC().catch(console.error);
