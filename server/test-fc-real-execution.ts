import { chromium } from 'playwright';
import fs from 'fs';

async function verifyPlaywrightEnvironment() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating to FlightCenter...");
    let finalUrl = '';
    let pageTitle = '';
    
    try {
        await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded', timeout: 60000 });
        finalUrl = page.url();
        pageTitle = await page.title();
        
        console.log(`Final URL: ${finalUrl}`);
        console.log(`Page Title: ${pageTitle}`);
        
        // Try to wait for the selector that is failing
        console.log("Waiting for [data-testid=\"FlightDeparture\"]...");
        await page.waitForSelector('[data-testid="FlightDeparture"]', { state: 'attached', timeout: 15000 });
        
        console.log("SUCCESS! Selector found.");
        
    } catch (e: any) {
        console.log("\nFAILURE DETECTED:", e.message);
        
        finalUrl = page.url();
        pageTitle = await page.title().catch(() => 'Unknown');
        const text = await page.evaluate(() => document.body.innerText).catch(() => 'Could not get text');
        
        console.log("\n--- DOM STATE AT FAILURE ---");
        console.log(`Final URL: ${finalUrl}`);
        console.log(`Page Title: ${pageTitle}`);
        console.log(`\nVisible Text (first 500 chars):\n${text.substring(0, 500)}`);
        
        await page.screenshot({ path: 'server/flightcenter-failure.png', fullPage: true }).catch(() => {});
        console.log("\nSaved screenshot to server/flightcenter-failure.png");
        
    } finally {
        await browser.close();
    }
}

verifyPlaywrightEnvironment().catch(console.error);
