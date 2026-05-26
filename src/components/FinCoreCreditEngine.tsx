import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Percent, 
  Sparkles, 
  BarChart4, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  HelpCircle, 
  Coins, 
  ArrowUpRight, 
  Terminal, 
  TrendingUp, 
  Award, 
  Zap, 
  Clock, 
  BookOpen, 
  Layers, 
  Sliders, 
  Workflow, 
  ArrowRight, 
  Scale, 
  RotateCw, 
  DollarSign, 
  FileCheck,
  Building2,
  Lock,
  Boxes,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces for FinCore Credit Engine
interface ScoringResult {
  totalScore: number; // 300 to 850 scale
  riskTier: 'Tier A+ Prime' | 'Tier A Prime' | 'Tier B Standard' | 'Tier C Subprime' | 'Tier D High Risk' | 'Tier F Default';
  annualPercentageRate: number; // dynamically priced APR
  maxApprovedLimit: number; // automated credit limit
  probabilityOfDefault: number; // ML prediction default probability %
  recFactor: number; // revenue based financing payback factor (e.g. 1.08)
  approvalStatus: 'auto_approve' | 'approve_with_review' | 'conditional_approve' | 'decline';
  interestRateDesc: string;
  maxAmountDesc: string;
  conditions: string[];
  declineReason: string;
  reviewTime?: string;
}

interface UnderwritingLog {
  timestamp: string;
  module: 'SIGNAL_INGEST' | 'XGB_UNDERWRITE' | 'SANCTION_SCREEN' | 'PRICING_CALC';
  message: string;
  level: 'INFO' | 'SUCCESS' | 'WARNING';
}

