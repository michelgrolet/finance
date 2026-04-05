import { simulate } from './calculator.js';

function runTests() {
    console.log('Running Tax Switching Logic Tests...');
    
    testMandatoryReel();
    testLockInAndDeficit();
}

function testMandatoryReel() {
    console.log('\nTest: Mandatory Réel when rent > 15000');
    // Property price 200k, gross yield 10% -> rent 20k > 15k
    const result = simulate({
        initialCapital: 50000,
        horizon: 5,
        stockReturn: 7,
        propertyPrice: 200000,
        appreciation: 2,
        grossYield: 10,
        taxRegime: 'auto',
        rfr: 50000,
        parts: 1,
        inflationRate: 2,
        reinvestmentRate: 3,
        taxeFoncierEscalation: 2,
        maintenanceInflation: 2,
        rentEscalation: 2,
        coproCharges: 100,
        recoverablePercent: 70,
        taxeFoncier: 1000,
        pno: 100,
        managementFees: 5,
        gli: false
    });
    
    const allReel = result.timeline.every(t => t.regime === 'reel');
    console.log(`All years Réel: ${allReel}`);
    if (allReel) console.log('✅ Mandatory Réel test passed');
    else console.log('❌ Mandatory Réel test failed');
}

function testLockInAndDeficit() {
    console.log('\nTest: 3-Year Lock-in and Deficit');
    // Scenario where Réel wins in Year 1 due to deficit
    const result = simulate({
        initialCapital: 30000,
        horizon: 5,
        stockReturn: 7,
        propertyPrice: 100000,
        appreciation: 2,
        grossYield: 5, // Rent = 5000
        taxRegime: 'auto',
        rfr: 50000,
        parts: 1,
        inflationRate: 2,
        reinvestmentRate: 3,
        taxeFoncierEscalation: 2,
        maintenanceInflation: 2,
        rentEscalation: 2,
        coproCharges: 100,
        recoverablePercent: 70,
        taxeFoncier: 1000,
        pno: 100,
        managementFees: 5,
        gli: false
    });
    
    console.log('Timeline Summary:', result.timelineSummary);
    
    // Check if Year 1 is Réel and locked for 3 years
    const year1To3Reel = result.timeline.slice(0, 3).every(t => t.regime === 'reel');
    console.log(`Years 1-3 are Réel: ${year1To3Reel}`);
    
    if (year1To3Reel) console.log('✅ Lock-in test passed (or at least it stayed Réel for 3 years)');
    else console.log('❌ Lock-in test failed');
}

runTests();
