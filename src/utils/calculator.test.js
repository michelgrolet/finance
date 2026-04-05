import { calculateNotaryFees, calculateCapitalGainsTax, generateAmortizationTable } from './calculator.js';

function testNotaryFees() {
    console.log('Testing Notary Fees...');
    const fees = calculateNotaryFees(400000);
    console.log(`Fees for 400k: ${fees} (Expected approx 30000)`);
    if (Math.abs(fees - 30000) < 5000) {
        console.log('✅ Notary fees reasonable');
    } else {
        console.log('❌ Notary fees seem off');
    }
}

function testCapitalGains() {
    console.log('Testing Capital Gains Tax...');
    const gain = 100000;
    const tax5 = calculateCapitalGainsTax(gain, 5);
    const tax20 = calculateCapitalGainsTax(gain, 20);
    const tax30 = calculateCapitalGainsTax(gain, 30);
    
    console.log(`Tax on 100k gain at 5 years: ${tax5} (Expected 36200)`);
    console.log(`Tax on 100k gain at 20 years: ${tax20} (Expected much lower)`);
    console.log(`Tax on 100k gain at 30 years: ${tax30} (Expected 2000 due to CEHR)`);
    
    if (Math.abs(tax5 - 36200) < 100) console.log('✅ Year 5 tax correct');
    if (Math.abs(tax30 - 2000) < 100) console.log('✅ Year 30 tax correct');
}

function testAmortization() {
    console.log('Testing Amortization...');
    const table = generateAmortizationTable(300000, 0.04, 20);
    console.log(`Months: ${table.length} (Expected 240)`);
    console.log(`Final Balance: ${table[table.length - 1].remainingBalance} (Expected 0)`);
    
    if (table.length === 240) console.log('✅ Duration correct');
    if (table[table.length - 1].remainingBalance < 1) console.log('✅ Final balance handled');
}

testNotaryFees();
testCapitalGains();
testAmortization();
