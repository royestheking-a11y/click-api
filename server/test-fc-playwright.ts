import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.goto('https://www.flightcentre.com.au/flights/london', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    
    const elements = await page.evaluate(() => {
        const priceRegex = /(?:[\$£€¥৳]|Tk\.?|BDT)\s*[\d,.]+/i;
        const genericCards = Array.from(document.querySelectorAll('a, article, [class*="card" i], [class*="item" i], [data-testid*="card" i]')).filter(el => {
           const text = (el as HTMLElement).innerText || '';
           if (!priceRegex.test(text)) return false;
           if (!el.querySelector('img')) return false;
           // ensure it is a leaf card (doesn't contain other candidate cards)
           return true;
        });
        
        const finalCards = genericCards.filter(card => {
           return !genericCards.some(other => other !== card && card.contains(other));
        });
        
        return finalCards.map(c => c.className);
    });
    
    console.log(JSON.stringify(elements, null, 2));
    
    await browser.close();
}

testFC();
