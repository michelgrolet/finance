import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { simulate, calculateTMI, calculateNotaryFees } from './utils/calculator'
import './index.css'

const translations = {
  en: {
    title: "Wealth Simulator",
    subtitle: "Compare Stocks, Rental, and Live-in Investment Paths",
    parameters: "Parameters",
    initialCapital: "Initial Capital",
    horizon: "Time Horizon",
    years: "Years",
    stocks: "Stock Market",
    annualReturn: "Annual Return",
    realEstate: "Real Estate",
    propertyPrice: "Property Price",
    appreciation: "Annual Appreciation",
    rentalSpecific: "Rental Specific",
    grossYield: "Gross Rental Yield",
    taxLayer: "French Tax Layer",
    enableTax: "Enable French Tax Simulation",
    taxRegime: "Tax Regime",
    tmi: "Your TMI",
    advanced: "Advanced Options",
    inflation: "Inflation Rate",
    showReal: "Show Real Value (Inflation)",
    projection: "Projection",
    stocksFinal: "Stocks Final",
    rentalFinal: "Rental Final",
    liveinFinal: "Live-in Final",
    stocksLegend: "Stocks",
    rentalLegend: "Rental",
    liveinLegend: "Live-in",
    tabGeneral: "General",
    tabFoyer: "Foyer",
    tabAcquisition: "Acquisition",
    tabCosts: "Costs",
    tabRental: "Rental",
    tabLivein: "Live-in",
    tabMarket: "Market",
    tabEtf: "ETF",
    tabSim: "Sim",
    situation: "Situation matrimoniale",
    single: "Single",
    couple: "Married / PACS",
    children: "Number of children",
    rfr: "Revenu fiscal de référence (€/yr)",
    tmiAuto: "TMI (auto):",
    purchasePrice: "Purchase price (€)",
    surface: "Surface area (m²)",
    downPayment: "Down payment (%)",
    mortgageRateInput: "Mortgage rate (%)",
    mortgageTermInput: "Mortgage term (years)",
    insuranceRateInput: "Assurance emprunteur (%/yr)",
    taxeFoncierLabel: "Taxe foncière (€/yr)",
    coproChargesLabel: "Copro charges (€/mo)",
    recoverablePercentLabel: "Recoverable charges (%)",
    pnoLabel: "Home insurance / PNO (€/yr)",
    monthlyRentLabel: "Monthly rent (€/mo)",
    vacancyRateLabel: "Vacancy rate (%)",
    auto: "Auto (Optimal)",
    micro: "Micro-foncier",
    reel: "Foncier Réel",
    marketRentLabel: "Equivalent market rent (€/mo)",
    reinvestSavingsLabel: "Reinvest rent savings monthly",
    appreciationLabel: "Annual property appreciation (%)",
    inflationLabel: "General inflation (%)",
    taxeFoncierEscalationLabel: "Taxe foncière escalation (%)",
    cagr: "CAGR (%)",
    reinvestCashflow: "Reinvest cashflow delta",
    horizonLabel: "Time horizon (years)",
  },
  fr: {
    title: "Simulateur de Patrimoine",
    subtitle: "Comparez les investissements en Bourse, Locatif et Résidence Principale",
    parameters: "Paramètres",
    initialCapital: "Capital Initial",
    horizon: "Horizon Temporel",
    years: "Ans",
    stocks: "Bourse",
    annualReturn: "Rendement Annuel",
    realEstate: "Immobilier",
    propertyPrice: "Prix du Bien",
    appreciation: "Appréciation Annuelle",
    rentalSpecific: "Spécifique Locatif",
    grossYield: "Rendement Brut",
    taxLayer: "Fiscalité Française",
    enableTax: "Activer la simulation fiscale",
    taxRegime: "Régime Fiscal",
    tmi: "Votre TMI",
    advanced: "Options Avancées",
    inflation: "Taux d'Inflation",
    showReal: "Afficher en valeur réelle",
    projection: "Projection",
    stocksFinal: "Bourse Final",
    rentalFinal: "Locatif Final",
    liveinFinal: "Résidence P. Final",
    stocksLegend: "Bourse",
    rentalLegend: "Locatif",
    liveinLegend: "Résidence P.",
    tabGeneral: "Général",
    tabFoyer: "Foyer",
    tabAcquisition: "Acquisition",
    tabCosts: "Coûts",
    tabRental: "Locatif",
    tabLivein: "Résidence P.",
    tabMarket: "Marché",
    tabEtf: "ETF",
    tabSim: "Sim",
    situation: "Situation matrimoniale",
    single: "Célibataire",
    couple: "Marié / PACS",
    children: "Nombre d'enfants",
    rfr: "Revenu fiscal de référence (€/an)",
    tmiAuto: "TMI (auto) :",
    purchasePrice: "Prix d'achat (€)",
    surface: "Surface (m²)",
    downPayment: "Apport (%)",
    mortgageRateInput: "Taux d'emprunt (%)",
    mortgageTermInput: "Durée (ans)",
    insuranceRateInput: "Assurance emprunteur (%/an)",
    taxeFoncierLabel: "Taxe foncière (€/an)",
    coproChargesLabel: "Charges de copro (€/mois)",
    recoverablePercentLabel: "Charges récupérables (%)",
    pnoLabel: "Assurance PNO (€/an)",
    monthlyRentLabel: "Loyer mensuel (€/mois)",
    vacancyRateLabel: "Taux de vacance (%)",
    auto: "Auto (Optimal)",
    micro: "Micro-foncier",
    reel: "Foncier Réel",
    marketRentLabel: "Loyer de marché équivalent (€/mois)",
    reinvestSavingsLabel: "Réinvestir l'économie de loyer mensuellement",
    appreciationLabel: "Appréciation annuelle du bien (%)",
    inflationLabel: "Inflation générale (%)",
    taxeFoncierEscalationLabel: "Augmentation taxe foncière (%)",
    cagr: "CAGR (%)",
    reinvestCashflow: "Réinvestir le delta de cashflow",
    horizonLabel: "Horizon temporel (ans)",
  }
}