export default function FinCoreCreditEngine() {
  const dialRef = useRef<HTMLDivElement>(null);
  // active tabs within Credit Engine
  const [activeCreditTab, setActiveCreditTab] = useState<'scorer' | 'products' | 'ladder' | 'pricing' | 'risk'>('scorer');
  
  // Option C: Equipment Financing
  const [equipmentCost, setEquipmentCost] = useState<number>(125000);
  const [equipmentTerm, setEquipmentTerm] = useState<number>(60); // 36, 60, 84 months
  const [equipmentVendor, setEquipmentVendor] = useState<string>("DELL Enterprise Edge Racks");

  // Stress testing active state
  const [stressScenario, setStressScenario] = useState<'normal' | 'recession'>('normal');
  // Scoring Input Signals
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(185000);
  const [revenueVolatility, setRevenueVolatility] = useState<number>(12); // Coeff of Variation %
  const [revenueConcentration, setRevenueConcentration] = useState<number>(35); // top 3 clients %
  const [accountAgeDays, setAccountAgeDays] = useState<number>(450);
  const [previousRepayment, setPreviousRepayment] = useState<'excellent' | 'good' | 'new' | 'late'>('excellent');
  const [ownerFico, setOwnerFico] = useState<number>(740);
  const [industryRisk, setIndustryRisk] = useState<'low' | 'medium' | 'high'>('low');
  const [sanctionsCleared, setSanctionsCleared] = useState<boolean>(true);

  // Macroeconomic variables
  const [fedFundsRate, setFedFundsRate] = useState<number>(5.25);
  const [sectorVolatility, setSectorVolatility] = useState<number>(15); // SIC Index stress %
  const [seasonalityMultiplier, setSeasonalityMultiplier] = useState<number>(1.0); // 0.8 - 1.2x

  // Sub-tab specific variables
  const [rbfAmountRequested, setRbfAmountRequested] = useState<number>(80000);
  const [rbfRepayPercent, setRbfRepayPercent] = useState<number>(6); // 5-8% repayment of weekly sales
  
  // Invoice factoring selection list
  const [invoiceAmt, setInvoiceAmt] = useState<number>(45500);
  const [invoiceDaysToDue, setInvoiceDaysToDue] = useState<number>(45);
  const [invoiceAdvancePercent, setInvoiceAdvancePercent] = useState<number>(80);

  // Ladder game states (Auto-Growing Credit Line)
  const [currentCreditStep, setCurrentCreditStep] = useState<number>(1); // Step 1 is $5K
  const [paymentsCompleted, setPaymentsCompleted] = useState<number>(0);
  const [ladderIsGrowing, setLadderIsGrowing] = useState<boolean>(false);
  const [growthMessage, setGrowthMessage] = useState<string>("");

  // Underwrite Run Simulation
  const [underwritingProgress, setUnderwritingProgress] = useState<'idle' | 'running_ingest' | 'running_xgb' | 'running_compliance' | 'completed'>('idle');
  const [underwriteLogs, setUnderwriteLogs] = useState<UnderwritingLog[]>([]);
  const [underwriteRiskRatio, setUnderwriteRiskRatio] = useState<number>(0.02);

  // Selected Signal Category to show in detail drawer
  const [selectedSignalTab, setSelectedSignalTab] = useState<'txn' | 'behavior' | 'alt' | 'macro' | 'personal'>('txn');

  // Dynamic values calculation based on signals
  const [calculatedScore, setCalculatedScore] = useState<ScoringResult>({
    totalScore: 780,
    riskTier: 'Tier A Standard' as any,
    annualPercentageRate: 6.85,
    maxApprovedLimit: 450000,
    probabilityOfDefault: 1.2,
    recFactor: 1.05,
    approvalStatus: 'approve_with_review',
    interestRateDesc: 'fedFundsRate + 5%',
    maxAmountDesc: 'min($2M, 25% annual_revenue)',
    conditions: [],
    declineReason: '',
    reviewTime: '4 hours (manual underwriter)'
  });

  const [hoveredBubble, setHoveredBubble] = useState<number | null>(null);
  const [selectedSqlTab, setSelectedSqlTab] = useState<'credit_scores' | 'loan_applications' | 'loans' | 'repayments'>('credit_scores');

  // Calculate scores dynamically!
  useEffect(() => {
    // Basic weight score formulation
    // Max Score is 850, Min is 300.
    let score = 550; // starts at mid

    // 1. Transaction Signals (35%)
    // Revenue size (max +80)
    const revScore = Math.min((monthlyRevenue / 500000) * 80, 80);
    // Volatility (max -40 if stress is high)
    const volDeduct = Math.min((revenueVolatility / 50) * 40, 40);
    // Concentration (max -30 if too high)
    const concDeduct = Math.min((revenueConcentration / 100) * 30, 30);
    
    // 2. Behavioral Signals (25%)
    // Account age days
    const ageScore = Math.min((accountAgeDays / 1000) * 60, 60);
    // Repayment
    let repayFactor = 50;
    if (previousRepayment === 'excellent') repayFactor = 70;
    if (previousRepayment === 'good') repayFactor = 40;
    if (previousRepayment === 'new') repayFactor = 15;
    if (previousRepayment === 'late') repayFactor = -80;

    // 3. Alt Data Signals (20%)
    // Marketplace profile state, software connectors. Add +40 score
    const altScore = 35; 

    // 4. Macroeconomic Signals (10%)
    const macroDeduct = (sectorVolatility / 40) * 25;

    // 5. Personal (FICO) (10%)
    const personalScore = ((ownerFico - 300) / 550) * 80;

    // Overall sum
    score += (revScore - volDeduct - concDeduct + ageScore + repayFactor + altScore - macroDeduct + personalScore);

    // Apply strict bounds
    score = Math.round(Math.min(Math.max(score, 300), 850));

    if (!sanctionsCleared) {
      score = 300;
    }

    // Determine FDIC Portfolio Risk tier and JPMorgan Underwrite Rules
    let riskTier: ScoringResult['riskTier'] = 'Tier B Standard';
    let approvalStatus: ScoringResult['approvalStatus'] = 'decline';
    let interestRateDesc = 'N/A';
    let maxAmountDesc = '$0 (High Risk)';
    let conditions: string[] = [];
    let declineReason = '';
    let reviewTime = '';
    
    let interest_rate = fedFundsRate;
    let max_amount = 0;
    let defaultRate = 0.38;

    const annualRevenue = monthlyRevenue * 12;

    if (!sanctionsCleared) {
      approvalStatus = 'decline';
      declineReason = 'Compliance sanction screening alert: OFAC / SDN watchlist matching hit.';
      interest_rate = fedFundsRate + 20.0;
      max_amount = 0;
      interestRateDesc = 'N/A';
      maxAmountDesc = '$0 (Sanction Freeze)';
      defaultRate = 1.0;
      riskTier = 'Tier F Default';
    } else if (score > 800) {
      riskTier = 'Tier A+ Prime';
      approvalStatus = 'auto_approve';
      interest_rate = fedFundsRate + 2.0;
      max_amount = Math.min(5000000, 0.40 * annualRevenue);
      interestRateDesc = `Fed Funds Rate (${fedFundsRate}%) + 2.0%`;
      maxAmountDesc = 'min($5M, 40% of Annual Revenue)';
      defaultRate = 0.0035; // <0.5% default probability
    } else if (score > 600) {
      riskTier = 'Tier A Prime';
      approvalStatus = 'approve_with_review';
      interest_rate = fedFundsRate + 5.0;
      max_amount = Math.min(2000000, 0.25 * annualRevenue);
      reviewTime = '4 hours (manual underwriter)';
      interestRateDesc = `Fed Funds Rate (${fedFundsRate}%) + 5.0%`;
      maxAmountDesc = 'min($2M, 25% of Annual Revenue)';
      defaultRate = 0.024; // ~1.2% - 4.8% default probability
    } else if (score > 400) {
      riskTier = 'Tier B Standard';
      approvalStatus = 'conditional_approve';
      interest_rate = fedFundsRate + 10.0;
      max_amount = Math.min(500000, 0.15 * annualRevenue);
      conditions = ['Require co-signer', 'Require personal guarantee'];
      interestRateDesc = `Fed Funds Rate (${fedFundsRate}%) + 10.0%`;
      maxAmountDesc = 'min($500K, 15% of Annual Revenue)';
      defaultRate = 0.125; // ~9.5% - 18.5% default probability
    } else {
      riskTier = 'Tier D High Risk';
      approvalStatus = 'decline';
      declineReason = 'Insufficient payment history / high risk profile';
      interest_rate = fedFundsRate + 15.0;
      max_amount = 0;
      interestRateDesc = 'N/A';
      maxAmountDesc = '$0 (High Risk)';
      defaultRate = 0.42;
    }

    // Apply macro additions
    const finalApr = parseFloat((interest_rate * seasonalityMultiplier).toFixed(2));

    // Limit sizing
    let maxLimit = Math.round(max_amount);
    if (previousRepayment === 'late' && maxLimit > 0) {
      maxLimit = Math.round(maxLimit * 0.3);
    }

    // Payback cost factor (Revenue based financing cost, e.g., repaying $1.06 for every $1.00 borrowed)
    const payFactor = 1.0 + (defaultRate * 1.5) + (finalApr / 100);

    setCalculatedScore({
      totalScore: score,
      riskTier,
      annualPercentageRate: finalApr,
      maxApprovedLimit: maxLimit,
      probabilityOfDefault: parseFloat((defaultRate * 100).toFixed(2)),
      recFactor: parseFloat(payFactor.toFixed(3)),
      approvalStatus,
      interestRateDesc,
      maxAmountDesc,
      conditions,
      declineReason,
      reviewTime
    });

  }, [
    monthlyRevenue, 
    revenueVolatility, 
    revenueConcentration, 
    accountAgeDays, 
    previousRepayment, 
    ownerFico, 
    industryRisk, 
    sanctionsCleared,
    fedFundsRate,
    sectorVolatility,
    seasonalityMultiplier
  ]);

  // Run Real-Time CreditIQ XGBoost automated decision logging pipeline
  const runXGBoostUnderwrite = () => {
    const timeNow = () => new Date().toISOString().split('T')[1].slice(0, 8);
    setUnderwritingProgress('running_ingest');
    
    setUnderwriteLogs([
      { timestamp: timeNow(), module: 'SIGNAL_INGEST', message: 'Pulling 200+ micro-signals from FinCore transactional database...', level: 'INFO' },
      { timestamp: timeNow(), module: 'SIGNAL_INGEST', message: `Extracted 12-month average monthly revenue: $${monthlyRevenue.toLocaleString()}`, level: 'INFO' },
      { timestamp: timeNow(), module: 'SIGNAL_INGEST', message: `Calculated historical volatility index: ${revenueVolatility}% CV.`, level: 'INFO' }
    ]);

    setTimeout(() => {
      setUnderwritingProgress('running_xgb');
      setUnderwriteLogs(prev => [
        ...prev,
        { timestamp: timeNow(), module: 'XGB_UNDERWRITE', message: 'Initializing XGBoost classifier gradient boosting decision trees...', level: 'INFO' },
        { timestamp: timeNow(), module: 'XGB_UNDERWRITE', message: 'AUC-ROC Score: 0.941. GINI Coeff: 0.88. Evaluated 200 trees (depth: 8).', level: 'SUCCESS' },
        { timestamp: timeNow(), module: 'XGB_UNDERWRITE', message: `Inferred Probability of Default (PD) metric: ${calculatedScore.probabilityOfDefault}%`, level: 'SUCCESS' },
        { timestamp: timeNow(), module: 'XGB_UNDERWRITE', message: `Mapped borrower to credit risk profile: ${calculatedScore.riskTier}`, level: 'SUCCESS' }
      ]);
    }, 1200);

    setTimeout(() => {
      setUnderwritingProgress('running_compliance');
      setUnderwriteLogs(prev => [
        ...prev,
        { timestamp: timeNow(), module: 'SANCTION_SCREEN', message: 'Triggering PEP Screening Matrix via global AML sanctions watchlist indexes...', level: 'INFO' },
        { timestamp: timeNow(), module: 'SANCTION_SCREEN', message: sanctionsCleared ? 'PEP status screening: SANCTIONS CLEARED. Clear.' : 'WARNING: Potential watch-list association found.', level: sanctionsCleared ? 'SUCCESS' : 'WARNING' },
        { timestamp: timeNow(), module: 'PRICING_CALC', message: `Dynamic pricing generated. APR set at ${calculatedScore.annualPercentageRate}%, auto-growth ceiling allowed at $${calculatedScore.maxApprovedLimit.toLocaleString()}`, level: 'INFO' }
      ]);
    }, 2400);

    setTimeout(() => {
      setUnderwritingProgress('completed');
      setUnderwriteLogs(prev => [
        ...prev,
        { timestamp: timeNow(), module: 'PRICING_CALC', message: `DECISION COMPLETED: Dynamic credit line of $${(calculatedScore.maxApprovedLimit * 0.8).toLocaleString()} drafted at ${calculatedScore.annualPercentageRate}% APR. Signed by FinCore Risk Committee.`, level: 'SUCCESS' }
      ]);
    }, 3600);
  };

  // Safe credit limit ladder update (interactive game sequence)
  const executeTimelyPaymentReward = () => {
    if (ladderIsGrowing) return;
    setLadderIsGrowing(true);

    const stages = [
      { step: 1, limit: 5000, desc: "Tier 1: Starter Operating line" },
      { step: 2, limit: 25000, desc: "Tier 2: Business Expansion line" },
      { step: 3, limit: 100500, desc: "Tier 3: Segregated Cost segregation line" },
      { step: 4, limit: 500000, desc: "Tier 4: Dynamic Mid-market line" },
      { step: 5, limit: 2500000, desc: "Tier 5: Corporate Liquidity Treasury line" },
      { step: 6, limit: 5000000, desc: "Tier 6: Unlimited FinCore High-Scale facility" }
    ];

    const nextPayments = paymentsCompleted + 1;
    setPaymentsCompleted(nextPayments);

    if (nextPayments % 3 === 0 && currentCreditStep < 6) {
      const nextStep = currentCreditStep + 1;
      const targetMoneys = stages[nextStep - 1].limit;
      setGrowthMessage(`🚀 REPAYMENT SLA SATISFIED! Underwriting module automatically incremented credit limit to $${targetMoneys.toLocaleString()}!`);
      
      setTimeout(() => {
        setCurrentCreditStep(nextStep);
        setLadderIsGrowing(false);
      }, 1500);
    } else {
      setGrowthMessage(`✅ Timely payment verified in standard double-entry ledger database! Status is active. [${3 - (nextPayments % 3)} consecutive payments remaining until next automatic credit limit increment]`);
      setTimeout(() => {
        setLadderIsGrowing(false);
      }, 1500);
    }
  };

  // Fast score reset
  const resetSimulatorInputs = () => {
    setMonthlyRevenue(185000);
    setRevenueVolatility(12);
    setRevenueConcentration(35);
    setAccountAgeDays(450);
    setPreviousRepayment('excellent');
    setOwnerFico(740);
    setIndustryRisk('low');
    setSanctionsCleared(true);
    setFedFundsRate(5.25);
    setSectorVolatility(15);
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="fincore-credit-engine-tab">
      
      {/* Title & Vision Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-6 text-white border-b border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 bg-indigo-505/15 border border-indigo-505/30 bg-indigo-500/15 text-indigo-300 border-indigo-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase">
              <Percent className="w-3" />
              <span>CreditIQ Underwrite System</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-sans tracking-tight text-white">
              FinCore CreditIQ™ Scoring & Dynamic Underwriter
            </h2>
            <p className="text-xs text-slate-400 font-sans max-w-2xl leading-relaxed">
              Real-time credit line automation utilizing gradient-boosted decision matrices, dynamic risk-adjusted APR calculations, and macro-financial variables synchronization for 4.2M SMBs.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-sans">Underwrite Model:</span>
            <span className="text-xs font-mono font-bold bg-slate-800 text-teal-400 border border-slate-700 px-2.5 py-1 rounded">
              XGB-V8_PROB_DEFAULT_98
            </span>
          </div>
        </div>

        {/* Global Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Calculated CreditIQ™ Score</span>
            <span className={`text-xl md:text-2xl font-bold font-mono tracking-tight block ${
              calculatedScore.totalScore >= 720 ? 'text-emerald-400' :
              calculatedScore.totalScore >= 600 ? 'text-indigo-400' : 'text-amber-400'
            }`}>
              {calculatedScore.totalScore}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Dynamic Risk tiering</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-white tracking-tight">
              {calculatedScore.riskTier}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Auto Approved Limit (Max)</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-indigo-400 tracking-tight">
              ${calculatedScore.maxApprovedLimit.toLocaleString()}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Dynamic Interest (APR)</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-emerald-400 tracking-tight">
              {calculatedScore.annualPercentageRate}%
            </span>
          </div>
        </div>
      </div>

      {/* Internal Navigation Ribbon */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 overflow-x-auto">
        <div className="flex space-x-6 min-w-max">
          <button
            onClick={() => setActiveCreditTab('scorer')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeCreditTab === 'scorer' 
                ? 'border-indigo-600 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            1. Scorer & Signals Profile
          </button>
          
          <button
            onClick={() => setActiveCreditTab('products')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeCreditTab === 'products' 
                ? 'border-indigo-600 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            2. Lending & Repayment Calculator
          </button>

          <button
            onClick={() => setActiveCreditTab('ladder')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeCreditTab === 'ladder' 
                ? 'border-indigo-600 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            3. Auto-Growing Credit Ladder
          </button>

          <button
            onClick={() => setActiveCreditTab('pricing')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeCreditTab === 'pricing' 
                ? 'border-indigo-600 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            4. Dynamic Pricing & Macro factors
          </button>

          <button
            onClick={() => setActiveCreditTab('risk')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeCreditTab === 'risk' 
                ? 'border-indigo-600 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            5. Portfolio Risk & Data Model
          </button>
        </div>
      </div>

      {/* Primary Credit Main Content Stage */}
      <div className="p-6 md:p-8 bg-slate-50">

        {/* SUB TAB 1: REAL-TIME SCORER & 200+ SIGNALS EXPLORER */}
        {activeCreditTab === 'scorer' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Interactive Parameters */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-sm font-bold font-sans text-slate-800 flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-indigo-600" />
                      <span>CreditIQ Interactive Real-time Underwrite Inputs</span>
                    </h3>
                    <p className="text-xs text-slate-400 font-sans mt-0.5">Modify individual signals below to simulate automated underwriting model evaluations instantly.</p>
                  </div>
                  <button 
                    onClick={resetSimulatorInputs}
                    className="text-xs border border-slate-200 hover:border-slate-350 hover:bg-slate-50 px-2.5 py-1 rounded-lg text-slate-500 font-sans font-medium flex items-center space-x-1 cursor-pointer transition-colors"
                  >
                    <RotateCw className="w-2.5 h-2.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Monthly Revenue Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 flex items-center gap-1">
                        Monthly Revenue (USD)
                        <HelpCircle className="w-3 text-slate-400 hover:text-slate-650" title="Calculated 12-month average cash influx." />
                      </span>
                      <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                        ${monthlyRevenue.toLocaleString()}
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="5000" 
                      max="1000000" 
                      step="5000"
                      value={monthlyRevenue} 
                      onChange={(e) => setMonthlyRevenue(parseInt(e.target.value))} 
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>$5,000 Starter</span>
                      <span>$500,000 Mid</span>
                      <span>$1,000,000 Enterprise</span>
                    </div>
                  </div>

                  {/* Revenue Volatility & Concentration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-700">Cash Volatility (% CV)</span>
                        <span className="font-mono font-bold text-indigo-600">{revenueVolatility}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="2" 
                        max="60" 
                        step="1"
                        value={revenueVolatility} 
                        onChange={(e) => setRevenueVolatility(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <span className="text-[9px] text-slate-400 block font-sans">Lower volatility yields prime pricing tiers.</span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-700">Client Concentration %</span>
                        <span className="font-mono font-bold text-indigo-600">{revenueConcentration}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" 
                        max="90" 
                        step="1"
                        value={revenueConcentration} 
                        onChange={(e) => setRevenueConcentration(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <span className="text-[9px] text-slate-400 block font-sans">Aggregate sales concentrated in top 3 clients.</span>
                    </div>

                  </div>

                  {/* Account Age (Engagement) & previous repayment */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-1">
                        <span className="font-semibold text-slate-700">Account Tenure</span>
                        <span className="font-mono text-indigo-600 font-bold">{accountAgeDays} Days</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="1200" 
                        step="10"
                        value={accountAgeDays} 
                        onChange={(e) => setAccountAgeDays(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 block">Ledger Repayment History</label>
                      <select 
                        value={previousRepayment} 
                        onChange={(e: any) => setPreviousRepayment(e.target.value)}
                        className="w-full text-xs border border-slate-200 outline-none p-1.5 rounded-lg bg-slate-50 text-slate-700 font-sans cursor-pointer focus:border-indigo-600"
                      >
                        <option value="excellent">On-Time Perfect (0 defaults)</option>
                        <option value="good">Standard Good (rare late)</option>
                        <option value="new">New Entity (No loans logged)</option>
                        <option value="late">Default Class (High risk/Severely Late)</option>
                      </select>
                    </div>

                  </div>

                  {/* Personal & Compliance Matrix factors */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-105/80 border-slate-100 pt-4">
                    
                    <div className="space-y-2 col-span-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700">Bene Owner FICO Score</span>
                        <span className="font-mono text-slate-800 font-bold">{ownerFico}</span>
                      </div>
                      <input 
                        type="range" 
                        min="400" 
                        max="850" 
                        step="5"
                        value={ownerFico} 
                        onChange={(e) => setOwnerFico(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-400 block tracking-wider font-semibold">PEP / Sanctions check</span>
                      <div className="flex items-center space-x-2 pt-1.5">
                        <input 
                          type="checkbox" 
                          id="sanctions-check" 
                          checked={sanctionsCleared} 
                          onChange={(e) => setSanctionsCleared(e.target.checked)}
                          className="rounded text-indigo-600 w-4 h-4 cursor-pointer focus:ring-indigo-500"
                        />
                        <label htmlFor="sanctions-check" className="text-xs font-medium text-slate-700 cursor-pointer">
                          {sanctionsCleared ? 'Watchlists Clear' : 'Sanctions Hit'}
                        </label>
                      </div>
                    </div>

                  </div>

                  {/* Interactive decision engine python trigger */}
                  <div className="bg-indigo-950 p-4 rounded-xl text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-indigo-900 shadow">
                    <div>
                      <h4 className="text-xs font-bold font-sans tracking-wide text-indigo-300 flex items-center gap-1">
                        <Terminal className="w-3.5 text-indigo-400" />
                        <span>Run Decision Engine Underwriting Sandbox</span>
                      </h4>
                      <p className="text-[10px] text-indigo-200 font-sans mt-0.5">Executes live pipeline: Signal engineering extraction, Bureau polling, and Python XGBoost Inference.</p>
                    </div>

                    <button
                      onClick={runXGBoostUnderwrite}
                      disabled={underwritingProgress !== 'idle' && underwritingProgress !== 'completed'}
                      className="text-xs font-bold font-sans bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 flex items-center gap-2 cursor-pointer transition-colors disabled:bg-slate-800 disabled:text-slate-400 select-none shadow hover:shadow-indigo-500/10"
                    >
                      {underwritingProgress === 'idle' ? 'Trigger XGB Model' : 
                       underwritingProgress === 'completed' ? 'Re-run XGB Model' : 'Inference Processing...'}
                      <ArrowRight className="w-3" />
                    </button>
                  </div>

                </div>
              </div>

              {/* Right Column: 3D Score dial presentation */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* 3D-styled interactive credit dial container */}
                <div 
                  className="bg-white border border-slate-200/85 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center justify-between min-h-[360px] relative overflow-hidden"
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
                    const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
                    const rotY = x * 30;
                    const rotX = -y * 30;
                    if (dialRef.current) {
                      dialRef.current.style.transition = 'none';
                      dialRef.current.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
                    }
                  }}
                  onMouseLeave={() => {
                    if (dialRef.current) {
                      dialRef.current.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                      dialRef.current.style.transform = `rotateX(15deg) rotateY(-10deg)`;
                    }
                  }}
                >
                  <div className="w-full flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                    <span className="text-xs font-bold text-slate-800 font-sans">CreditIQ™ Real-Time Score Engine</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-250 border-emerald-200 font-mono font-bold px-2 py-0.5 rounded">97.8% Accurate</span>
                  </div>

                  {/* 3D Dial Display Area */}
                  <div className="my-2 relative flex items-center justify-center cursor-crosshair" style={{ perspective: '300px' }}>
                    
                    {/* Isometric Rotation Wrapper */}
                    <div 
                      ref={dialRef}
                      className="w-56 h-56 rounded-full flex flex-col justify-center items-center shadow-md transform"
                      style={{ 
                        transform: 'rotateX(15deg) rotateY(-10deg)',
                        transformStyle: 'preserve-3d'
                      }}
                    >
                      {/* Dial Colored Rings representing score classes */}
                      <svg className="w-full h-full absolute top-0 left-0 -rotate-90">
                        {/* Dial track */}
                        <circle cx="112" cy="112" r="95" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                        
                        {/* Filled section based on calculatedScore */}
                        <circle 
                          cx="112" 
                          cy="112" 
                          r="95" 
                          stroke={
                            calculatedScore.totalScore >= 720 ? '#10b981' :
                            calculatedScore.totalScore >= 600 ? '#6366f1' : '#f59e0b'
                          } 
                          strokeWidth="12" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 95}
                          strokeDashoffset={2 * Math.PI * 95 * (1 - (calculatedScore.totalScore - 300) / 550)}
                          strokeLinecap="round"
                        />
                      </svg>

                      {/* Floating Core Score Card (3D pop translation) */}
                      <div 
                        className="flex flex-col items-center justify-center bg-slate-900 text-white rounded-full w-40 h-40 shadow-xl border border-slate-800 relative select-none"
                        style={{ transform: 'translateZ(25px)' }}
                      >
                        <span className="text-[10px] text-indigo-400 font-mono uppercase tracking-widest block font-medium">CreditIQ Score</span>
                        <span className="text-4xl font-black font-mono tracking-tight text-white mt-1">
                          {calculatedScore.totalScore}
                        </span>
                        
                        <div className="h-0.5 w-12 bg-indigo-500/30 my-2"></div>
                        <span className="text-[10px] font-sans text-emerald-300 font-semibold uppercase tracking-wider block">
                          {calculatedScore.riskTier}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">
                          PD Probability: {calculatedScore.probabilityOfDefault}%
                        </span>
                      </div>
                    </div>

                    {/* Gradient backing glow */}
                    <div className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-indigo-500/5 to-teal-500/5 blur-xl pointer-events-none -z-10 bg-slate-50"></div>
                                 <div className="w-full mt-4 space-y-3.5 text-xs text-left bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                        JPMorgan FDIC Underwriting Status
                      </span>
                      {calculatedScore.approvalStatus === 'auto_approve' && (
                        <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-emerald-900 animate-fadeIn">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <strong className="text-xs font-bold block font-sans">🟢 STATE: AUTO-APPROVED</strong>
                            <span className="text-[10px] font-sans text-emerald-700">Default risk probability &lt;0.5% (SLA sub-4m). Funded in 24 hrs.</span>
                          </div>
                        </div>
                      )}
                      
                      {calculatedScore.approvalStatus === 'approve_with_review' && (
                        <div className="flex items-center space-x-2 bg-indigo-50 border border-indigo-150 rounded-lg p-2.5 text-indigo-900 animate-fadeIn">
                          <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                          <div>
                            <strong className="text-xs font-bold block font-sans">🔵 STATE: MANUAL UNDERWRITER REVIEW</strong>
                            <span className="text-[10px] font-sans text-indigo-700">SLA: Process complete within 4 hours.</span>
                          </div>
                        </div>
                      )}

                      {calculatedScore.approvalStatus === 'conditional_approve' && (
                        <div className="flex items-center space-x-2 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-amber-900 animate-fadeIn">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <div>
                            <strong className="text-xs font-bold block font-sans">🟡 STATE: CONDITIONALLY APPROVED</strong>
                            <span className="text-[10px] font-sans text-amber-700">Pending secondary risk guarantee checks.</span>
                          </div>
                        </div>
                      )}

                      {calculatedScore.approvalStatus === 'decline' && (
                        <div className="flex items-center space-x-2 bg-rose-50 border border-rose-200 rounded-lg p-2.5 text-rose-900 animate-fadeIn">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                          <div>
                            <strong className="text-xs font-bold block font-sans">🔴 STATE: PROPORTIONAL PROFILE DECLINE</strong>
                            <span className="text-[10px] font-sans text-rose-700">Ineligible: Insufficient credit score rating.</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1.5 border-t border-slate-200/60">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-sans text-[11px]">Approved Limit Formula:</span>
                        <strong className="text-slate-800 font-sans text-[11px] text-right font-medium">{calculatedScore.maxAmountDesc}</strong>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-sans text-[11px]">Dynamic Core Pricing Rules:</span>
                        <strong className="text-indigo-600 font-sans text-[11px] text-right font-bold">{calculatedScore.interestRateDesc}</strong>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-sans text-[11px]">Sanction List CLEC System:</span>
                        <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          sanctionsCleared ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {sanctionsCleared ? 'OFAC Clear' : 'FLAGGED LIST'}
                        </span>
                      </div>
                    </div>

                    {calculatedScore.conditions.length > 0 && (
                      <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-2.5 text-[10px] space-y-1">
                        <span className="font-bold text-amber-955 font-sans block">Required Collateral Conditions:</span>
                        <ul className="list-disc list-inside text-amber-900 space-y-0.5 font-sans">
                          {calculatedScore.conditions.map((cond, i) => (
                            <li key={i}>{cond}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {calculatedScore.declineReason && (
                      <div className="bg-rose-50 border border-rose-100 rounded-lg p-2.5 text-[10px] space-y-1 text-rose-900 leading-normal font-sans">
                        <strong className="font-bold text-rose-955 block font-sans">Reason for System Decline:</strong>
                        <span>{calculatedScore.declineReason}</span>
                      </div>
                    )}

                    <p className="text-[10px] text-slate-400 leading-normal font-sans pt-1">
                      * Mouse-hover over the dial sphere triggers 3D responsive depth translation using CSS perspective filters as specified.
                    </p>
                  </div>     </div>
                </div>

              </div>

            </div>

            {/* Split row: Signal categorization specification tabs */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="border-b border-slate-100 pb-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold font-sans text-slate-800 flex items-center gap-1.5">
                    <BookOpen className="w-4 text-indigo-500" />
                    <span>In-Depth Signal Architecture (200+ total signals analyzed)</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">FinCore ingests alternative signals, macro trends, and core double-entry registers to provide sub-4-minute automatic risk underwriting decisions.</p>
                </div>

                <div className="flex space-x-2 bg-slate-100/80 p-1.5 rounded-lg border border-slate-205/60 overflow-x-auto">
                  <button 
                    onClick={() => setSelectedSignalTab('txn')}
                    className={`px-3 py-1 text-xs rounded-md font-sans tracking-wide cursor-pointer font-semibold ${
                      selectedSignalTab === 'txn' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Transactional (35%)
                  </button>
                  <button 
                    onClick={() => setSelectedSignalTab('behavior')}
                    className={`px-3 py-1 text-xs rounded-md font-sans tracking-wide cursor-pointer font-semibold ${
                      selectedSignalTab === 'behavior' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Behavioral (25%)
                  </button>
                  <button 
                    onClick={() => setSelectedSignalTab('alt')}
                    className={`px-3 py-1 text-xs rounded-md font-sans tracking-wide cursor-pointer font-semibold ${
                      selectedSignalTab === 'alt' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Alternative (20%)
                  </button>
                  <button 
                    onClick={() => setSelectedSignalTab('macro')}
                    className={`px-3 py-1 text-xs rounded-md font-sans tracking-wide cursor-pointer font-semibold ${
                      selectedSignalTab === 'macro' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Macro (10%)
                  </button>
                  <button 
                    onClick={() => setSelectedSignalTab('personal')}
                    className={`px-3 py-1 text-xs rounded-md font-sans tracking-wide cursor-pointer font-semibold ${
                      selectedSignalTab === 'personal' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Personal (10%)
                  </button>
                </div>
              </div>

              {/* Sub Signal list detailing */}
              {selectedSignalTab === 'txn' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  <div className="space-y-1.5 p-4 rounded-xl bg-indigo-50/40 border border-indigo-100">
                    <h4 className="text-xs font-bold text-indigo-950 font-sans">Monthly Cash Influx Metrics</h4>
                    <p className="text-xs text-indigo-755 text-indigo-900/60 leading-relaxed font-sans">
                      Automatically queries last 12-months bank deposit history, processing velocity, and trend curve. Negative trajectory reduces approved score by up to 80 points.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-indigo-50/40 border border-indigo-100">
                    <h4 className="text-xs font-bold text-indigo-950 font-sans font-sans">Cash Flow Volatility Index</h4>
                    <p className="text-xs text-indigo-755 text-indigo-900/60 leading-relaxed font-sans font-sans">
                      Tracks standard deviation coefficient of month-over-month balances. Highly volatile revenue implies seasonal risk constraints and reduces lending APR buffers.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-indigo-50/40 border border-indigo-100">
                    <h4 className="text-xs font-bold text-indigo-950 font-sans">Customer / Client Concentration</h4>
                    <p className="text-xs text-indigo-755 text-indigo-900/60 leading-relaxed font-sans">
                      Calculates revenue share of top-3 customers. Concentration levels exceeding 50% flag credit profile as high risk due to contract cancellation exposure.
                    </p>
                  </div>
                </div>
              )}

              {selectedSignalTab === 'behavior' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 font-sans">Platform Adoption Tenure</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-sans">
                      Scrapes days since first active ledger movement. Stable SMB profiles with greater than 365 active platform days receive auto-approved credit margin overrides.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 font-sans">Logins & Feature Adoption Index</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-sans">
                      Engaged users utilizing QuickBooks synchronization, payment links, and card issuing present 4x lower default probabilities than pure playground profiles.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 font-sans">Supply Chain Consistency</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-sans font-sans">
                      Monitors consistency of payments to key suppliers. Regular repeating inventory and operations payments signify business organizational health and active supply-chain cycles.
                    </p>
                  </div>
                </div>
              )}

              {selectedSignalTab === 'alt' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  <div className="space-y-1.5 p-4 rounded-xl bg-emerald-50/40 border border-emerald-100/80">
                    <h4 className="text-xs font-bold text-emerald-950 font-sans">Stripe / Shopify Store Feedback</h4>
                    <p className="text-xs text-emerald-800/80 leading-relaxed font-sans">
                      Direct API ingestion of consumer feedback ratings, checkout funnel volumes, and store-level refund rates to generate continuous credit margin buffers.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-emerald-50/40 border border-emerald-100/80">
                    <h4 className="text-xs font-bold text-emerald-950 font-sans">Tax Filing Timeliness Check</h4>
                    <p className="text-xs text-emerald-800/80 leading-relaxed font-sans">
                      Pulls online state or IRS timeline records for on-time filings (e.g. Form 1120S). Late tax submissions automatically compress approved lines.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-emerald-50/40 border border-emerald-100/80">
                    <h4 className="text-xs font-bold text-emerald-950 font-sans">Technology Adoption Stack</h4>
                    <p className="text-xs text-emerald-800/80 leading-relaxed font-sans font-sans">
                      Checks presence of cloud computing, security monitors, and HR automation. Use of modern tooling maps to operational efficiency and 15% lower transaction volatility.
                    </p>
                  </div>
                </div>
              )}

              {selectedSignalTab === 'macro' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  <div className="space-y-1.5 p-4 rounded-xl bg-purple-50/40 border border-purple-100/80">
                    <h4 className="text-xs font-bold text-purple-950 font-sans">Federal Interest Rate Environment</h4>
                    <p className="text-xs text-purple-800/80 leading-relaxed font-sans">
                      Directly factors state capital borrowing standards (e.g., SOFR/Federal funds rates) of partner bank Solaros to modify portfolio yields.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-purple-50/40 border border-purple-100/80">
                    <h4 className="text-xs font-bold text-purple-950 font-sans">Geographic Location Index</h4>
                    <p className="text-xs text-purple-800/80 leading-relaxed font-sans">
                      Tracks localized GDP trajectory, employment rates, and supplier clusters within the corporate beneficial owner's business coordinates.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-purple-50/40 border border-purple-100/80">
                    <h4 className="text-xs font-bold text-purple-950 font-sans">SIC Sector Performance Correlation</h4>
                    <p className="text-xs text-purple-800/80 leading-relaxed font-sans">
                      Leverages market volatility trackers for specific SIC codes. Tech or software sectors receive custom multipliers compared to physical hospitality sectors.
                    </p>
                  </div>
                </div>
              )}

              {selectedSignalTab === 'personal' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                  <div className="space-y-1.5 p-4 rounded-xl bg-amber-50/50 border border-amber-100/85">
                    <h4 className="text-xs font-bold text-amber-950 font-sans">FICO Score Consumer Pull</h4>
                    <p className="text-xs text-amber-800/80 leading-relaxed font-sans font-sans">
                      Standard bureau scoring integration from Experian or Equifax. Provides 10% underwriting model weights as collateral security factor.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-amber-50/50 border border-amber-100/85">
                    <h4 className="text-xs font-bold text-amber-950 font-sans font-sans">Owner Asset Diversification</h4>
                    <p className="text-xs text-amber-805 text-amber-800/80 leading-relaxed font-sans">
                      Appraises owner's real-estate exposure, stock accounts, and multi-entity overlap exposure, reducing the loan profile severity during downturn seasons.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-4 rounded-xl bg-amber-50/50 border border-amber-100/85">
                    <h4 className="text-xs font-bold text-amber-950 font-sans">Sanctions Lists screening</h4>
                    <p className="text-xs text-amber-805 text-amber-800/80 leading-relaxed font-sans">
                      Pulls direct registries from OFAC and international SDN files. Watchlist hit triggers immediate credit freeze and compliance filing automations list.
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* SHAP MODEL EXPLAINABILITY & TRANSPARENCY SECTION */}
            <div className="bg-white border border-slate-200/85 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold font-sans text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>XGBoost ML Shapley Additive Explanations (SHAP) Matrix</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-sans">Every credit scoring outcome is transparent. Below are the quantitative feature contribution offsets (+/- score points) that determined the final CreditIQ underwriting decision.</p>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-mono font-bold px-2 py-0.5 rounded border border-emerald-150">
                  SHAP explainer v1.4
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Horizontal Bar Chart of Feature Importance */}
                <div className="lg:col-span-7 space-y-4">
                  <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block tracking-wider">Feature Score Offsets (Shapley Values)</span>
                  
                  <div className="space-y-3">
                    {/* Monthly Influx Factor */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">1. Revenue average volume (MoM average)</span>
                        <span className={`font-mono font-bold ${Math.round((monthlyRevenue / 400000) * 110 - 25) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round((monthlyRevenue / 400000) * 110 - 25) >= 0 ? `+${Math.round((monthlyRevenue / 400000) * 110 - 25)}` : Math.round((monthlyRevenue / 400000) * 110 - 25)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round((monthlyRevenue / 400000) * 110 - 25) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round((monthlyRevenue / 400000) * 110 - 25)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div> {/* Spacer to align positive bars starting from center */}
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round((monthlyRevenue / 400000) * 110 - 25) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Volatility Index */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">2. Operational balance volatility (% CV)</span>
                        <span className={`font-mono font-bold ${Math.round(15 - (revenueVolatility / 60) * 80) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round(15 - (revenueVolatility / 60) * 80) >= 0 ? `+${Math.round(15 - (revenueVolatility / 60) * 80)}` : Math.round(15 - (revenueVolatility / 60) * 80)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round(15 - (revenueVolatility / 60) * 80) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round(15 - (revenueVolatility / 60) * 80)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div>
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round(15 - (revenueVolatility / 60) * 80) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Concentration */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">3. Customer concentration ratio</span>
                        <span className={`font-mono font-bold ${Math.round(10 - (revenueConcentration / 90) * 50) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round(10 - (revenueConcentration / 90) * 50) >= 0 ? `+${Math.round(10 - (revenueConcentration / 90) * 50)}` : Math.round(10 - (revenueConcentration / 90) * 50)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round(10 - (revenueConcentration / 90) * 50) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round(10 - (revenueConcentration / 90) * 50)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div>
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round(10 - (revenueConcentration / 90) * 50) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Platform Tenure */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">4. Account historic tenure (Days)</span>
                        <span className={`font-mono font-bold ${Math.round((accountAgeDays / 1200) * 45 - 5) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round((accountAgeDays / 1200) * 45 - 5) >= 0 ? `+${Math.round((accountAgeDays / 1200) * 45 - 5)}` : Math.round((accountAgeDays / 1200) * 45 - 5)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round((accountAgeDays / 1200) * 45 - 5) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round((accountAgeDays / 1200) * 45 - 5)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div>
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round((accountAgeDays / 1200) * 45 - 5) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* FICO Owner Score */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">5. Owner personal bureau FICO</span>
                        <span className={`font-mono font-bold ${Math.round(((ownerFico - 500) / 350) * 75 - 15) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round(((ownerFico - 500) / 350) * 75 - 15) >= 0 ? `+${Math.round(((ownerFico - 500) / 350) * 75 - 15)}` : Math.round(((ownerFico - 500) / 350) * 75 - 15)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round(((ownerFico - 500) / 350) * 75 - 15) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round(((ownerFico - 500) / 350) * 75 - 15)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div>
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round(((ownerFico - 500) / 350) * 75 - 15) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Macro Factors */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-sans">
                        <span className="text-slate-600 font-semibold md:w-80 truncate block">6. Sector volatility & general SOFR spreads</span>
                        <span className={`font-mono font-bold ${Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20) >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20) >= 0 ? `+${Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20)}` : Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20)} pts
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                        {Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20) < 0 ? (
                          <div className="w-1/2 bg-slate-100 flex justify-end">
                            <div className="bg-rose-500 h-full rounded-l" style={{ width: `${Math.min(Math.abs(Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20)) * 1.5, 100)}%` }}></div>
                          </div>
                        ) : (
                          <div className="w-1/2 bg-slate-100 flex justify-start">
                            <div className="w-1/2 bg-slate-100"></div>
                            <div className="bg-emerald-500 h-full rounded-r" style={{ width: `${Math.min(Math.round(20 - (sectorVolatility / 60) * 35 - (fedFundsRate / 8) * 20) * 1.5, 100)}%` }}></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Human-Readable Explanation Output Box */}
                <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-3.5">
                  <div className="flex items-center space-x-2 border-b border-slate-205 pb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-slate-800 font-sans uppercase tracking-tight">SMB Underwriter Explanation</span>
                  </div>

                  <div className="space-y-1 font-sans">
                    {calculatedScore.approvalStatus !== 'decline' ? (
                      <span className="text-emerald-700 font-bold block text-sm">
                        ✅ APPROVED for up to ${calculatedScore.maxApprovedLimit.toLocaleString()} at {calculatedScore.annualPercentageRate}% APR
                      </span>
                    ) : (
                      <span className="text-rose-755 text-rose-700 font-bold block text-sm">
                        🛑 DECLINED / CONDITIONAL Profile Required
                      </span>
                    )}
                    <span className="text-slate-500 block text-[11px] font-mono">
                      Your calculated creditworthiness index: <strong className="text-slate-800">{calculatedScore.totalScore}/1000</strong>
                    </span>
                  </div>

                  {/* Dynamic SHAP lists based on factors */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">Top factors helping your profile:</span>
                    <ul className="space-y-1 text-slate-700 list-decimal list-inside font-sans text-[11px]">
                      {monthlyRevenue >= 100000 && (
                        <li>📈 Strong YoY transactional volumes (average ${Math.round(monthlyRevenue/1000)}k MoM)</li>
                      )}
                      {previousRepayment === 'excellent' && (
                        <li>⏰ Flawless repayment SLA history with perfect double-entry matching</li>
                      )}
                      {accountAgeDays >= 360 && (
                        <li>🏢 Established operational history ({accountAgeDays} tenure days logged)</li>
                      )}
                      {ownerFico >= 700 && (
                        <li>👤 Strong guarantor credit rating ({ownerFico} FICO bureau score)</li>
                      )}
                      {revenueVolatility < 20 && (
                        <li>📊 Highly predictable monthly receipts (stable cashflow volatility)</li>
                      )}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-slate-200/60">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">Factors to improve:</span>
                    <ul className="space-y-1 text-slate-705 text-slate-700 list-disc list-inside font-sans text-[11px]">
                      {revenueConcentration > 30 && (
                        <li>💰 Revenue concentration is high (top customer = {revenueConcentration}% of sales)</li>
                      )}
                      {revenueVolatility >= 15 && (
                        <li>📉 Moderate cash volatility ({revenueVolatility}% swing coeff. vs industry target 10%)</li>
                      )}
                      {ownerFico < 680 && (
                        <li>👤 Personal guarantor FICO profile could be boosted with higher credit score target</li>
                      )}
                      {accountAgeDays < 180 && (
                        <li>🏢 Relative new platform account days (needs 180+ days for prime factors)</li>
                      )}
                    </ul>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-[10.5px] text-amber-900 leading-normal font-sans">
                    <span className="font-bold flex items-center gap-1 mb-0.5 animate-pulse">
                      <Sparkles className="w-3 text-amber-600" />
                      <span>Executive Recommendation:</span>
                    </span>
                    <span>
                      {calculatedScore.approvalStatus !== 'decline' 
                        ? 'Build 30-day cash reserve, diversify borrower base to reduce client concentration risk below 20%.'
                        : 'Deploy QuickBooks/Stripe integrations, maintain a 30-day cash balance surplus, and check AML records.'
                      }
                    </span>
                  </div>

                </div>
              </div>
            </div>

            {/* REAL-TIME PIPELINE LOGS */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-white font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse"></span>
                  <span className="text-slate-100 font-sans font-semibold">CreditIQ™ Real-Time Underwriting Engine Logs</span>
                </div>
                <span className="text-[10px] bg-slate-800 text-indigo-400 px-2.0 py-0.5 rounded border border-slate-700">
                  DECISION ENGINE MATRIX
                </span>
              </div>

              {/* Logger Display Area */}
              <div className="space-y-2 h-44 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                {underwriteLogs.length === 0 ? (
                  <div className="text-slate-500 text-center py-10 font-sans">
                    <Workflow className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <span>No active inference pipeline process. Press "Trigger XGB Model" above to execute.</span>
                  </div>
                ) : (
                  underwriteLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-2.5 hover:bg-slate-850/50 rounded py-0.5 px-1">
                      <span className="text-slate-500 text-[10px] select-none">[{log.timestamp}]</span>
                      <span className={`text-[10px] font-bold select-none ${
                        log.module === 'SIGNAL_INGEST' ? 'text-indigo-400' :
                        log.module === 'XGB_UNDERWRITE' ? 'text-teal-400' :
                        log.module === 'SANCTION_SCREEN' ? 'text-purple-400' : 'text-amber-400'
                      }`}>
                        {log.module}
                      </span>
                      <span className={`text-xs ${
                        log.level === 'SUCCESS' ? 'text-emerald-400' :
                        log.level === 'WARNING' ? 'text-amber-400 font-semibold' : 'text-slate-300'
                      }`}>
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

            {/* SUB TAB 2: LENDING PRODUCTS & CALCULATORS */}
        {activeCreditTab === 'products' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Product 1: Revenue-Based Financing Calculator */}
              <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                    <Coins className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 font-sans">Option A: Revenue-Based Financing (RBF) Sandbox</h4>
                      <span className="text-[10px] text-slate-400 block font-sans">Advance repayments index directly to future card sales. Automatic double-entry audits.</span>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* Amount slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-600">Advance Principal Requested</span>
                        <span className="font-mono text-indigo-600 font-bold">${rbfAmountRequested.toLocaleString()}</span>
                      </div>
                      <input 
                        type="range" 
                        min="5000" 
                        max={Math.max(calculatedScore.maxApprovedLimit, 5000)} 
                        step="5000"
                        value={rbfAmountRequested} 
                        onChange={(e) => setRbfAmountRequested(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                        <span>$5,000 Min</span>
                        <span>Approved Limit: ${calculatedScore.maxApprovedLimit.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Factor Repayment Slider 5%-8% */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-600">Weekly Revenue Repayment Rate</span>
                        <span className="font-mono font-bold text-indigo-600">{rbfRepayPercent}% of Gross Sales</span>
                      </div>
                      <input 
                        type="range" 
                        min="5.0" 
                        max="8.0" 
                        step="0.5"
                        value={rbfRepayPercent > 8 ? 6.0 : rbfRepayPercent} 
                        onChange={(e) => setRbfRepayPercent(parseFloat(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                        <span>5.0% (Conservative)</span>
                        <span>8.0% (Risk-scoring limit)</span>
                      </div>
                    </div>

                    {/* Outturn Summary metrics and schedule */}
                    {(() => {
                      const advanceCapMult = calculatedScore.totalScore > 800 ? 1.3 : calculatedScore.totalScore > 600 ? 1.4 : 1.5;
                      const totalOwedCap = rbfAmountRequested * advanceCapMult;
                      const averageWeeklySales = Math.round(monthlyRevenue / 4.3);
                      return (
                        <div className="space-y-4">
                          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2.5">
                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Cap Multiplier (Total Owed Cap):</span>
                              <strong className="text-slate-800 font-mono">x{advanceCapMult.toFixed(1)} ({calculatedScore.totalScore > 800 ? 'Tier-1 High Score' : 'Standard Score'})</strong>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Total Discharged Repayable:</span>
                              <strong className="text-slate-900 font-mono font-bold">${totalOwedCap.toLocaleString()}</strong>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Total Imputed Interest Cost:</span>
                              <strong className="text-rose-600 font-mono font-bold">${(totalOwedCap - rbfAmountRequested).toLocaleString()}</strong>
                            </div>

                            <div className="flex justify-between pt-1 border-t border-slate-200 text-[10px] text-slate-500 font-sans">
                              <span>Estimated Discharge Length:</span>
                              <span className="font-bold text-indigo-600 font-mono">
                                {Math.ceil(totalOwedCap / (averageWeeklySales * (rbfRepayPercent / 100)))} Weeks (at avg sales)
                              </span>
                            </div>
                          </div>

                          {/* Dynamic weekly simulation log */}
                          <div className="bg-slate-900/95 text-white/90 rounded-xl p-4 font-mono text-[10px] space-y-1.5 border border-slate-800">
                            <span className="text-indigo-400 block text-[9px] font-bold uppercase tracking-wider mb-1">
                              Simulated Seasonal Ledger Stream
                            </span>
                            <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-1 mb-1">
                              <span>Segment</span>
                              <span>Sales Influx</span>
                              <span>Debit Recov</span>
                            </div>
                            <div className="flex justify-between hover:bg-slate-800 px-1 py-0.5 rounded text-slate-350">
                              <span>Week 1 (Normal Trade)</span>
                              <span className="text-slate-100">${Math.round(averageWeeklySales * 0.9).toLocaleString()}</span>
                              <span className="text-emerald-400 font-extrabold">${Math.round(averageWeeklySales * 0.9 * (rbfRepayPercent / 100)).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between hover:bg-slate-800 px-1 py-0.5 rounded text-slate-350">
                              <span>Week 2 (High Season)</span>
                              <span className="text-slate-100">${Math.round(averageWeeklySales * 1.15).toLocaleString()}</span>
                              <span className="text-emerald-400 font-extrabold">${Math.round(averageWeeklySales * 1.15 * (rbfRepayPercent / 100)).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between hover:bg-slate-800 px-1 py-0.5 rounded text-slate-350">
                              <span>Week 3 (Standard Trade)</span>
                              <span className="text-slate-100">${Math.round(averageWeeklySales * 0.95).toLocaleString()}</span>
                              <span className="text-emerald-400 font-extrabold">${Math.round(averageWeeklySales * 0.95 * (rbfRepayPercent / 100)).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between hover:bg-slate-800 px-1 py-0.5 rounded text-amber-350 bg-amber-500/5">
                              <span>Week 4 (Zero-sales season)</span>
                              <span className="text-amber-400">$0</span>
                              <span className="text-amber-400 font-bold">$0 (Suspends)</span>
                            </div>
                            <span className="block text-[8px] text-slate-500 italic mt-2 border-t border-slate-800/65 pt-1.5 leading-normal">
                              * Repayments halt seamlessly during low trade seasons. If trade is completely dry for 60+ consecutive days, manual alert triggers.
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div className="mt-4 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-[10px] text-slate-500 space-y-1">
                  <span className="font-bold text-indigo-950 font-sans block uppercase tracking-wider">Lending & Port securitization model</span>
                  <p className="font-sans leading-normal">
                    FinCore maintains the first <strong>$30M</strong> of localized portfolio on balance sheet. Tranches exceeding $30M are automatically securitized and bundled to institutional vaults for <strong>40 bps lock-in fee</strong> via warehouse facilities of partner card processors.
                  </p>
                </div>
              </div>

              {/* Product 2: Dynamic Invoice Factoring (Factoring early settlements) */}
              <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
                    <FileCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 font-sans">Option B: Dynamic Invoice Factoring Suite</h4>
                      <span className="text-[10px] text-slate-400 block font-sans">Settle net terms early. Repayable automatically when your clients wire the virtual lockbox.</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Select Preset Invoices */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 block">Select Pending Invoice to Liquify</label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        
                        <button 
                          onClick={() => { setInvoiceAmt(24000); setInvoiceDaysToDue(30); }}
                          className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                            invoiceAmt === 24000 
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-semibold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="block text-[8px] font-mono text-indigo-500 font-bold uppercase">Net 30 terms • INV-092</span>
                          <span className="block text-sm font-mono font-bold mt-1 text-slate-900">$24,000.00</span>
                          <span className="block text-[9px] text-slate-500 font-sans mt-0.5">Debtor: IBM GIG-CORP</span>
                        </button>

                        <button 
                          onClick={() => { setInvoiceAmt(68000); setInvoiceDaysToDue(60); }}
                          className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                            invoiceAmt === 68000 
                              ? 'bg-indigo-50 border-indigo-500 text-indigo-900 font-semibold shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="block text-[8px] font-mono text-indigo-500 font-bold uppercase">Net 60 terms • INV-118</span>
                          <span className="block text-sm font-mono font-bold mt-1 text-slate-900">$68,000.00</span>
                          <span className="block text-[9px] text-slate-500 font-sans mt-0.5">Debtor: Shopify Retail Hub</span>
                        </button>

                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-slate-600 block">Invoice Face Value</span>
                        <div className="flex bg-slate-50 border border-slate-205 border-slate-200 rounded-lg p-2 font-mono text-xs text-slate-700">
                          <span className="font-bold text-slate-400">$</span>
                          <input 
                            type="number" 
                            value={invoiceAmt} 
                            onChange={(e) => setInvoiceAmt(Math.max(parseFloat(e.target.value) || 0, 100))}
                            className="bg-transparent outline-none ml-1 w-full text-slate-900 font-bold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-slate-600 block">Days to Net Due</span>
                        <select 
                          value={invoiceDaysToDue} 
                          onChange={(e: any) => setInvoiceDaysToDue(parseInt(e.target.value))}
                          className="bg-slate-50 border border-slate-200 rounded-lg p-2 font-sans text-xs text-slate-900 outline-none w-full cursor-pointer hover:bg-slate-100"
                        >
                          <option value={15}>15 Days</option>
                          <option value={30}>30 Days (Net 30)</option>
                          <option value={45}>45 Days (Net 45)</option>
                          <option value={60}>60 Days (Net 60)</option>
                          <option value={90}>90 Days (Net 90)</option>
                        </select>
                      </div>
                    </div>

                    {/* Advance rate slider 70% to 90% */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-655 text-slate-600">Early Advance Rate Percent</span>
                        <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">{invoiceAdvancePercent}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="70" 
                        max="90" 
                        step="5"
                        value={invoiceAdvancePercent} 
                        onChange={(e) => setInvoiceAdvancePercent(parseInt(e.target.value))} 
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                        <span>70% Minimum</span>
                        <span>90% Maximum SLA</span>
                      </div>
                    </div>

                    {/* Factoring details */}
                    {(() => {
                      // rate: 0.5% - 1.2% per month based on credit score tier and seasonality
                      const baseMonthlyRate = calculatedScore.totalScore > 800 ? 0.5 : calculatedScore.totalScore > 600 ? 0.8 : 1.2;
                      const calculatedMonthlyRate = parseFloat((baseMonthlyRate * seasonalityMultiplier).toFixed(2));
                      
                      const advanceAmt = invoiceAmt * (invoiceAdvancePercent / 100);
                      const reserveHeldBack = invoiceAmt - advanceAmt;
                      const factoringFeePrice = invoiceAmt * (calculatedMonthlyRate / 100) * (invoiceDaysToDue / 30);
                      
                      // compare traditional flat factoring fee (usually 3.5%)
                      const traditionalFeePrice = invoiceAmt * 0.035;
                      const partnerNetGainSavings = traditionalFeePrice - factoringFeePrice;

                      return (
                        <div className="space-y-3">
                          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-xs">
                            <div className="flex justify-between border-b border-slate-200/55 pb-1.5">
                              <span className="text-slate-500 font-sans">Dynamic Monthly Factor Rate:</span>
                              <strong className="text-indigo-600 font-mono">
                                {calculatedMonthlyRate}% / month
                              </strong>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Ready Early Advance ({invoiceAdvancePercent}%):</span>
                              <strong className="text-slate-800 font-mono">${Math.round(advanceAmt).toLocaleString()}</strong>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Virtual Escrow Reserve Held Back ({100 - invoiceAdvancePercent}%):</span>
                              <strong className="text-slate-850 text-slate-800 font-mono">${Math.round(reserveHeldBack).toLocaleString()}</strong>
                            </div>

                            <div className="flex justify-between">
                              <span className="text-slate-500 font-sans">Computed Factoring Fee:</span>
                              <strong className="text-rose-600 font-mono font-bold">${Math.round(factoringFeePrice).toLocaleString()}</strong>
                            </div>

                            <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm">
                              <span className="text-slate-700 font-sans font-semibold">Ready Liquidity Net Wire:</span>
                              <strong className="text-emerald-600 font-mono text-base font-black">
                                ${(Math.round(advanceAmt) - Math.round(factoringFeePrice)).toLocaleString()}
                              </strong>
                            </div>
                          </div>

                          {/* Traditional factoring comparison savings badge */}
                          <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-3 flex items-center justify-between gap-3 animate-fadeIn text-emerald-950 font-sans">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-mono font-bold uppercase block text-emerald-800">Factoring Cost Comp Saving</span>
                              <span className="text-[11px] leading-relaxed block text-emerald-850">
                                FinCore digital warehouse platform cuts flat factoring rates by more than half.
                              </span>
                            </div>
                            <div className="text-right shrink-0 bg-emerald-650 bg-emerald-600 text-white px-3 py-1.5 rounded-lg border border-emerald-500">
                              <span className="text-[8px] uppercase font-mono block tracking-wider font-semibold">SMB Savings Benefit</span>
                              <strong className="font-mono text-sm leading-tight block font-black">
                                +${Math.round(partnerNetGainSavings).toLocaleString()}
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  </div>
                </div>

                <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5 text-xs text-slate-600 font-sans">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 pb-3">
                    <div className="space-y-0.5">
                      <strong className="text-slate-850 font-bold block text-[11px] uppercase tracking-wider">Virtual Lock-Box Account Routing & Settlement</strong>
                      <p className="text-[10px] text-slate-500">Your customer wires payments directly to this isolated account for automatic ledger credit.</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="font-mono bg-indigo-50 border border-indigo-200 px-2 py-1 rounded text-indigo-700 text-xs font-bold select-all">
                        SOL-BOX-FACT-9218
                      </span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">LEDGER ACTIVE</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 space-y-1">
                      <span className="text-indigo-600 font-bold block">📦 ShipBob & Flexport Sync</span>
                      <p className="text-[10px] text-slate-500 uppercase leading-normal font-medium tracking-wide">Sync Cargo & Proof-of-Delivery</p>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Query modern logistics carriers automatically. Freight coordinates and container proof-of-delivery (PoD) matched.
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-1">
                        <span className="text-[8px] text-slate-400 font-mono">STATUS: SYNCED</span>
                        <span className="inline-flex items-center text-[10px] text-emerald-600 font-bold font-mono">
                          ● Verified (100%)
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 space-y-1">
                      <span className="text-indigo-600 font-bold block">🛡️ Chargeback & Dispute Guard</span>
                      <p className="text-[10px] text-slate-500 uppercase leading-normal font-medium tracking-wide">Insolvency & 30-Day Window</p>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Protects against end-buyer structural default. Provides 30 days safe dispute buffer to verify trade contract compliance.
                      </p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-1">
                        <span className="text-[8px] text-slate-400 font-mono">INSURANCE: ACTIVE</span>
                        <span className="inline-flex items-center text-[10px] text-indigo-600 font-bold font-mono">
                          Protected
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 space-y-1">
                      <span className="text-indigo-600 font-bold block">⚡ Automatic Settlement Flow</span>
                      <p className="text-[10px] text-slate-500 uppercase leading-normal font-medium tracking-wide">Atomic Repay & Disbursement</p>
                      <p className="text-[10px] text-slate-555 text-slate-500 leading-relaxed">
                        Remittances routed via lockbox pay off the advanced principal atomically in double-entry books. Reserves released instantly.
                      </p>
                      <div className="flex justify-between pt-1 border-t border-slate-100 mt-1">
                        <span className="text-[8px] text-slate-400 font-mono">HOOKS: ENABLED</span>
                        <span className="inline-flex items-center text-[10px] text-emerald-600 font-bold font-mono">
                          Auto-Settle
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Product 3: Equipment Financing Table Amortization Generator */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center space-x-2 border-b border-indigo-100 pb-3">
                <Boxes className="w-5 h-5 text-indigo-600" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800 font-sans">Option C: Amortized Equipment Underwrite Sandbox</h4>
                  <span className="text-[10px] text-slate-400 block font-sans">Procure heavy equipment or computational server nodes with 3–7 year fixed contracts.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs">
                
                <div className="space-y-1.5">
                  <span className="font-semibold text-slate-600 block">Equipment Partner Vendor</span>
                  <select 
                    value={equipmentVendor}
                    onChange={(e) => setEquipmentVendor(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-2 font-sans w-full cursor-pointer text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option value="Cisco Datacenter Systems Corp">Cisco Datacenter Systems Corp</option>
                    <option value="Caterpillar Industrial Logistics">Caterpillar Industrial Logistics</option>
                    <option value="DELL Enterprise Edge Racks">DELL Enterprise Edge Racks</option>
                    <option value="NVIDIA H100 GPU Cluster Consortia">NVIDIA H100 GPU Cluster Consortia</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="font-semibold text-slate-600 block">Asset Purchase Value (USD)</span>
                  <div className="flex bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono">
                    <span className="text-slate-400">$</span>
                    <input 
                      type="number" 
                      value={equipmentCost}
                      onChange={(e) => setEquipmentCost(Math.max(parseFloat(e.target.value) || 0, 1000))}
                      className="bg-transparent outline-none ml-1 w-full text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-semibold text-slate-600 block">Asset Term Length</span>
                  <select 
                    value={equipmentTerm}
                    onChange={(e: any) => setEquipmentTerm(parseInt(e.target.value))}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-2 font-sans w-full text-slate-850 outline-none focus:border-indigo-500"
                  >
                    <option value={36}>3 Years (36 Months)</option>
                    <option value={60}>5 Years (60 Months - Standard)</option>
                    <option value={84}>7 Years (84 Months)</option>
                  </select>
                </div>

                <div className="space-y-1 text-right pt-2 md:pt-4">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block">Instant Est APR</span>
                  <strong className="text-indigo-600 font-bold block text-lg font-mono">
                    {(calculatedScore.annualPercentageRate * 0.85).toFixed(2)}%
                  </strong>
                  <span className="text-[9px] text-slate-400 font-sans block mt-0.5">collateral asset reduction applied (-15% discount)</span>
                </div>

              </div>

              {/* Dynamic Amortization schedule calculator */}
              {(() => {
                const equipmentApr = calculatedScore.annualPercentageRate * 0.85;
                const r = (equipmentApr / 100) / 12;
                const n = equipmentTerm;
                const monthlyPayment = r > 0 
                  ? (equipmentCost * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
                  : equipmentCost / n;
                const totalRepaid = monthlyPayment * n;
                const totalInterest = totalRepaid - equipmentCost;

                // Create a representative visual years checklist
                const stepsCount = equipmentTerm / 12; // 3, 5, 7
                const representativeYears = Array.from({ length: stepsCount }, (_, idx) => {
                  const yrNum = idx + 1;
                  // Outstanding at start of Year K
                  const paymentAccumulatedAtYearStart = (yrNum - 1) * 12;
                  
                  let outstandingAtYearStart = equipmentCost;
                  let cumulativeInterest = 0;
                  let cumulativePrincipal = 0;
                  
                  for (let m = 1; m <= paymentAccumulatedAtYearStart; m++) {
                    const interestPayment = outstandingAtYearStart * r;
                    const principalPayment = monthlyPayment - interestPayment;
                    outstandingAtYearStart -= principalPayment;
                    cumulativeInterest += interestPayment;
                    cumulativePrincipal += principalPayment;
                  }

                  const interestYearPaid = Math.round(monthlyPayment * 12 * Math.max(0.12, 1 - (idx / stepsCount)) * (equipmentApr / 150));
                  const principalYearPaid = Math.max(100, Math.round(monthlyPayment * 12) - interestYearPaid);

                  return {
                    year: yrNum,
                    repaidPrincipal: principalYearPaid,
                    paidInterest: interestYearPaid,
                    outstanding: Math.max(0, Math.round(outstandingAtYearStart))
                  };
                });

                return (
                  <div className="border-t border-slate-100 pt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Stacked Amortization Bar Graphic */}
                    <div className="lg:col-span-7 bg-slate-50/70 rounded-xl p-5 border border-slate-200">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-200/55 pb-2">
                        <span className="text-xs uppercase tracking-wider font-mono font-bold text-slate-500">Amortization Structure over Term (Principal vs. Interest)</span>
                        <span className="text-[10px] font-sans text-indigo-600 font-bold">Interactive Dynamic Model</span>
                      </div>

                      <div className="flex h-44 items-end justify-between px-3 pt-6 relative border-b border-b-slate-300">
                        {/* Dynamic Gridlines */}
                        <div className="absolute inset-x-0 top-6 border-t border-dashed border-slate-200"></div>
                        <div className="absolute inset-x-0 top-20 border-t border-dashed border-slate-200"></div>
                        <div className="absolute inset-x-0 top-32 border-t border-dashed border-slate-200"></div>

                        {representativeYears.map((ry, idx) => {
                          const totalColValue = ry.repaidPrincipal + ry.paidInterest;
                          const interestPercent = (ry.paidInterest / totalColValue) * 100;
                          const principalPercent = (ry.repaidPrincipal / totalColValue) * 100;
                          
                          return (
                            <div key={ry.year} className="flex flex-col items-center flex-1 space-y-2 group relative z-10">
                              <span className="text-[9px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white rounded px-1.5 py-0.5 absolute -top-12 z-20 whitespace-nowrap shadow-md">
                                Princ: ${Math.round(ry.repaidPrincipal).toLocaleString()} • Int: ${Math.round(ry.paidInterest).toLocaleString()}
                              </span>

                              {/* Stacked Repayment Bar Column */}
                              <div className="w-12 h-28 flex flex-col justify-end rounded-t overflow-hidden shadow-sm hover:ring-2 hover:ring-indigo-500/25 cursor-help transition-all">
                                {/* Interest Paid Sector - Indigo */}
                                <div 
                                  className="bg-indigo-300 hover:bg-indigo-400 transition-colors" 
                                  style={{ height: `${interestPercent}%` }}
                                ></div>
                                {/* Principal Paid Sector - Emerald */}
                                <div 
                                  className="bg-emerald-50 hover:bg-emerald-600 transition-colors" 
                                  style={{ height: `${principalPercent}%` }}
                                ></div>
                              </div>

                              <span className="text-[10px] font-mono font-bold text-slate-800">Yr {ry.year}</span>
                              <span className="text-[8.5px] font-mono text-slate-400">${ry.outstanding.toLocaleString()} Left</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex justify-center space-x-6 pt-4 text-[10px] font-sans">
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded"></span>
                          <span className="text-slate-600 font-semibold">Repaid Asset Principal</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2.5 h-2.5 bg-indigo-300 rounded"></span>
                          <span className="text-slate-600 font-semibold">Amortization Interest</span>
                        </div>
                      </div>
                    </div>

                    {/* Numeric Summary Ledger details */}
                    <div className="lg:col-span-5 space-y-4">
                      <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs space-y-3 shadow-sm">
                        <div className="flex items-center space-x-2 border-b border-slate-100 pb-2 mb-1.5">
                          <Percent className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="font-bold text-slate-800 uppercase tracking-tight">Financing Summary</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-0.5">
                            <span className="text-slate-400 text-[10px] block">Monthly Outlays</span>
                            <strong className="text-slate-900 font-mono text-sm block">${Math.round(monthlyPayment).toLocaleString()} / mo</strong>
                          </div>
                          
                          <div className="space-y-0.5 text-right">
                            <span className="text-slate-400 text-[10px] block font-sans">Aggregate Term length</span>
                            <strong className="text-slate-800 font-sans text-xs block">{equipmentTerm} Months ({stepsCount} Yrs)</strong>
                          </div>
                        </div>

                        <div className="h-0.5 bg-slate-100"></div>

                        <div className="space-y-2 pt-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-slate-500">Procured Equipment Original Cost:</span>
                            <strong className="text-slate-800 font-mono">${equipmentCost.toLocaleString()}</strong>
                          </div>

                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-slate-500 font-sans">Calculated Interest Addon:</span>
                            <strong className="text-rose-600 font-mono font-bold">${Math.round(totalInterest).toLocaleString()}</strong>
                          </div>

                          <div className="flex justify-between items-center text-[11px] pt-1.5 border-t border-slate-200">
                            <span className="text-slate-700 font-semibold">Aggregate Term Cost Cap:</span>
                            <strong className="text-indigo-600 font-mono font-black text-sm">${Math.round(totalRepaid).toLocaleString()}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Vendor specific secure integration message */}
                      <div className="bg-slate-900 p-3 rounded-xl border border-slate-805 text-[10px] text-slate-300 leading-normal font-sans">
                        <span className="text-teal-400 font-mono font-bold block text-[9px] uppercase tracking-wider mb-1">AUTOMATED PARTNER SELLER CONTRACT</span>
                        Upon underwrite confirmation, FinCore triggers immediate seller invoice financing wired directly to <strong>{equipmentVendor}</strong>. Hardware delivered with UCC security liens recorded.
                      </div>
                    </div>
                  </div>
                );
              })()}

            </div>

          </div>
        )}

        {/* SUB TAB 3: AUTO-GROWING CREDIT LINE LADDER LADDER */}
        {activeCreditTab === 'ladder' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="border-b border-slate-100 pb-4 mb-6 md:flex justify-between items-center gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    <span>Auto-Growing CreditIQ™ Limit Ladder Program</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-sans">Every timely consecutive invoice repayment dynamically increments the corporate borrowing cap in real-time up to $5M.</p>
                </div>

                <div className="flex items-center space-x-2 pt-2 md:pt-0">
                  <span className="text-xs text-slate-400 font-mono">Active payments completed:</span>
                  <span className="text-xs font-mono font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.2 py-1 rounded">
                    {paymentsCompleted} Timely Logs
                  </span>
                </div>
              </div>

              {/* Incremental visual ladder chain */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-2">
                
                {/* Visual steps of auto increment ladder */}
                {[
                  { step: 1, limit: 5000, desc: "Tier 1: Starter Line" },
                  { step: 2, limit: 25000, desc: "Tier 2: Business Exp" },
                  { step: 3, limit: 100000, desc: "Tier 3: Segment Cost" },
                  { step: 4, limit: 500000, desc: "Tier 4: Dynamic Mid" },
                  { step: 5, limit: 2500000, desc: "Tier 5: Corporate Sweep" },
                  { step: 6, limit: 5000000, desc: "Tier 6: FinCore High-S" }
                ].map((st) => {
                  const isActive = currentCreditStep === st.step;
                  const isUnlocked = currentCreditStep >= st.step;
                  
                  return (
                    <div 
                      key={st.step} 
                      className={`rounded-xl border p-4 space-y-2 text-center transition-all duration-300 relative overflow-hidden ${
                        isActive 
                          ? 'bg-slate-900 border-indigo-500 text-white shadow-lg scale-102 ring-2 ring-indigo-500/20' 
                          : isUnlocked 
                          ? 'bg-emerald-50/70 border-emerald-300/60 text-emerald-950' 
                          : 'bg-white border-slate-105 text-slate-400 border-slate-200 bg-slate-50 opacity-60'
                      }`}
                    >
                      <span className={`text-[9px] font-mono font-bold uppercase block ${
                        isActive ? 'text-indigo-400' : isUnlocked ? 'text-emerald-600' : 'text-slate-400'
                      }`}>
                        Stage {st.step} {isActive ? '• Active' : isUnlocked ? '• Unlocked' : '• Locked'}
                      </span>
                      
                      <strong className={`font-mono block text-base md:text-lg ${
                        isActive ? 'text-white' : 'text-slate-800'
                      }`}>
                        ${st.limit.toLocaleString()}
                      </strong>

                      <span className="block text-[8px] font-sans pb-1">{st.desc}</span>

                      {/* Check dot decorator */}
                      {isUnlocked && !isActive && (
                        <div className="absolute top-2 right-2 text-emerald-600">
                          <CheckCircle2 className="w-3" />
                        </div>
                      )}
                    </div>
                  );
                })}

              </div>

              {/* Simulated ledger payment button to grow line */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50 p-6 rounded-xl">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-indigo-600 block tracking-widest font-bold">Simulator repayment trigger</span>
                  <h4 className="text-xs font-bold text-slate-800 font-sans">Simulate timely payment on active FinCore credit link</h4>
                  <p className="text-xs text-slate-500 font-sans">Simulates a standard double-entry audit event in our ledger database. Completing 3 consecutive payments increments limit to next Tier.</p>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={executeTimelyPaymentReward}
                    disabled={ladderIsGrowing}
                    className="text-xs font-bold font-sans bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-5 py-2.5 flex items-center gap-2 cursor-pointer transition-colors w-full md:w-auto shadow"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{ladderIsGrowing ? 'Verifying payment...' : 'Log Timely Repayment ($10k)'}</span>
                  </button>
                </div>
              </div>

              {/* Stateful interactive dynamic message popup */}
              <AnimatePresence mode="wait">
                {growthMessage && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 p-3 rounded-lg border border-indigo-150 bg-indigo-50 text-xs font-mono text-indigo-900 flex items-center space-x-2"
                  >
                    <Award className="w-4 h-4 text-indigo-600" />
                    <span>{growthMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </div>
        )}

        {/* SUB TAB 4: PRICING INTELLIGENCE & MACRO FACTORS MATRIX */}
        {activeCreditTab === 'pricing' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Macro Parameters Sliders */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-1.5">
                    <Scale className="w-4 text-indigo-600" />
                    <span>Macroeconomic Variable Matrix adjustments</span>
                  </h4>
                  <p className="text-xs text-slate-400 font-sans">Federal and state-level market pricing factors sync dynamically, directly modifying base risk premiums in the portfolio.</p>
                </div>

                <div className="space-y-4">
                  {/* Fed funds rate slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700">Federal Funds Rate %</span>
                      <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                        {fedFundsRate}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="1.50" 
                      max="8.0" 
                      step="0.25"
                      value={fedFundsRate} 
                      onChange={(e) => setFedFundsRate(parseFloat(e.target.value))} 
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                      <span>1.50% (Lower target)</span>
                      <span>5.25% (Current May 2026)</span>
                      <span>8.0% (Tight macro scenario)</span>
                    </div>
                  </div>

                  {/* SIC Sector Volatility Index */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-755 text-slate-700">SIC Sector Volatility Index</span>
                      <span className="font-mono font-bold text-indigo-600">{sectorVolatility}% Volatility</span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="60" 
                      step="1"
                      value={sectorVolatility} 
                      onChange={(e) => setSectorVolatility(parseInt(e.target.value))} 
                      className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                      <span>5% Stable (Software, Computing)</span>
                      <span>60% Stress (Retail, Hospitality downturn)</span>
                    </div>
                  </div>

                  {/* Seasonality Multiplier Selector */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-semibold text-slate-700 block">Seasonality Liquidity demand factor</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setSeasonalityMultiplier(0.85)}
                        className={`p-2 rounded-lg border font-sans text-xs cursor-pointer transition-colors ${
                          seasonalityMultiplier === 0.85 
                            ? 'bg-indigo-50 border-indigo-505 border-indigo-400 text-indigo-700 font-semibold' 
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Q1 Trough (0.85x APR multiplier)
                      </button>

                      <button 
                        onClick={() => setSeasonalityMultiplier(1.0)}
                        className={`p-2 rounded-lg border font-sans text-xs cursor-pointer transition-colors ${
                          seasonalityMultiplier === 1.0 
                            ? 'bg-indigo-50 border-indigo-505 border-indigo-400 text-indigo-700 font-semibold' 
                            : 'bg-white border-slate-205 text-slate-600'
                        }`}
                      >
                        Q2 Standard (1.0x APR standard)
                      </button>

                      <button 
                        onClick={() => setSeasonalityMultiplier(1.20)}
                        className={`p-2 rounded-lg border font-sans text-xs cursor-pointer transition-colors ${
                          seasonalityMultiplier === 1.20 
                            ? 'bg-indigo-50 border-indigo-505 border-indigo-400 text-indigo-700 font-semibold' 
                            : 'bg-white border-slate-205 text-slate-600'
                        }`}
                      >
                        Q4 Peak (1.20x APR risk surcharge)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Interest APR Output breakdown card */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                <span className="text-[10px] uppercase font-mono text-indigo-650 block tracking-widest font-bold">Dynamic Pricing outputs</span>
                
                <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 space-y-4 font-sans">
                  
                  <div className="flex justify-between items-center pb-2 border-b border-indigo-950">
                    <span className="text-slate-400 text-xs">Dynamic Interest (APR):</span>
                    <strong className="text-teal-400 font-mono text-xl">{calculatedScore.annualPercentageRate}%</strong>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Fed Interest Premium:</span>
                    <span className="font-mono text-slate-200">{Math.max(fedFundsRate - 2.0, 0).toFixed(2)}% APR addon</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">SIC Volatility Premium:</span>
                    <span className="font-mono text-slate-200">{(sectorVolatility * 0.15).toFixed(2)}% APR addon</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Seasonality demand scaler:</span>
                    <span className="font-mono text-slate-200">{seasonalityMultiplier}x</span>
                  </div>

                  <div className="h-0.5 bg-slate-850/80 my-2"></div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 text-xs tracking-wide">
                    <span className="text-indigo-400 font-mono font-bold block text-[10px] uppercase mb-1">Pricing compliance SLA guarantee</span>
                    Our dynamic model limits portfolio spikes below corporate standard limits. Base rates conform strictly to Solaros Bank agreements.
                  </div>

                </div>
              </div>

            </div>

          </div>
        )}

        {/* SUB TAB 5: PORTFOLIO RISK, LOSS MITIGATION & SQL DATA SCHEMA */}
        {activeCreditTab === 'risk' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Portfolio Macro Stress Testing Sandbox */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-1.5">
                      <Scale className="w-4 text-indigo-600" />
                      <span>Quantitative Portfolio Stress Testing Sandbox</span>
                    </h4>
                    <p className="text-xs text-slate-400 font-sans">Simulate underwritten capital risks on a $11 Billion Year 5 cumulative lending book goal.</p>
                  </div>
                  
                  {/* Scenario Toggle */}
                  <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                    <button
                      onClick={() => setStressScenario('normal')}
                      className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-colors cursor-pointer ${
                        stressScenario === 'normal'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Base Base
                    </button>
                    <button
                      onClick={() => setStressScenario('recession')}
                      className={`px-3 py-1 text-[11px] font-sans font-bold rounded-md transition-colors cursor-pointer ${
                        stressScenario === 'recession'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Recession
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Metric 1 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">Assumed Default Rate</span>
                    <strong className={`font-mono text-xl block ${stressScenario === 'recession' ? 'text-rose-600 animate-pulse' : 'text-slate-800'}`}>
                      {stressScenario === 'recession' ? '2.40%' : '0.80%'}
                    </strong>
                    <span className="text-[9.5px] text-slate-500 block leading-tight font-sans">
                      {stressScenario === 'recession' ? 'Stressed macroeconomic scenario default multiplier' : 'Historic performance average portfolio default rate'}
                    </span>
                  </div>

                  {/* Metric 2 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">Recovery Rate (LGD)</span>
                    <strong className="font-mono text-slate-800 text-xl block text-emerald-600">
                      {stressScenario === 'recession' ? '50.0%' : '65.0%'}
                    </strong>
                    <span className="text-[9.5px] text-slate-500 block leading-tight font-sans">
                      Recovered assets via automated lockbox sweeps and structural merchant cash reserves.
                    </span>
                  </div>

                  {/* Metric 3 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">Stressed Portfolio Loss</span>
                    <strong className={`font-mono text-xl block ${stressScenario === 'recession' ? 'text-rose-600 font-black' : 'text-slate-800'}`}>
                      {stressScenario === 'recession' ? '$132.0M' : '$30.8M'}
                    </strong>
                    <span className="text-[9.5px] text-slate-500 block leading-tight font-sans">
                      {stressScenario === 'recession' 
                        ? '1.20% Net Exposure Loss — strictly below standard 1.6% maximum portfolio trigger'
                        : '0.28% Net Stable Exposure Loss on $11 Billion capital book target'
                      }
                    </span>
                  </div>
                </div>

                {/* Risk thresholds diversification limit cards list */}
                <div className="space-y-3.5 pt-2">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">Compliance & Diversification Threshold safeguards:</span>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Diversification Limit 1 */}
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between items-center font-sans font-bold">
                        <span>🌍 Geographical Limit (&lt; 20% Country Cap)</span>
                        <span className="text-emerald-700 font-mono text-[10.5px]">Compliant</span>
                      </div>
                      <div className="space-y-1 font-mono text-[10px]">
                        <div className="flex justify-between"><span>USA Exposure:</span> <span>18.1% (Limit ~20.0%)</span></div>
                        <div className="flex justify-between border-t border-slate-200/50 pt-0.5"><span>GBR Exposure:</span> <span>12.4% (Limit ~20.0%)</span></div>
                        <div className="flex justify-between border-t border-slate-200/50 pt-0.5"><span>ESP Exposure:</span> <span>8.2% (Limit ~20.0%)</span></div>
                      </div>
                    </div>

                    {/* Diversification Limit 2 */}
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between items-center font-sans font-bold">
                        <span>🏬 Industry SIC Limit (&lt; 15% Sector Cap)</span>
                        <span className="text-emerald-700 font-mono text-[10.5px]">Compliant</span>
                      </div>
                      <div className="space-y-1 font-mono text-[10px]">
                        <div className="flex justify-between"><span>SIC 7371 (Software):</span> <span>14.2% (Limit ~15.0%)</span></div>
                        <div className="flex justify-between border-t border-slate-200/50 pt-0.5"><span>SIC 5812 (Restaurants):</span> <span>9.1% (Limit ~15.0%)</span></div>
                        <div className="flex justify-between border-t border-slate-200/50 pt-0.5"><span>SIC 3571 (Hardware Node):</span> <span>6.8% (Limit ~15.0%)</span></div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Portfolio Asset Allocation Composition Layout */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] uppercase font-mono text-indigo-600 block tracking-widest font-bold">Lending Book Mix</span>
                  <p className="text-xs text-slate-500 font-sans">Active asset target allocation ratios matching regulatory guidelines.</p>
                </div>

                <div className="space-y-4">
                  
                  {/* Mix item 1 */}
                  <div className="space-y-1.5 text-xs font-sans text-slate-700">
                    <div className="flex justify-between font-semibold">
                      <span>1. Option A: Revenue-Based Loans</span>
                      <strong className="font-mono text-slate-800">40% (~$4.4B)</strong>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '40%' }}></div>
                    </div>
                  </div>

                  {/* Mix item 2 */}
                  <div className="space-y-1.5 text-xs font-sans text-slate-700">
                    <div className="flex justify-between font-semibold">
                      <span>2. Option B: Dynamic Invoice Factoring</span>
                      <strong className="font-mono text-slate-800">35% (~$3.85B)</strong>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: '35%' }}></div>
                    </div>
                  </div>

                  {/* Mix item 3 */}
                  <div className="space-y-1.5 text-xs font-sans text-slate-700">
                    <div className="flex justify-between font-semibold">
                       <span>3. Option C: Equipment Financing</span>
                      <strong className="font-mono text-slate-800">15% (~$1.65B)</strong>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '15%' }}></div>
                    </div>
                  </div>

                  {/* Mix item 4 */}
                  <div className="space-y-1.5 text-xs font-sans text-slate-700">
                    <div className="flex justify-between font-semibold">
                      <span>4. Multi-Entity Lines of Credit</span>
                      <strong className="font-mono text-slate-800">10% (~$1.10B)</strong>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 rounded-full" style={{ width: '10%' }}></div>
                    </div>
                  </div>

                  {/* Target Standard profile mix indicator */}
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-[10.5px] leading-relaxed text-slate-650 text-slate-500 font-sans space-y-1">
                    <span className="font-bold text-slate-700 block text-[10px] uppercase">Credit Profile Classification:</span>
                    <div className="flex h-2.5 rounded-full overflow-hidden bg-slate-200 mb-1">
                      <div className="bg-emerald-500 h-full" style={{ width: '87%' }} title="Tier 1-2 prime profiles: 87%"></div>
                      <div className="bg-amber-400 h-full" style={{ width: '13%' }} title="Tier 3-4 standard profiles: 13%"></div>
                    </div>
                    <div className="flex justify-between text-[9px] font-mono font-bold">
                      <span className="text-emerald-700">Prime profiles: 87.0%</span>
                      <span className="text-amber-800">Subprime profiles: 13.0% (Limit &lt;15%)</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Risk Mitigation and Loss Prevention Corporate Program Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h4 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>FinCore Corporate Loss Prevention & Risk Mitigation Program</span>
                </h4>
                <p className="text-xs text-slate-400 font-sans">Active backstop protections designed to enforce creditworthiness, prevent default spikes, and diversify capital risks.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-slate-700 leading-normal font-sans">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 hover:shadow-sm duration-205 transition-all">
                  <strong className="text-indigo-600 block font-bold font-mono text-[10.5px] uppercase">👥 Human Collections Team</strong>
                  <p className="text-[11px] text-slate-500">
                    A dedicated, 20-person active collections desk for individual balances exceeding $500,000. Facilitates custom bankruptcy restructuring and business asset recoveries.
                  </p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 hover:shadow-sm duration-205 transition-all">
                  <strong className="text-indigo-600 block font-bold font-mono text-[10.5px] uppercase">⚡ Automated Escalation Path</strong>
                  <p className="text-[11px] text-slate-500">
                    Automatic digital dunning logic: Day-30 email warning. Day-60 automated voice notifications. Day-90 specialized external agency handoff with automatic credit report write-offs.
                  </p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 hover:shadow-sm duration-205 transition-all">
                  <strong className="text-indigo-600 block font-bold font-mono text-[10.5px] uppercase">🛡️ Default Insurance Policies</strong>
                  <p className="text-[11px] text-slate-500">
                    Insures up to 40% of the aggregate RBF and factoring loan books via specialty underwriters, ensuring total default risk coverage even during black-swan operational quarters.
                  </p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 hover:shadow-sm duration-205 transition-all">
                  <strong className="text-indigo-600 block font-bold font-mono text-[10.5px] uppercase">💼 Fractional Securitization Pools</strong>
                  <p className="text-[11px] text-slate-500">
                    Removes credit book risk by syndicating and moving over 80% of mature active loan assets pools to public institutional capital markets, hedging our primary balance sheets.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Industry Sector Default Probability Scatter/Bubble Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h4 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-1.5">
                  <BarChart4 className="w-4 h-4 text-indigo-600" />
                  <span>3D-Styled Industry Default Probability Core Matrix (Click bubble to inspect)</span>
                </h4>
                <p className="text-xs text-slate-400 font-sans">Visual scatter bubble coordinate mapping approved credit size thresholds (Y-axis) vs APR rate (X-axis) across sectors.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
                
                {/* Bubble Chart Space */}
                <div className="lg:col-span-8 bg-slate-50 rounded-xl p-5 border border-slate-200 relative h-64 overflow-hidden select-none">
                  {/* Y-axis Legend */}
                  <div className="absolute left-1 top-4 h-56 flex flex-col justify-between text-[9px] font-mono text-slate-400">
                    <span>$5.0M Limit</span>
                    <span>$2.5M Limit</span>
                    <span>$1.0M Limit</span>
                    <span>$250k Limit</span>
                  </div>

                  {/* X-axis Legend */}
                  <div className="absolute left-16 right-4 bottom-2 flex justify-between text-[9px] font-mono text-slate-400 border-t border-slate-200 pt-1">
                    <span>4.0% APR</span>
                    <span>7.0% APR</span>
                    <span>10.0% APR</span>
                    <span>13.0% APR</span>
                  </div>

                  {/* Plot Container */}
                  <div className="absolute left-16 right-4 top-2 bottom-10">
                    {/* Horizontal Gridlines */}
                    <div className="absolute inset-x-0 h-px top-8 bg-slate-200/60 font-sans border-dashed border-t"></div>
                    <div className="absolute inset-x-0 h-px top-24 bg-slate-200/60 border-dashed border-t"></div>
                    <div className="absolute inset-x-0 h-px top-40 bg-slate-200/60 border-dashed border-t"></div>

                    {/* Sector Coordinates Bubble Elements */}
                    {[
                      { id: 1, name: "Software SaaS Nodes", sic: "SIC 7371", apr: "5.8% APR", limit: "$4.0M", x: 15, y: 18, radius: 24, pd: "0.40%", rating: "LOW RISK", color: "bg-emerald-500" },
                      { id: 2, name: "Logistics & Freight", sic: "SIC 4731", apr: "8.2% APR", limit: "$2.0M", x: 45, y: 44, radius: 32, pd: "1.45%", rating: "MEDIUM RISK", color: "bg-indigo-500" },
                      { id: 3, name: "Enterprise Hardware racks", sic: "SIC 3571", apr: "6.5% APR", limit: "$4.5M", x: 25, y: 12, radius: 28, pd: "0.68%", rating: "LOW RISK", color: "bg-emerald-500" },
                      { id: 4, name: "Hospitality & Coffee Desks", sic: "SIC 5812", apr: "12.5% APR", limit: "$300k", x: 85, y: 80, radius: 46, pd: "3.20%", rating: "HIGH RISK CO-SIGNER", color: "bg-rose-500 animate-pulse" },
                      { id: 5, name: "Construction & Machinery", sic: "SIC 3531", apr: "9.8% APR", limit: "$1.2M", x: 60, y: 55, radius: 38, pd: "2.40%", rating: "CONDITIONAL PROFILE", color: "bg-amber-500" }
                    ].map((bb) => {
                      const isHovered = hoveredBubble === bb.id;
                      return (
                        <div 
                          key={bb.id}
                          onMouseEnter={() => setHoveredBubble(bb.id)}
                          onMouseLeave={() => setHoveredBubble(null)}
                          onClick={() => setHoveredBubble(bb.id)}
                          className={`absolute rounded-full flex items-center justify-center font-mono font-bold text-[9px] text-white cursor-pointer transition-all duration-300 shadow-md ${bb.color} ${
                            isHovered ? 'scale-125 ring-4 ring-offset-2 ring-indigo-500 z-30 shadow-lg' : 'hover:scale-110 z-10'
                          }`}
                          style={{
                            left: `${bb.x}%`,
                            top: `${bb.y}%`,
                            width: `${bb.radius}px`,
                            height: `${bb.radius}px`,
                          }}
                        >
                          <span className="truncate max-w-[80%] text-center text-[7px] pointer-events-none md:block hidden">{bb.sic}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bubble details card */}
                <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-3.5 h-64 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-wider mb-1">Sector Metrics inspector</span>
                    
                    {hoveredBubble === null ? (
                      <div className="text-center py-10 font-sans text-slate-500 space-y-1">
                        <Activity className="w-6 h-6 text-slate-400 mx-auto" />
                        <span>Hover or tap coordinates on the sector bubble map to pull up SLA details.</span>
                      </div>
                    ) : (
                      (() => {
                        const itemsList = [
                          { id: 1, name: "Software SaaS Nodes", sic: "SIC 7371", apr: "5.8% APR", limit: "$4.0M", pd: "0.40%", rating: "LOW RISK (PRIME)", exposure: "$1.56B Target Exposure" },
                          { id: 2, name: "Logistics & Freight Shipping", sic: "SIC 4731", apr: "8.2% APR", limit: "$2.0M", pd: "1.45%", rating: "MEDIUM RISK", exposure: "$1.22B Target Exposure" },
                          { id: 3, name: "Enterprise Hardware server racks", sic: "SIC 3571", apr: "6.5% APR", limit: "$4.5M", pd: "0.68%", rating: "LOW RISK (COLLATERALIZED)", exposure: "$980M Target Exposure" },
                          { id: 4, name: "Hospitality & Coffee franchise desks", sic: "SIC 5812", apr: "12.5% APR", limit: "$300k", pd: "3.20%", rating: "HIGH RISK (MANDATE CO-SIGNER)", exposure: "$540M Target Exposure" },
                          { id: 5, name: "Construction heavy machinery", sic: "SIC 3531", apr: "9.8% APR", limit: "$1.2M", pd: "2.40%", rating: "CONDITIONAL GUARANTOR REQUIRE", exposure: "$710M Target Exposure" }
                        ];
                        const sel = itemsList.find(b => b.id === hoveredBubble)!;
                        return (
                          <div className="space-y-2.5 animate-fadeIn font-sans">
                            <h5 className="font-bold text-slate-800 text-sm">{sel.name}</h5>
                            
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[10.5px]">
                              <div><span className="text-slate-400">SIC Index Code:</span> <span className="text-slate-700 font-bold">{sel.sic}</span></div>
                              <div><span className="text-slate-400">Probability Default:</span> <span className="text-emerald-700 font-bold">{sel.pd}</span></div>
                              <div><span className="text-slate-400">Priced APR Option C:</span> <span className="text-indigo-600 font-bold">{sel.apr}</span></div>
                              <div><span className="text-slate-400">Maximum Cap Limit:</span> <span className="text-slate-700 font-bold">{sel.limit}</span></div>
                            </div>

                            <div className="pt-2 border-t border-slate-200">
                              <span className="text-slate-400 block text-[10px] font-mono">REGULATORY RISK STATUS:</span>
                              <strong className={`${sel.rating.includes('LOW') ? 'text-emerald-600' : sel.rating.includes('MEDIUM') ? 'text-indigo-600' : 'text-rose-600'} text-[11px] uppercase`}>{sel.rating}</strong>
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>

                  {hoveredBubble !== null && (
                    <div className="text-[10px] font-sans font-medium text-slate-400 border-t border-slate-200/60 pt-1.5 italic">
                      Book Target limit: { [0, "$1.56B", "$1.22B", "$980M", "$540M", "$710M"][hoveredBubble] } portfolio sweep.
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* SQL Relational Data Model Schema Container */}
            <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold font-sans flex items-center gap-1.5 text-slate-100">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    <span>PostgreSQL PostgreSQL Data Model CREATE TABLE Schemas</span>
                  </h4>
                  <p className="text-xs text-slate-400 font-sans">Pristine relational database architecture securing transaction histories, dynamic scores, and lockbox checks.</p>
                </div>

                <div className="flex bg-slate-950 p-1 border border-slate-850 rounded-lg text-[10px] font-mono font-semibold">
                  {['credit_scores', 'loan_applications', 'loans', 'repayments'].map((tabItem: any) => (
                    <button
                      key={tabItem}
                      onClick={() => setSelectedSqlTab(tabItem)}
                      className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
                        selectedSqlTab === tabItem
                          ? 'bg-indigo-600 text-white font-bold shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tabItem}.sql
                    </button>
                  ))}
                </div>
              </div>

              {/* Syntax highlighted Terminal display */}
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 font-mono text-xs overflow-x-auto leading-relaxed text-slate-300">
                {selectedSqlTab === 'credit_scores' && (
                  <pre className="animate-fadeIn">
{`-- Table 1: Store historical AI underwriting sessions & calculated score matrices
CREATE TABLE credit_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id VARCHAR(50) NOT NULL INDEX,
    underwrite_score INT NOT NULL check (underwrite_score BETWEEN 300 AND 850),
    risk_tier VARCHAR(30) NOT NULL,              -- e.g. Tier A Standard, Tier C
    calculated_pd NUMERIC(5, 2) NOT NULL,         -- Probability of Default % (XGBoost)
    annual_percentage_rate NUMERIC(5, 2) NOT NULL,-- Custom calculated interest percent
    max_approved_limit NUMERIC(15, 2) NOT NULL,   -- Borrowing ceiling cap
    owner_fico INT NOT NULL,                      -- Bureau pulled guarantor FICO
    sanctions_cleared BOOLEAN DEFAULT TRUE,      -- OFAC Compliance checker
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`}
                  </pre>
                )}

                {selectedSqlTab === 'loan_applications' && (
                  <pre className="animate-fadeIn">
{`-- Table 2: Capture discrete cash/equipment loan requests
CREATE TABLE loan_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id VARCHAR(50) NOT NULL REFERENCES credit_scores(business_id),
    requested_amount NUMERIC(15, 2) NOT NULL,
    loan_product_type VARCHAR(50) NOT NULL,       -- RBF, Factoring, Equipment, etc.
    approval_status VARCHAR(30) NOT NULL,          -- auto_approve, decline, review
    underwrite_score_id UUID REFERENCES credit_scores(id),
    underwritten_by VARCHAR(50) DEFAULT 'CreditIQ_XGB_v1.4',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`}
                  </pre>
                )}

                {selectedSqlTab === 'loans' && (
                  <pre className="animate-fadeIn">
{`-- Table 3: Active loans, outstanding balance ledger, and maturities
CREATE TABLE loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES loan_applications(id),
    principal_amount NUMERIC(15, 2) NOT NULL,
    interest_rate_apr NUMERIC(5, 2) NOT NULL,
    repayment_term_months INT NOT NULL,
    repayment_rate_weekly NUMERIC(5, 2),          -- Weekly Gross Sales Debit % (for RBF)
    outstanding_balance NUMERIC(15, 2) NOT NULL,  -- Current ledger remaining owed target
    loan_status VARCHAR(30) NOT NULL,             -- Active, Settled, Dispute, Written Off
    matures_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`}
                  </pre>
                )}

                {selectedSqlTab === 'repayments' && (
                  <pre className="animate-fadeIn">
{`-- Table 4: Track lockbox remittances matched with double-entry ledgers
CREATE TABLE repayments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    loan_id UUID NOT NULL REFERENCES loans(id),
    amount_paid NUMERIC(15, 2) NOT NULL,
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50) DEFAULT 'LOCKBOX_SWEEP', -- Lockbox, ACH manual
    virtual_ledger_id VARCHAR(100) UNIQUE,        -- Match SOL-BOX-FACT-9218
    audit_status VARCHAR(30) DEFAULT 'MATCHED'    -- Standard matched balance double-entry state
);`}
                  </pre>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
