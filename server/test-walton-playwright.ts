import { chromium } from 'playwright';
import * as fs from 'fs';

async function testWaltonBD() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    await page.goto('https://waltonbd.com/index.php?route=product/search&search=fridge&description=true', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(3000);
    
    await page.screenshot({ path: 'walton_search.png', fullPage: true });
    
    const text = await page.evaluate(() => document.body.innerText);
    fs.writeFileSync('walton_text.txt', text);
    
    console.log('Screenshot and text saved.');
    await browser.close();
}

testWaltonBD();
