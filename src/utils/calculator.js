/**
 * Financial Calculator based on reference document and specific tax switching rules.
 */

export function calculateNotaryFees(p) {
    const stampDuty = 0.0580 * p;
    const securityContribution = 0.001 * p;
    const fixedCosts = 1000;
    
    let emolument = 0;
    if (p <= 6500) {
        emolument = p * 0.03945;
    } else if (p <= 17000) {
        emolument = 6500 * 0.03945 + (p - 6500) * 0.01627;
    } else if (p <= 60000) {
        emolument = 6500 * 0.03945 + (17000 - 6500) * 0.01627 + (p - 17000) * 0.01085;
    } else {
        emolument = 6500 * 0.03945 + (17000 - 6500) * 0.01627 + (60000 - 17000) * 0.01085 + (p - 60000) * 0.00814;
    }
    
    const vatOnEmolument = emolument * 0.20;
    
    return stampDuty + emolument + vatOnEmolument + securityContribution + fixedCosts;
}

export function generateAmortizationTable(principal, annualRate, years) {
    const monthlyRate = annualRate / 12;
    const totalMonths = years * 12;
    let monthlyPayment = 0;
    if (principal > 0 && monthlyRate > 0) {
        monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    }
    
    let balance = principal;
    const schedule = [];
    
    for (let m = 1; m <= totalMonths; m++) {
        const interest = balance * monthlyRate;
        const principalPaid = monthlyPayment - interest;
        balance -= principalPaid;
        
        schedule.push({
            month: m,
            payment: monthlyPayment,
            interest: interest,
            principal: principalPaid,
            remainingBalance: Math.max(0, balance)
        });
    }
    
    return schedule;
}

export function calculateCapitalGainsTax(rawGain, years) {
    if (years <= 5) return rawGain * 0.362;
    
    let abatIR = 0;
    if (years <= 21) {
        abatIR = (years - 5) * 0.06;
    } else if (years >= 22) {
        abatIR = 1.0;
    }
    
    let abatPS = 0;
    if (years <= 21) {
        abatPS = (years - 5) * 0.0165;
    } else if (years <= 30) {
        abatPS = Math.min(1.0, (21 - 5) * 0.0165 + (years - 21) * 0.09);
    } else {
        abatPS = 1.0;
    }
    
    const taxableIR = rawGain * (1 - abatIR);
    const taxablePS = rawGain * (1 - abatPS);
    
    const taxIR = taxableIR * 0.19;
    const taxPS = taxablePS * 0.172;
    
    let cehr = 0;
    if (rawGain > 200000) {
        cehr = rawGain * 0.04;
    } else if (rawGain > 100000) {
        cehr = rawGain * 0.03;
    } else if (rawGain > 50000) {
        cehr = rawGain * 0.02;
    }
    
    return taxIR + taxPS + cehr;
}

/**
 * Auto-compute TMI based on RFR and parts (2026 tranches).
 */
export function calculateTMI(rfr, parts) {
    const incomePerPart = rfr / parts;
    if (incomePerPart <= 11497) return 0;
    if (incomePerPart <= 29315) return 0.11;
    if (incomePerPart <= 83823) return 0.30;
    if (incomePerPart <= 180294) return 0.41;
    return 0.45;
}