const NumberInputWithSlider = ({ label, value, onChange, min, max, step = 1 }) => (
  <div className="input-group">
    <label>{label}</label>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <input 
        type="range" 
        min={min} 
        max={max} 
        step={step} 
        value={value} 
        onChange={(e) => onChange(Number(e.target.value))} 
        style={{ flex: 1 }}
      />
      <input 
        type="number" 
        min={min} 
        max={max} 
        step={step} 
        value={value} 
        onChange={(e) => onChange(Number(e.target.value))} 
        style={{ width: '90px', flexShrink: 0 }}
      />
    </div>
  </div>
)

function App() {
  // State for inputs
  // State for inputs
  const savedSettings = JSON.parse(localStorage.getItem('calculator_settings') || '{}')

  // Foyer Fiscal
  const [situation, setSituation] = useState(savedSettings.situation ?? 'couple')
  const [children, setChildren] = useState(savedSettings.children ?? 0)
  const [rfr, setRfr] = useState(savedSettings.rfr ?? 80000)

  // Acquisition
  const [propertyPrice, setPropertyPrice] = useState(savedSettings.propertyPrice ?? 652500)
  const [surface, setSurface] = useState(savedSettings.surface ?? 75)
  const [agencyFees, setAgencyFees] = useState(savedSettings.agencyFees ?? 0)
  const [renovDeductible, setRenovDeductible] = useState(savedSettings.renovDeductible ?? 0)
  const [renovCapitalizable, setRenovCapitalizable] = useState(savedSettings.renovCapitalizable ?? 0)
  const [downPaymentPercent, setDownPaymentPercent] = useState(savedSettings.downPaymentPercent ?? 20)
  const [mortgageRate, setMortgageRate] = useState(savedSettings.mortgageRate ?? 3.80)
  const [mortgageTerm, setMortgageTerm] = useState(savedSettings.mortgageTerm ?? 25)
  const [garantieType, setGarantieType] = useState(savedSettings.garantieType ?? 'caution')
  const [insuranceRate, setInsuranceRate] = useState(savedSettings.insuranceRate ?? 0.25)
  const [notaryFeesMode, setNotaryFeesMode] = useState(savedSettings.notaryFeesMode ?? 'forfait')

  // Annual holding costs
  const [taxeFoncier, setTaxeFoncier] = useState(savedSettings.taxeFoncier ?? 1200)
  const [coproCharges, setCoproCharges] = useState(savedSettings.coproCharges ?? 280)
  const [recoverablePercent, setRecoverablePercent] = useState(savedSettings.recoverablePercent ?? 75)
  const [maintenanceRate, setMaintenanceRate] = useState(savedSettings.maintenanceRate ?? 0.8)
  const [pno, setPno] = useState(savedSettings.pno ?? 250)
  const [managementFees, setManagementFees] = useState(savedSettings.managementFees ?? 8)
  const [gli, setGli] = useState(savedSettings.gli ?? false)

  // Rental mode
  const [monthlyRent, setMonthlyRent] = useState(savedSettings.monthlyRent ?? 1800)
  const [vacancyRate, setVacancyRate] = useState(savedSettings.vacancyRate ?? 5)
  const [rentEscalation, setRentEscalation] = useState(savedSettings.rentEscalation ?? 1.8)
  const [taxRegime, setTaxRegime] = useState(savedSettings.taxRegime ?? 'auto')

  // Live-in mode
  const [marketRent, setMarketRent] = useState(savedSettings.marketRent ?? 1800)
  const [reinvestRentSavings, setReinvestRentSavings] = useState(savedSettings.reinvestRentSavings ?? true)
  const [plannedExitYear, setPlannedExitYear] = useState(savedSettings.plannedExitYear ?? 20)

  // Market assumptions
  const [appreciation, setAppreciation] = useState(savedSettings.appreciation ?? 2.8)
  const [inflationRate, setInflationRate] = useState(savedSettings.inflationRate ?? 2.0)
  const [maintenanceInflation, setMaintenanceInflation] = useState(savedSettings.maintenanceInflation ?? 3.0)
  const [taxeFoncierEscalation, setTaxeFoncierEscalation] = useState(savedSettings.taxeFoncierEscalation ?? 3.5)

  // ETF / stocks
  const [etfSelection, setEtfSelection] = useState(savedSettings.etfSelection ?? 'MSCI World – IWDA')
  const [stockReturn, setStockReturn] = useState(savedSettings.stockReturn ?? 9.2)
  const [reinvestCashflowDelta, setReinvestCashflowDelta] = useState(savedSettings.reinvestCashflowDelta ?? true)
  const [pfu, setPfu] = useState(savedSettings.pfu ?? 30)

  // Simulation
  const [horizon, setHorizon] = useState(savedSettings.horizon ?? 20)
  const [agentFeesOnSale, setAgentFeesOnSale] = useState(savedSettings.agentFeesOnSale ?? 4)

  const [useRealValues, setUseRealValues] = useState(savedSettings.useRealValues ?? false)
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en')
  const [activeTab, setActiveTab] = useState('general')

  useEffect(() => {
    const settings = {
      situation, children, rfr, propertyPrice, surface, agencyFees,
      renovDeductible, renovCapitalizable, downPaymentPercent,
      mortgageRate, mortgageTerm, garantieType, insuranceRate, notaryFeesMode,
      taxeFoncier, coproCharges, recoverablePercent, maintenanceRate,
      pno, managementFees, gli, monthlyRent, vacancyRate, rentEscalation,
      taxRegime, marketRent, reinvestRentSavings, plannedExitYear,
      appreciation, inflationRate, maintenanceInflation, taxeFoncierEscalation,
      etfSelection, stockReturn, reinvestCashflowDelta, pfu,
      horizon, agentFeesOnSale, useRealValues
    }
    localStorage.setItem('calculator_settings', JSON.stringify(settings))
  }, [
      situation, children, rfr, propertyPrice, surface, agencyFees,
      renovDeductible, renovCapitalizable, downPaymentPercent,
      mortgageRate, mortgageTerm, garantieType, insuranceRate, notaryFeesMode,
      taxeFoncier, coproCharges, recoverablePercent, maintenanceRate,
      pno, managementFees, gli, monthlyRent, vacancyRate, rentEscalation,
      taxRegime, marketRent, reinvestRentSavings, plannedExitYear,
      appreciation, inflationRate, maintenanceInflation, taxeFoncierEscalation,
      etfSelection, stockReturn, reinvestCashflowDelta, pfu,
      horizon, agentFeesOnSale, useRealValues
  ])

  const resetAllValues = () => {
    setSituation('couple')
    setChildren(0)
    setRfr(80000)
    setPropertyPrice(652500)
    setSurface(75)
    setAgencyFees(0)
    setRenovDeductible(0)
    setRenovCapitalizable(0)
    setDownPaymentPercent(20)
    setMortgageRate(3.80)
    setMortgageTerm(25)
    setGarantieType('caution')
    setInsuranceRate(0.25)
    setNotaryFeesMode('forfait')
    setTaxeFoncier(1200)
    setCoproCharges(280)
    setRecoverablePercent(75)
    setMaintenanceRate(0.8)
    setPno(250)
    setManagementFees(8)
    setGli(false)
    setMonthlyRent(1800)
    setVacancyRate(5)
    setRentEscalation(1.8)
    setTaxRegime('auto')
    setMarketRent(1800)
    setReinvestRentSavings(true)
    setPlannedExitYear(20)
    setAppreciation(2.8)
    setInflationRate(2.0)
    setMaintenanceInflation(3.0)
    setTaxeFoncierEscalation(3.5)
    setEtfSelection('MSCI World – IWDA')
    setStockReturn(9.2)
    setReinvestCashflowDelta(true)
    setPfu(30)
    setHorizon(20)
    setAgentFeesOnSale(4)
    setUseRealValues(false)
  }

  const actualNotaryFees = calculateNotaryFees(propertyPrice);
  const calculatedInitialCapital = propertyPrice * (downPaymentPercent / 100) + actualNotaryFees;
  const calculatedGrossYield = (monthlyRent * 12) / propertyPrice;
  const baseChildren = Math.min(children, 2) * 0.5 + Math.max(0, children - 2);
  const parts = (situation === 'couple' ? 2 : 1) + baseChildren;

  const { data, timeline, rentalSummary, liveinSummary, stocksSummary } = simulate({
    initialCapital: calculatedInitialCapital,
    horizon,
    stockReturn,
    propertyPrice,
    appreciation,
    grossYield: calculatedGrossYield * 100,
    taxRegime,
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
    mortgageRate,
    mortgageTerm,
    insuranceRate,
    vacancyRate,
    reinvestRentSavings,
    plannedExitYear,
    agentFeesOnSale,
    maintenanceRate,
    pfu,
    etfSelection,
    renovDeductible,
    renovCapitalizable
  })

  const finalYearData = data[data.length - 1]

  const formatCurrency = (val) => {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val)
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
          <div className="tabs-nav">
              <button className={activeTab === 'general' ? 'active' : ''} onClick={() => setActiveTab('general')}>{translations[lang].tabGeneral}</button>
              <button className={activeTab === 'foyer' ? 'active' : ''} onClick={() => setActiveTab('foyer')}>{translations[lang].tabFoyer}</button>
              <button className={activeTab === 'acquisition' ? 'active' : ''} onClick={() => setActiveTab('acquisition')}>{translations[lang].tabAcquisition}</button>
              <button className={activeTab === 'costs' ? 'active' : ''} onClick={() => setActiveTab('costs')}>{translations[lang].tabCosts}</button>
              <button className={activeTab === 'rental' ? 'active' : ''} onClick={() => setActiveTab('rental')}>{translations[lang].tabRental}</button>
              <button className={activeTab === 'livein' ? 'active' : ''} onClick={() => setActiveTab('livein')}>{translations[lang].tabLivein}</button>
              <button className={activeTab === 'market' ? 'active' : ''} onClick={() => setActiveTab('market')}>{translations[lang].tabMarket}</button>
              <button className={activeTab === 'etf' ? 'active' : ''} onClick={() => setActiveTab('etf')}>{translations[lang].tabEtf}</button>
              <button className={activeTab === 'simulation' ? 'active' : ''} onClick={() => setActiveTab('simulation')}>{translations[lang].tabSim}</button>
          </div>

          <div className="tab-content" style={{ flex: 1, overflowY: 'auto', marginTop: '1rem' }}>
              {activeTab === 'general' && (
                  <>
                      <h2>{translations[lang].tabGeneral}</h2>
                      
                      <NumberInputWithSlider 
                          label={translations[lang].horizonLabel} 
                          value={horizon} 
                          onChange={setHorizon} 
                          min={1} 
                          max={50} 
                      />
                      
                      <NumberInputWithSlider 
                          label={translations[lang].purchasePrice} 
                          value={propertyPrice} 
                          onChange={setPropertyPrice} 
                          min={50000} 
                          max={2000000} 
                          step={10000} 
                      />
                      
                      <NumberInputWithSlider 
                          label={translations[lang].downPayment} 
                          value={downPaymentPercent} 
                          onChange={setDownPaymentPercent} 
                          min={0} 
                          max={100} 
                      />
                      
                      <NumberInputWithSlider 
                          label={translations[lang].mortgageRateInput} 
                          value={mortgageRate} 
                          onChange={setMortgageRate} 
                          min={0} 
                          max={10} 
                          step={0.1} 
                      />
                      
                      <div className="input-group">
                          <label>{translations[lang].monthlyRentLabel}</label>
                          <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(Number(e.target.value))} />
                      </div>
                      
                      <div className="input-group">
                          <label>{translations[lang].taxRegime}</label>
                          <select value={taxRegime} onChange={(e) => setTaxRegime(e.target.value)}>
                              <option value="auto">{translations[lang].auto}</option>
                              <option value="micro">{translations[lang].micro}</option>
                              <option value="reel">{translations[lang].reel}</option>
                          </select>
                      </div>
                      
                      <div className="input-group">
                          <label>{translations[lang].cagr}</label>
                          <input type="number" value={stockReturn} step="0.1" onChange={(e) => setStockReturn(Number(e.target.value))} />
                      </div>
                      
                      <div className="input-group">
                          <label>{translations[lang].inflationLabel}</label>
                          <input type="number" value={inflationRate} step="0.1" onChange={(e) => setInflationRate(Number(e.target.value))} />
                      </div>

                      <div className="input-group toggle-group">
                          <label>{translations[lang].showReal}</label>
                          <input type="checkbox" checked={useRealValues} onChange={(e) => setUseRealValues(e.target.checked)} />
                      </div>

                      <div className="input-group" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                          <button 
                              onClick={resetAllValues} 
                              className="btn-reset"
                              title="Reset all values"
                              aria-label="Reset all values"
                          >
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                          </button>
                      </div>
                  </>
              )}

              {activeTab === 'foyer' && (
                  <>
                      <h2>{translations[lang].tabFoyer}</h2>
                      <div className="input-group">
                          <label>{translations[lang].situation}</label>
                          <select value={situation} onChange={(e) => setSituation(e.target.value)}>
                              <option value="single">{translations[lang].single}</option>
                              <option value="couple">{translations[lang].couple}</option>
                          </select>
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].children}</label>
                          <input type="number" value={children} min="0" max="10" onChange={(e) => setChildren(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].rfr}</label>
                          <input type="number" value={rfr} step="5000" onChange={(e) => setRfr(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].tmiAuto} {Math.round(calculateTMI(rfr, parts) * 100)}%</label>
                      </div>
                  </>
              )}

              {activeTab === 'acquisition' && (
                  <>
                      <h2>{translations[lang].tabAcquisition}</h2>
                      <NumberInputWithSlider 
                          label={translations[lang].purchasePrice} 
                          value={propertyPrice} 
                          onChange={setPropertyPrice} 
                          min={50000} 
                          max={2000000} 
                          step={10000} 
                      />
                      <div className="input-group">
                          <label>{translations[lang].surface}</label>
                          <input type="number" value={surface} onChange={(e) => setSurface(Number(e.target.value))} />
                      </div>
                      <NumberInputWithSlider 
                          label={translations[lang].downPayment} 
                          value={downPaymentPercent} 
                          onChange={setDownPaymentPercent} 
                          min={0} 
                          max={100} 
                      />
                      <NumberInputWithSlider 
                          label={translations[lang].mortgageRateInput} 
                          value={mortgageRate} 
                          onChange={setMortgageRate} 
                          min={0} 
                          max={10} 
                          step={0.1} 
                      />
                      <div className="input-group">
                          <label>{translations[lang].mortgageTermInput}</label>
                          <input type="number" value={mortgageTerm} onChange={(e) => setMortgageTerm(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].insuranceRateInput}</label>
                          <input type="number" value={insuranceRate} step="0.05" onChange={(e) => setInsuranceRate(Number(e.target.value))} />
                      </div>
                  </>
              )}

              {activeTab === 'costs' && (
                  <>
                      <h2>{translations[lang].tabCosts}</h2>
                      <div className="input-group">
                          <label>{translations[lang].taxeFoncierLabel}</label>
                          <input type="number" value={taxeFoncier} onChange={(e) => setTaxeFoncier(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].coproChargesLabel}</label>
                          <input type="number" value={coproCharges} onChange={(e) => setCoproCharges(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].recoverablePercentLabel}</label>
                          <input type="number" value={recoverablePercent} onChange={(e) => setRecoverablePercent(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].pnoLabel}</label>
                          <input type="number" value={pno} onChange={(e) => setPno(Number(e.target.value))} />
                      </div>
                  </>
              )}

              {activeTab === 'rental' && (
                  <>
                      <h2>{translations[lang].tabRental}</h2>
                      <div className="input-group">
                          <label>{translations[lang].monthlyRentLabel}</label>
                          <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].vacancyRateLabel}</label>
                          <input type="number" value={vacancyRate} onChange={(e) => setVacancyRate(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].taxRegime}</label>
                          <select value={taxRegime} onChange={(e) => setTaxRegime(e.target.value)}>
                              <option value="auto">{translations[lang].auto}</option>
                              <option value="micro">{translations[lang].micro}</option>
                              <option value="reel">{translations[lang].reel}</option>
                          </select>
                      </div>
                  </>
              )}

              {activeTab === 'livein' && (
                  <>
                      <h2>{translations[lang].tabLivein}</h2>
                      <div className="input-group">
                          <label>{translations[lang].marketRentLabel}</label>
                          <input type="number" value={marketRent} onChange={(e) => setMarketRent(Number(e.target.value))} />
                      </div>
                      <div className="input-group toggle-group">
                          <label>{translations[lang].reinvestSavingsLabel}</label>
                          <input type="checkbox" checked={reinvestRentSavings} onChange={(e) => setReinvestRentSavings(e.target.checked)} />
                      </div>
                  </>
              )}

              {activeTab === 'market' && (
                  <>
                      <h2>{translations[lang].tabMarket}</h2>
                      <div className="input-group">
                          <label>{translations[lang].appreciationLabel}</label>
                          <input type="number" value={appreciation} step="0.1" onChange={(e) => setAppreciation(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].inflationLabel}</label>
                          <input type="number" value={inflationRate} step="0.1" onChange={(e) => setInflationRate(Number(e.target.value))} />
                      </div>
                      <div className="input-group">
                          <label>{translations[lang].taxeFoncierEscalationLabel}</label>
                          <input type="number" value={taxeFoncierEscalation} step="0.1" onChange={(e) => setTaxeFoncierEscalation(Number(e.target.value))} />
                      </div>
                  </>
              )}

              {activeTab === 'etf' && (
                  <>
                      <h2>{translations[lang].tabEtf}</h2>
                      <div className="input-group">
                          <label>{translations[lang].cagr}</label>
                          <input type="number" value={stockReturn} step="0.1" onChange={(e) => setStockReturn(Number(e.target.value))} />
                      </div>
                      <div className="input-group toggle-group">
                          <label>{translations[lang].reinvestCashflow}</label>
                          <input type="checkbox" checked={reinvestCashflowDelta} onChange={(e) => setReinvestCashflowDelta(e.target.checked)} />
                      </div>
                  </>
              )}

              {activeTab === 'simulation' && (
                  <>
                      <h2>{translations[lang].tabSim}</h2>
                      <NumberInputWithSlider 
                          label={translations[lang].horizonLabel} 
                          value={horizon} 
                          onChange={setHorizon} 
                          min={1} 
                          max={50} 
                      />
                  </>
              )}
          </div>

          <div className="input-group" style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <button 
                  onClick={() => {
                      const newLang = lang === 'en' ? 'fr' : 'en';
                      setLang(newLang);
                      localStorage.setItem('lang', newLang);
                  }} 
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}
              >
                  {lang === 'en' ? 'FR' : 'EN'}
              </button>
          </div>
      </aside>

      <main className="main-content">


          <section className="chart-section">
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="year" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip 
                      contentStyle={{ background: 'rgba(11, 15, 25, 0.8)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Legend />
                    <Line type="monotone" dataKey={useRealValues ? "realStocks" : "stocks"} name={translations[lang].stocksLegend} stroke="#9ca3af" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey={useRealValues ? "realRental" : "rental"} name={translations[lang].rentalLegend} stroke="#10b981" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey={useRealValues ? "realLivein" : "livein"} name={translations[lang].liveinLegend} stroke="#f59e0b" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              <div className="summary-cards">
                  <div className="card">
                      <h3>{translations[lang].stocksFinal}</h3>
                      <div className="value" style={{color: '#9ca3af'}}>{formatCurrency(useRealValues ? finalYearData.realStocks : finalYearData.stocks)}</div>
                      <div className="card-details">
                          <div className="detail-row"><span>Initial:</span> <span>{formatCurrency(stocksSummary.initialCapital)}</span></div>
                          <div className="detail-row"><span>Gains:</span> <span>{formatCurrency(stocksSummary.totalGains)}</span></div>
                          <div className="detail-row"><span>Taxes:</span> <span>{formatCurrency(stocksSummary.taxes)}</span></div>
                      </div>
                  </div>
                  <div className="card">
                      <h3>{translations[lang].rentalFinal}</h3>
                      <div className="value" style={{color: '#10b981'}}>{formatCurrency(useRealValues ? finalYearData.realRental : finalYearData.rental)}</div>
                      <div className="card-details">
                          <div className="detail-row"><span>Prop Price:</span> <span>{formatCurrency(propertyPrice)}</span></div>
                          <div className="detail-row"><span>Final Value:</span> <span>{formatCurrency(rentalSummary.finalPropValue)}</span></div>
                          <div className="detail-row"><span>Total Rent:</span> <span>{formatCurrency(rentalSummary.totalRent)}</span></div>
                          <div className="detail-row"><span>Total Tax:</span> <span>{formatCurrency(rentalSummary.totalTax)}</span></div>
                      </div>
                  </div>
                  <div className="card">
                      <h3>{translations[lang].liveinFinal}</h3>
                      <div className="value" style={{color: '#f59e0b'}}>{formatCurrency(useRealValues ? finalYearData.realLivein : finalYearData.livein)}</div>
                      <div className="card-details">
                          <div className="detail-row"><span>Prop Price:</span> <span>{formatCurrency(propertyPrice)}</span></div>
                          <div className="detail-row"><span>Final Value:</span> <span>{formatCurrency(liveinSummary.finalPropValue)}</span></div>
                          <div className="detail-row"><span>Rent Saved:</span> <span>{formatCurrency(liveinSummary.totalRentSaved)}</span></div>
                          <div className="detail-row"><span>Costs:</span> <span>{formatCurrency(liveinSummary.totalCosts)}</span></div>
                      </div>
                  </div>
              </div>
          </section>
      </main>
    </div>
  )
}

export default App
