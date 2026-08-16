import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.goto('https://www.flightcentre.com.au/flights/london', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
    
    const elements = await page.evaluate(() => {
        const priceRegex = /(?:[\$£€¥৳]|Tk\.?|BDT)\s*[\d,.]+/i;
        const genericCards = Array.from(document.querySelectorAll('div, a, article, li, [class*="card" i], [class*="item" i], [data-testid*="card" i], [class*="deal" i]')).filter(el => {
            const text = (el as HTMLElement).innerText || '';
            return text.length > 5 && text.length < 500 && priceRegex.test(text);
        });
        const filteredGeneric = genericCards.filter(card => {
            return !genericCards.some(other => other !== card && card.contains(other));
        });
        
        return filteredGeneric.map(card => {
            const cardText = card.textContent || '';
            const replacedText = cardText.replace(/\n/g, '');
            const match = replacedText.match(priceRegex);
            return {
                className: card.className,
                text: (card as HTMLElement).innerText,
                textContent: cardText,
                replacedText: replacedText,
                priceMatch: match ? match[0] : null
            };
        });
    });
    
    console.log(JSON.stringify(elements, null, 2));
    
    await browser.close();
}

testFC();
