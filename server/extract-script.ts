import fs from 'fs';

const executionFile = fs.readFileSync('src/services/execution.service.ts', 'utf8');

// Extract the string literal from page.evaluate
const match = executionFile.match(/page\.evaluate\(`\(\(\) => \{([\s\S]*?)\}\)\(\)`\)/);

if (match) {
    let script = `(() => {${match[1]}})()`;
    
    // Replace the interpolation variables with mock values
    script = script.replace(/\$\{inputs\['origin'\] \|\| ''\}/g, 'Dhaka');
    script = script.replace(/\$\{inputs\['destination'\] \|\| ''\}/g, 'London');
    script = script.replace(/\$\{pageUrl\}/g, 'https://flightcentre.com.au/flights');
    
    fs.writeFileSync('test-syntax.js', script);
    console.log("Extracted script to test-syntax.js");
} else {
    console.log("Could not find script");
}