export function simulate({
    initialCapital,
    horizon,
    stockReturn,
    propertyPrice,
    appreciation,
    grossYield,
    taxRegime, // 'micro', 'reel', 'auto'
    rfr,
    parts,
    inflationRate,
    taxeFoncierEscalation,
    maintenanceInflation,
    rentEscalation,
    coproCharges,
    recoverablePercent,
    taxeFoncier,
    pno,
    managementFees,
    gli,
    maintenanceRate = 0.8,
    vacancyRate = 5,
    reinvestRentSavings = true,
    plannedExitYear = 20,
    agentFeesOnSale = 4,
    pfu = 30,
    etfSelection = 'MSCI World – IWDA',
    renovDeductible = 0,
    renovCapitalizable = 0,
    mortgageRate = 3.8,
    mortgageTerm,
    insuranceRate = 0.25
}) {
    const C0 = initialCapital;
    const years = horizon;
    const r_s = stockReturn / 100;
    const p = propertyPrice;
    const r_a = appreciation / 100;
    const y_g = grossYield / 100;
    const inf = inflationRate / 100;
    
    const tmi = calculateTMI(rfr, parts);

    const notaryFees = calculateNotaryFees(p);
    const downPayment = initialCapital - notaryFees; 
    const loanAmount = p - downPayment;
    
    const mRate = mortgageRate / 100;
    const iRate = insuranceRate / 100;
    const term = mortgageTerm || horizon;
    
    const annualInsurance = p * iRate;
    
    const schedule = generateAmortizationTable(loanAmount, mRate, term);
    const monthlyPayment = schedule[0]?.payment || 0;
    const annualMortgagePayment = monthlyPayment * 12;

    const data = [];
    const timeline = [];
    
    // Simulation state
    let currentStocks = C0;
    let currentPropValue = p;
    let accumulatedRentalCash = 0;
    let accumulatedRentalBasis = 0;
    let accumulatedLiveinCash = 0;
    let accumulatedLiveinBasis = 0;
    
    let deficitPool = []; // Array of { amount, year }
    let lockedInReel = false;
    let yearsSinceSwitch = 0;

    let rentalSummary = {
        totalRent: 0,
        totalCosts: 0,
        totalInterest: 0,
        totalTax: 0,
        totalSaving: 0,
    };
    
    let liveinSummary = {
        totalRentSaved: 0,
        totalCosts: 0,
        totalInterest: 0,
    };

    data.push({
      year: 0,
      stocks: C0,
      rental: C0,
      livein: C0,
      realStocks: C0,
      realRental: C0,
      realLivein: C0
    });

    for (let year = 1; year <= years; year++) {
      const annualMortgagePayment = year <= term ? monthlyPayment * 12 : 0;
      
      // 1. Stocks
      currentStocks = currentStocks * (1 + r_s);

      // 2. Rental
      currentPropValue = currentPropValue * (1 + r_a);
      const currentYearRent = p * y_g * Math.pow(1 + rentEscalation/100, year);
      
      const currentTaxeFoncier = taxeFoncier * Math.pow(1 + taxeFoncierEscalation/100, year);
      const currentCopro = coproCharges * 12 * Math.pow(1 + inf, year); // Assume grows with CPI
      const nonRecoverableCopro = currentCopro * (1 - recoverablePercent/100);
      const currentMaintenance = (p * (maintenanceRate / 100)) * Math.pow(1 + maintenanceInflation/100, year);
      
      const liveinRunningCosts = currentTaxeFoncier + nonRecoverableCopro + pno + currentMaintenance;
      const rentalRunningCosts = liveinRunningCosts + (currentYearRent * managementFees/100) + (gli ? currentYearRent * 0.03 : 0);
      
      // Tax calculation for this year under both regimes
      const microTaxBase = currentYearRent * 0.70; 
      const microTax = microTaxBase * (tmi + 0.172);
      
      const interestThisYear = schedule.slice((year-1)*12, year*12).reduce((sum, m) => sum + m.interest, 0);
      const totalDeductions = interestThisYear + rentalRunningCosts + annualInsurance;
      const netFoncier = currentYearRent - totalDeductions;
      
      let reelTax = 0;
      let taxSaving = 0;
      let tempPool = deficitPool.map(d => ({ ...d }));
      let newDeficit = 0;
      
      if (netFoncier >= 0) {
          let remainingIncome = netFoncier;
          for (let i = 0; i < tempPool.length; i++) {
              const d = tempPool[i];
              if (year - d.year <= 10 && d.amount > 0) {
                  const toUse = Math.min(remainingIncome, d.amount);
                  remainingIncome -= toUse;
                  d.amount -= toUse;
                  if (remainingIncome === 0) break;
              }
          }
          reelTax = remainingIncome * (tmi + 0.172);
      } else {
          // Deficit foncier
          const absoluteDeficit = Math.abs(netFoncier);
          const imputable = Math.min(absoluteDeficit, 10700);
          taxSaving = imputable * tmi;
          newDeficit = absoluteDeficit - imputable;
          reelTax = 0;
      }

      // Switching logic
      let chosenRegime = 'micro';
      let isForcedReel = false;
      
      if (taxRegime === 'reel') {
          chosenRegime = 'reel';
      } else if (taxRegime === 'micro') {
          chosenRegime = 'micro';
      } else { // 'auto'
          if (currentYearRent > 15000) {
              chosenRegime = 'reel';
              isForcedReel = true;
          } else if (lockedInReel && yearsSinceSwitch < 3) {
              chosenRegime = 'reel';
          } else if (reelTax - taxSaving < microTax) { // Compare net cost
              chosenRegime = 'reel';
          } else {
              chosenRegime = 'micro';
          }
      }
      
      // Apply state changes based on choice
      if (chosenRegime === 'reel') {
          if (!lockedInReel || yearsSinceSwitch >= 3) {
              lockedInReel = true;
              yearsSinceSwitch = 1;
          } else {
              yearsSinceSwitch++;
          }
          
          deficitPool = tempPool;
          if (newDeficit > 0) {
              deficitPool.push({ amount: newDeficit, year: year });
          }
      } else {
          lockedInReel = false;
          yearsSinceSwitch = 0;
      }
      
      const appliedTax = chosenRegime === 'reel' ? reelTax : microTax;
      const appliedSaving = chosenRegime === 'reel' ? taxSaving : 0;
      
      const netCashFlow = currentYearRent - rentalRunningCosts - annualMortgagePayment - annualInsurance - appliedTax + appliedSaving;
      
      accumulatedRentalBasis += netCashFlow;
      if (accumulatedRentalCash > 0) {
          accumulatedRentalCash = accumulatedRentalCash * (1 + r_s) + netCashFlow;
      } else {
          accumulatedRentalCash = accumulatedRentalCash * (1 + mRate) + netCashFlow;
      }

      const remainingLoan = schedule[year * 12 - 1]?.remainingBalance || 0;
      const saleProceeds = currentPropValue * (1 - agentFeesOnSale / 100);
      const rawGain = saleProceeds - (p + notaryFees);
      const gainTax = calculateCapitalGainsTax(Math.max(0, rawGain), year);
      
      const rentalCashGains = accumulatedRentalCash - accumulatedRentalBasis;
      const netRentalCash = accumulatedRentalCash - (rentalCashGains > 0 ? rentalCashGains * 0.30 : 0);
      
      const rentalWealth = currentPropValue - remainingLoan + netRentalCash - (year === years ? gainTax : 0);

      // 3. Live-in
      const rentSaved = currentYearRent;
      const liveinNetCashFlow = rentSaved - annualMortgagePayment - liveinRunningCosts - annualInsurance;
      
      accumulatedLiveinBasis += liveinNetCashFlow;

      rentalSummary.totalRent += currentYearRent;
      rentalSummary.totalCosts += rentalRunningCosts;
      rentalSummary.totalInterest += interestThisYear;
      rentalSummary.totalTax += appliedTax;
      rentalSummary.totalSaving += appliedSaving;
      
      liveinSummary.totalRentSaved += rentSaved;
      liveinSummary.totalCosts += liveinRunningCosts;
      liveinSummary.totalInterest += interestThisYear;
      accumulatedLiveinCash = accumulatedLiveinCash * (1 + r_s) + liveinNetCashFlow;
      
      const liveinCashGains = accumulatedLiveinCash - accumulatedLiveinBasis;
      const netLiveinCash = accumulatedLiveinCash - (liveinCashGains > 0 ? liveinCashGains * 0.30 : 0);
      
      const liveinWealth = currentPropValue - remainingLoan + netLiveinCash;

      // Stocks liquidation
      const stockGains = currentStocks - C0;
      const netStocks = currentStocks - (stockGains > 0 ? stockGains * 0.30 : 0);

      const inflationFactor = Math.pow(1 + inf, year);

      data.push({
        year: year,
        stocks: Math.round(netStocks),
        rental: Math.round(rentalWealth),
        livein: Math.round(liveinWealth),
        realStocks: Math.round(netStocks / inflationFactor),
        realRental: Math.round(rentalWealth / inflationFactor),
        realLivein: Math.round(liveinWealth / inflationFactor)
      });
      
      timeline.push({
          year,
          regime: chosenRegime,
          saving: appliedSaving,
          forced: isForcedReel,
          hasDeficit: netFoncier < 0
      });
    }
    
    // Generate summary timeline
    const timelineSummary = [];
    let currentBlock = null;

    for (const item of timeline) {
        if (!currentBlock) {
            currentBlock = {
                startYear: item.year,
                endYear: item.year,
                regime: item.regime,
                items: [item],
                forced: item.forced
            };
        } else if (currentBlock.regime === item.regime && currentBlock.forced === item.forced) {
            currentBlock.endYear = item.year;
            currentBlock.items.push(item);
        } else {
            timelineSummary.push(formatBlock(currentBlock));
            currentBlock = {
                startYear: item.year,
                endYear: item.year,
                regime: item.regime,
                items: [item],
                forced: item.forced
            };
        }
    }
    if (currentBlock) {
        timelineSummary.push(formatBlock(currentBlock));
    }

    function formatBlock(block) {
        const yearsStr = block.startYear === block.endYear ? `Yr ${block.startYear}` : `Yr ${block.startYear}–${block.endYear}`;
        const regimeStr = block.regime === 'reel' ? 'Réel' : 'Micro';
        let detailStr = '';
        
        if (block.forced) {
            return `Forced réel from yr ${block.startYear} (rent > 15 000 €)`;
        }
        
        if (block.regime === 'reel') {
            const hasDeficit = block.items.some(k => k.hasDeficit);
            if (hasDeficit) {
                const avgSaving = Math.round(block.items.reduce((sum, item) => sum + item.saving, 0) / block.items.length);
                detailStr = ` (déficit foncier — saves ${avgSaving} €/yr on other income)`;
            } else {
                detailStr = ` (interest still high — réel saves vs. micro)`;
            }
        } else {
            detailStr = ` (interest low, 30% abattement now more generous)`;
        }
        
        return `${yearsStr}   ${regimeStr}${detailStr}`;
    }
    
    const stockGains = currentStocks - C0;
    const stocksSummary = {
        initialCapital: C0,
        finalValue: Math.round(currentStocks - (stockGains > 0 ? stockGains * 0.30 : 0)),
        totalGains: Math.round(stockGains),
        taxes: Math.round(stockGains > 0 ? stockGains * 0.30 : 0)
    };
    
    rentalSummary.finalPropValue = Math.round(currentPropValue);
    liveinSummary.finalPropValue = Math.round(currentPropValue);

    return { data, timeline, timelineSummary, rentalSummary, liveinSummary, stocksSummary };
}
