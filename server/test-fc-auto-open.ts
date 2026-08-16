import { chromium } from 'playwright';

async function testFC() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    console.log("Navigating...");
    await page.goto('https://www.flightcentre.com.au/flights', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000); 
    
    // Click Departure
    console.log("Clicking Departure pseudo-input...");
    await page.click('[data-testid="FlightDeparture"]');
    await page.waitForTimeout(1000);
    
    // Type Dhaka
    console.log("Typing Dhaka...");
    await page.type('#FlightDeparture', 'Dhaka');
    await page.waitForTimeout(2000);
    
    // Click Option
    console.log("Clicking Dhaka option...");
    await page.click('[id^="react-select"][id$="-option-0"]');
    await page.waitForTimeout(2000);
    
    // Check if Destination is already open
    const destVisible = await page.isVisible('#FlightDestination');
    console.log("Is #FlightDestination automatically open?", destVisible);
    
    if (!destVisible) {
        console.log("Clicking Destination pseudo-input...");
        await page.click('[data-testid="FlightDestination"]');
        await page.waitForTimeout(1000);
        console.log("Is #FlightDestination open now?", await page.isVisible('#FlightDestination'));
    }
    
    await browser.close();
}

testFC().catch(console.error);
