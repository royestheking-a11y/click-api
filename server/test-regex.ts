const scriptStr = `
(() => {
    const text = "$\\n1\\n6\\n1\\n5";
    const priceRegex = /(?:[\\$£€¥৳]|Tk\\.?|BDT)\\s*[\\d,.]+/i;
    
    console.log("Original match:", text.match(priceRegex));
    
    const r1 = text.replace(/\\n/g, '');
    console.log("Replaced:", r1);
    console.log("Match after replace:", r1.match(priceRegex));
})();
`;

eval(scriptStr);
