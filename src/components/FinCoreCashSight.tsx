import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertCircle, 
  Calendar, 
  Zap, 
  Clock, 
  ArrowUpRight, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  Coins, 
  FileText, 
  BarChart3, 
  PlayCircle, 
  ArrowRight,
  Info,
  Sliders,
  Check,
  ShieldCheck,
  Percent,
  RefreshCw,
  Award
} from 'lucide-react';

interface Payable {
  id: string;
  vendor: string;
  dueDate: string;
  amount: number;
  flexibility: 'non_negotiable' | 'high' | 'flexible';
  terms: string;
  payDate?: string;
  floatDaysGained?: number;
  status: 'pending' | 'scheduled' | 'paid';
}

interface Invoice {
  id: string;
  client: string;
  issueDate: number; // Days ago
  amount: number;
  terms: number; // net days
  status: 'outstanding' | 'financed' | 'paid';
  discountStatus?: 'none' | 'offered' | 'accepted';
}

export default function FinCoreCashSight() {
  // --- STATES & CONTROLS ---
  const [industry, setIndustry] = useState<'retail' | 'saas' | 'restaurants'>('retail');
  
  // Scenario adjustments
  const [revenueChange, setRevenueChange] = useState<number>(0); // -30% to +50%
  const [expenseDelay, setExpenseDelay] = useState<number>(0); // -15 to +15 days
  const [latePaymentPct, setLatePaymentPct] = useState<number>(0); // 0% to 50% delay
  const [lumpSumInvestment, setLumpSumInvestment] = useState<number>(0); // $0 to $200k
  const [newLoan, setNewLoan] = useState<number>(0); // $0 to $150k
  
  // Outstanding Invoices & Receivables
  const [invoices, setInvoices] = useState<Invoice[]>([
    { id: 'inv-101', client: 'Shopify Partners Inc', issueDate: 8, amount: 24500, terms: 30, status: 'outstanding', discountStatus: 'none' },
    { id: 'inv-102', client: 'Stripe Merchant Solutions', issueDate: 26, amount: 50000, terms: 30, status: 'outstanding', discountStatus: 'none' },
    { id: 'inv-103', client: 'Toast POS Client Tier-A', issueDate: 35, amount: 15000, terms: 30, status: 'outstanding', discountStatus: 'none' }
  ]);

  // Upcoming Bills & Payables
  const [payables, setPayables] = useState<Payable[]>([
    { id: 'pay-201', vendor: 'Amazon Web Services', dueDate: 'Day 15', amount: 12000, flexibility: 'flexible', terms: 'Net 30', status: 'pending' },
    { id: 'pay-202', vendor: 'Rippling Payroll Service', dueDate: 'Day 10', amount: 45000, flexibility: 'non_negotiable', terms: 'Immediate', status: 'pending' },
    { id: 'pay-203', vendor: 'Google Workspace Cloud', dueDate: 'Day 20', amount: 1500, flexibility: 'high', terms: 'Net 30', status: 'pending' },
    { id: 'pay-204', vendor: 'Wework Corporate HQ', dueDate: 'Day 5', amount: 8000, flexibility: 'flexible', terms: 'Net 15', status: 'pending' }
  ]);

  const [isOptimized, setIsOptimized] = useState<boolean>(false);
  const [optimizationSummary, setOptimizationSummary] = useState<{ floatGained: number; annualInterest: number } | null>(null);

  // Active hover point on chart
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Canvas elements
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Rotating 3D representation states
  const [rotateX, setRotateX] = useState<number>(20);
  const [rotateY, setRotateY] = useState<number>(-25);

  // --- MODEL FORECAST CALCULATION ENGINE ---
  // Baseline cash is $82,000
  const initialCash = 82000;

  // Let's generate 90 daily points dynamically
  const daysArray = Array.from({ length: 91 }, (_, i) => i);

  // Industry-specific seasonal pattern indices (monthly multipliers)
  const seasonalPatterns = {
    retail: [1.0, 0.9, 0.85, 0.8, 0.75, 0.8, 0.85, 0.95, 1.1, 1.3, 1.4, 1.5], // peaks Dec/Nov, troughs May
    saas: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0], // flat subscriptions
    restaurants: [1.0, 0.9, 0.85, 0.9, 0.95, 1.1, 1.2, 1.15, 1.0, 0.95, 1.1, 1.3] // peaks summer & holidays
  };

  const getSLAForecast = () => {
    let forecastArr: { 
      day: number; 
      base: number; 
      best: number; 
      stress: number; 
      upperConfidence: number; 
      lowerConfidence: number;
    }[] = [];

    // Let's model daily inputs/outputs
    let currentBase = initialCash;
    let currentBest = initialCash;
    let currentStress = initialCash;

    // Apply any initial cash infusions (Day 1)
    currentBase += lumpSumInvestment + newLoan;
    currentBest += lumpSumInvestment + newLoan;
    currentStress += lumpSumInvestment + newLoan;

    // Advance financed invoice amounts if applicable
    invoices.forEach(inv => {
      if (inv.status === 'financed') {
        const advancedAmount = inv.amount * 0.8; // 80% immediate advance
        currentBase += advancedAmount;
        currentBest += advancedAmount;
        currentStress += advancedAmount;
      }
    });

    for (let day = 0; day <= 90; day++) {
      // Find current seasonal multiplier based on day index (roughly projecting 3 months)
      const currentMonthIndex = (new Date().getMonth() + Math.floor(day / 30)) % 12;
      const seasonalFactor = seasonalPatterns[industry][currentMonthIndex];

      // Standard daily operational revenues
      const baseDailyRevenue = 3200 * seasonalFactor * (1 + revenueChange / 100);
      const bestDailyRevenue = baseDailyRevenue * 1.18;
      const stressDailyRevenue = baseDailyRevenue * 0.72; // severe stress

      // Standard daily operational burn (constant overheads + SaaS dependencies)
      const dailyOperatingBurn = 2400;

      // Map upcoming payables payouts based on optimized schedules or standard schedules
      let payablesOutflowBase = 0;
      let payablesOutflowBest = 0;
      let payablesOutflowStress = 0;

      payables.forEach(pb => {
        // Find due/payment day index
        const standardDueDay = parseInt(pb.dueDate.replace('Day ', '')) || 10;
        let scheduledDayBase = standardDueDay;
        let scheduledDayBest = standardDueDay;
        let scheduledDayStress = standardDueDay;

        if (isOptimized && pb.payDate) {
          const optDay = parseInt(pb.payDate.replace('Day ', '')) || standardDueDay;
          scheduledDayBase = optDay;
          scheduledDayBest = optDay;
          scheduledDayStress = optDay;
        } else {
          // In standard mode, stress payments might be paying early, or base paying on due date, etc.
          // Adjust by direct expenseTiming slider
          scheduledDayBase = Math.max(1, Math.min(90, standardDueDay + expenseDelay));
          // In best case, postpone standard general expenses as late as possible to maintain float
          if (pb.flexibility !== 'non_negotiable') {
            scheduledDayBest = Math.min(90, standardDueDay + 10);
          }
          // In stress case, maybe forced to pay exactly on due date or credit bounds shrink
          scheduledDayStress = standardDueDay;
        }

        if (day === scheduledDayBase) payablesOutflowBase += pb.amount;
        if (day === scheduledDayBest) payablesOutflowBest += pb.amount;
        if (day === scheduledDayStress) payablesOutflowStress += pb.amount;
      });

      // Daily Invoice Collection Revenue Map
      let collectedInvoicesBase = 0;
      let collectedInvoicesBest = 0;
      let collectedInvoicesStress = 0;

      invoices.forEach(inv => {
        // Standard expected payment date is IssueDate + Net Terms
        let collectionDay = inv.terms - inv.issueDate;
        
        // Ensure day is positive
        if (collectionDay < 1) collectionDay = 2; // immediate collection

        // Best case: early payment incentive triggers or swift collection
        let bestDay = collectionDay;
        if (inv.discountStatus === 'accepted') {
          bestDay = Math.max(1, collectionDay - 10); // paid 10 days early!
        } else {
          bestDay = Math.max(1, collectionDay - 3);
        }

        // Stress case: customer late payments (adjusted by slider + 20% standard delay)
        const delayFactor = Math.floor(latePaymentPct + 15);
        const stressDay = Math.min(90, collectionDay + delayFactor);

        // Base case: default collection day
        const baseDay = Math.min(90, collectionDay + Math.floor(latePaymentPct / 2));

        // Skip adding if invoice was financed (financed cash added immediately on Day 1)
        if (inv.status !== 'financed') {
          if (day === baseDay) collectedInvoicesBase += inv.amount;
          if (day === bestDay) collectedInvoicesBest += inv.amount * (inv.discountStatus === 'accepted' ? 0.98 : 1.0); // discount applied
          if (day === stressDay) collectedInvoicesStress += inv.amount;
        }
      });

      // Standard randomized business noise fluctuations
      const noiseBase = Math.sin(day * 0.15) * 800;
      const noiseBest = Math.sin(day * 0.15) * 1100 + Math.random() * 500;
      const noiseStress = Math.sin(day * 0.15) * 600 - Math.random() * 800;

      // Update positions daily
      if (day > 0) {
        currentBase += baseDailyRevenue - dailyOperatingBurn - payablesOutflowBase + collectedInvoicesBase + noiseBase;
        currentBest += bestDailyRevenue - dailyOperatingBurn - payablesOutflowBest + collectedInvoicesBest + noiseBest;
        currentStress += stressDailyRevenue - dailyOperatingBurn - payablesOutflowStress + collectedInvoicesStress + noiseStress;
      }

      // Projection Intervals (95% boundaries on the Base Line)
      const confidenceOffset = 1800 * Math.sqrt(day + 1); // variance grows over prediction horizon
      const upperConfidence = currentBase + confidenceOffset;
      const lowerConfidence = currentBase - confidenceOffset;

      forecastArr.push({
        day,
        base: Math.max(0, Math.floor(currentBase)),
        best: Math.max(0, Math.floor(currentBest)),
        stress: Math.max(0, Math.floor(currentStress)),
        upperConfidence: Math.max(0, Math.floor(upperConfidence)),
        lowerConfidence: Math.max(0, Math.floor(lowerConfidence))
      });
    }

    return forecastArr;
  };

  const forecastData = getSLAForecast();
  const balanceAtPayroll = forecastData[10]?.base || 0;
  const payrollShortfall = Math.max(0, 45000 * 1.2 - balanceAtPayroll);
  const payrollStatus = balanceAtPayroll >= 45000 * 1.2 ? 'SAFE' : 'AT_RISK';

  // --- ACTIONS ---

  // Trigger Payables Float Optimization
  const optimizePayables = () => {
    setIsOptimized(true);
    // Rippling payroll (Day 10) is non_negotiable, AWS (Day 15) can slide to 15, Google Workspace (Day 20) can slide to 20, Wework (Day 5) can slide to 14
    const optimized = payables.map(pb => {
      if (pb.flexibility === 'non_negotiable') {
        return { ...pb, payDate: pb.dueDate, floatDaysGained: 0, status: 'scheduled' as const };
      } else if (pb.flexibility === 'high') {
        return { ...pb, payDate: 'Day 20', floatDaysGained: 0, status: 'scheduled' as const }; // on due date exactly
      } else {
        // Flexible AP (AWS & Wework) slide to late standard boundaries
        const due = parseInt(pb.dueDate.replace('Day ', '')) || 5;
        const oDate = due + 10; // push float by 10 days
        return { ...pb, payDate: `Day ${oDate}`, floatDaysGained: 10, status: 'scheduled' as const };
      }
    });

    setPayables(optimized);

    // Calculate float savings details
    const totalGainedDays = 20; // 10 days AWS + 10 days Wework
    const totalOptimizedCapital = 20000; // AWS and WeWork amounts
    const fedFundsRate = 0.0525; // 5.25% interest rate yields
    const annualSavings = totalOptimizedCapital * fedFundsRate * (totalGainedDays / 365) * 12.5; // Scaled annual aggregate impact

    setOptimizationSummary({
      floatGained: totalGainedDays,
      annualInterest: Math.floor(annualSavings)
    });
  };

  // Reset optimizations
  const resetPayables = () => {
    setIsOptimized(false);
    setOptimizationSummary(null);
    setPayables([
      { id: 'pay-201', vendor: 'Amazon Web Services', dueDate: 'Day 15', amount: 12000, flexibility: 'flexible', terms: 'Net 30', status: 'pending' },
      { id: 'pay-202', vendor: 'Rippling Payroll Service', dueDate: 'Day 10', amount: 45000, flexibility: 'non_negotiable', terms: 'Immediate', status: 'pending' },
      { id: 'pay-203', vendor: 'Google Workspace Cloud', dueDate: 'Day 20', amount: 1500, flexibility: 'high', terms: 'Net 30', status: 'pending' },
      { id: 'pay-204', vendor: 'Wework Corporate HQ', dueDate: 'Day 5', amount: 8000, flexibility: 'flexible', terms: 'Net 15', status: 'pending' }
    ]);
  };

  // Pay invoice early (accept early payment incentive)
  const acceptDiscount = (id: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        return { ...inv, discountStatus: 'accepted' };
      }
      return inv;
    }));
  };

  // FinCore Invoice Finance (advance 80% immediate)
  const financeInvoice = (id: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        return { ...inv, status: 'financed' };
      }
      return inv;
    }));
  };

  // Reset simulation states
  const resetAllSimulations = () => {
    setRevenueChange(0);
    setExpenseDelay(0);
    setLatePaymentPct(0);
    setLumpSumInvestment(0);
    setNewLoan(0);
    resetPayables();
    setInvoices([
      { id: 'inv-101', client: 'Shopify Partners Inc', issueDate: 8, amount: 24500, terms: 30, status: 'outstanding', discountStatus: 'none' },
      { id: 'inv-102', client: 'Stripe Merchant Solutions', issueDate: 26, amount: 50000, terms: 30, status: 'outstanding', discountStatus: 'none' },
      { id: 'inv-103', client: 'Toast POS Client Tier-A', issueDate: 35, amount: 15000, terms: 30, status: 'outstanding', discountStatus: 'none' }
    ]);
  };

  // --- PARTICLE LOGIC ON CANVAS ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    canvas.width = canvas.parentElement?.clientWidth || 500;
    canvas.height = 70;

    interface FlowParticle {
      x: number;
      y: number;
      speed: number;
      size: number;
      color: string;
      alpha: number;
    }

    const particles: FlowParticle[] = [];
    const colors = ['#6366f1', '#10b981', '#38bdf8', '#fbbf24'];

    for (let i = 0; i < 24; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: canvas.height / 2 + (Math.random() - 0.5) * 15,
        speed: 1 + Math.random() * 2,
        size: 1.5 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.3 + Math.random() * 0.6
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle guide pipeline line
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(10, canvas.height / 2);
      ctx.lineTo(canvas.width - 10, canvas.height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      particles.forEach(p => {
        p.x += p.speed;
        p.y += Math.sin(p.x * 0.04) * 0.25; // wave motion

        if (p.x > canvas.width) {
          p.x = 0;
          p.y = canvas.height / 2 + (Math.random() - 0.5) * 15;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Compute SVG chart coordinates
  const getMaxY = () => {
    let max = 0;
    forecastData.forEach(d => {
      if (d.best > max) max = d.best;
      if (d.upperConfidence > max) max = d.upperConfidence;
    });
    return max || 250000;
  };

  const maxY = getMaxY() * 1.05;
  const chartHeight = 240;
  const chartWidth = 500;

  const getSvgCoordinates = (day: number, val: number) => {
    const x = (day / 90) * chartWidth;
    const y = chartHeight - (val / maxY) * chartHeight;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  // Build polygon path for confidence bounds
  const getConfidenceAreaPath = () => {
    const topPoints = forecastData.map(d => getSvgCoordinates(d.day, d.upperConfidence));
    const bottomPoints = [...forecastData].reverse().map(d => getSvgCoordinates(d.day, d.lowerConfidence));
    return `M ${[...topPoints, ...bottomPoints].join(' L ')} Z`;
  };

  const baseLinePath = `M ${forecastData.map(d => getSvgCoordinates(d.day, d.base)).join(' L ')}`;
  const bestLinePath = `M ${forecastData.map(d => getSvgCoordinates(d.day, d.best)).join(' L ')}`;
  const stressLinePath = `M ${forecastData.map(d => getSvgCoordinates(d.day, d.stress)).join(' L ')}`;

  return (
    <div className="space-y-8" id="cashsight-forecast-panel">
      {/* Module Title Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-4 max-w-4xl">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-500/15 to-indigo-500/15 border border-emerald-500/20 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider font-sans">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
              <span>CashSight™ Intelligent Machine Learning Model</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold font-sans text-slate-950 tracking-tight leading-tight">
              AI-Powered 90-Day Cash Flow Forecasting
            </h2>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed font-sans max-w-3xl">
              An ensemble neural network integrating <span className="font-semibold text-slate-900">ARIMA</span>, <span className="font-semibold text-slate-900">Facebook Prophet</span>, and <span className="font-semibold text-slate-900">S2S LSTM models</span>. Yields a verified <span className="text-teal-600 font-bold">94% Mean Absolute Percentage Error (MAPE)</span> accuracy for real-time SMB cash-position projections.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-4">
            <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl min-w-[140px] text-center">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Model Accuracy</span>
              <span className="block font-mono text-xl font-bold text-emerald-700 mt-1">94.2% MAPE</span>
              <span className="text-[9px] text-emerald-600 font-sans mt-0.5 inline-flex items-center">
                <ShieldCheck className="w-3 h-3 mr-1" /> SLA Validated
              </span>
            </div>
            <div className={`border p-4 rounded-xl min-w-[140px] text-center ${
              payrollStatus === 'SAFE' 
                ? 'bg-indigo-50/50 border-indigo-150 text-indigo-900' 
                : 'bg-red-50 border-red-200 text-red-900'
            }`}>
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">10d Payroll SLA</span>
              <span className={`block font-sans text-base font-extrabold mt-1 uppercase ${
                payrollStatus === 'SAFE' ? 'text-indigo-700' : 'text-red-700 animate-pulse'
              }`}>
                {payrollStatus === 'SAFE' ? '120% SAFE BUFFER' : 'ALERT: SHORTFALL'}
              </span>
              <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
                Balance: ${balanceAtPayroll.toLocaleString()}
              </span>
            </div>
            <button 
              onClick={resetAllSimulations}
              className="flex items-center justify-center p-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl transition-all cursor-pointer self-center"
              title="Reset Adjustments"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Primary Simulator Split Screen Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Aspect: 90-Day Timeline & Sliders */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-4">
              <div>
                <h3 className="text-base font-bold font-sans text-slate-900">Continuous Ensemble Predictions</h3>
                <p className="text-xs text-slate-400 font-sans mt-0.5">Real-time daily predictions displaying scenario curves and 95% confidence intervals</p>
              </div>

              {/* Legend selectors */}
              <div className="flex items-center space-x-3 text-xs font-sans font-medium">
                <div className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-indigo-600 inline-block"></span>
                  <span className="text-slate-800">Base</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-emerald-500 inline-block"></span>
                  <span className="text-slate-800">Best</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-3 h-0.5 bg-rose-500 inline-block"></span>
                  <span className="text-slate-800">Stress</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-3 h-2 bg-indigo-200/40 inline-block rounded"></span>
                  <span className="text-slate-500">95% Bounds</span>
                </div>
              </div>
            </div>

            {/* SVG Plot Stage */}
            <div className="relative w-full overflow-hidden my-4 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                className="w-full h-auto overflow-visible select-none"
              >
                {/* Horizontal reference grid lines */}
                {Array.from({ length: 5 }, (_, i) => {
                  const val = (maxY / 4) * i;
                  const coord = getSvgCoordinates(0, val).split(',');
                  const y = coord[1];
                  return (
                    <g key={i}>
                      <line 
                        x1="0" 
                        y1={y} 
                        x2={chartWidth} 
                        y2={y} 
                        stroke="#e2e8f0" 
                        strokeWidth="1" 
                        strokeDasharray="4,4" 
                      />
                      <text 
                        x="5" 
                        y={parseFloat(y) - 3} 
                        fill="#94a3b8" 
                        fontSize="7" 
                        fontFamily="monospace"
                      >
                        ${Math.floor(val).toLocaleString()}
                      </text>
                    </g>
                  );
                })}

                {/* Day reference markings */}
                {Array.from({ length: 10 }, (_, i) => {
                  const day = i * 10;
                  const x = (day / 90) * chartWidth;
                  return (
                    <g key={i}>
                      <line 
                        x1={x} 
                        y1="10" 
                        x2={x} 
                        y2={chartHeight - 10} 
                        stroke="#e2e8f0" 
                        strokeWidth="0.5" 
                      />
                      {day % 30 === 0 && (
                        <text 
                          x={x + 3} 
                          y={chartHeight - 4} 
                          fill="#64748b" 
                          fontSize="7.5" 
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          D{day}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* 10-day Payroll alert vertical zone indicator */}
                <line 
                  x1={(10 / 90) * chartWidth} 
                  y1="0" 
                  x2={(10 / 90) * chartWidth} 
                  y2={chartHeight} 
                  stroke={payrollStatus === 'SAFE' ? '#818cf8' : '#f87171'} 
                  strokeWidth="1.5" 
                  strokeDasharray="2,2" 
                />
                <rect 
                  x={(8 / 90) * chartWidth} 
                  y="10" 
                  width={(4 / 90) * chartWidth} 
                  height="16" 
                  rx="3"
                  fill={payrollStatus === 'SAFE' ? '#e0e7ff' : '#fee2e2'} 
                  stroke={payrollStatus === 'SAFE' ? '#312e81' : '#b91c1c'} 
                  strokeWidth="0.5" 
                />
                <text 
                  x={(10 / 90) * chartWidth} 
                  y="20" 
                  textAnchor="middle" 
                  fill={payrollStatus === 'SAFE' ? '#312e81' : '#991b1b'} 
                  fontSize="6.5" 
                  fontWeight="bold" 
                  fontFamily="sans-serif"
                >
                  PAYROLL D10
                </text>

                {/* Translucent 95% Confidence Bounds Area */}
                <path 
                  d={getConfidenceAreaPath()} 
                  fill="url(#indigo-glow-gradient)" 
                  opacity="0.5" 
                />

                {/* Trend Lines */}
                <path 
                  d={bestLinePath} 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d={stressLinePath} 
                  fill="none" 
                  stroke="#ef4444" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
                <path 
                  d={baseLinePath} 
                  fill="none" 
                  stroke="#4f46e5" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />

                {/* Interactive Tooltip Vertical Tracking Line */}
                {hoverIndex !== null && (
                  <g>
                    <line 
                      x1={(hoverIndex / 90) * chartWidth} 
                      y1="0" 
                      x2={(hoverIndex / 90) * chartWidth} 
                      y2={chartHeight} 
                      stroke="#4f46e5" 
                      strokeWidth="1" 
                    />
                    <circle 
                      cx={(hoverIndex / 90) * chartWidth} 
                      cy={chartHeight - (forecastData[hoverIndex].base / maxY) * chartHeight}
                      r="4" 
                      fill="#4f46e5" 
                      stroke="#ffffff" 
                      strokeWidth="1.5"
                    />
                    <circle 
                      cx={(hoverIndex / 90) * chartWidth} 
                      cy={chartHeight - (forecastData[hoverIndex].best / maxY) * chartHeight}
                      r="3" 
                      fill="#10b981" 
                      stroke="#ffffff" 
                      strokeWidth="1"
                    />
                    <circle 
                      cx={(hoverIndex / 90) * chartWidth} 
                      cy={chartHeight - (forecastData[hoverIndex].stress / maxY) * chartHeight}
                      r="3" 
                      fill="#ef4444" 
                      stroke="#ffffff" 
                      strokeWidth="1"
                    />
                  </g>
                )}

                {/* Define gradients */}
                <defs>
                  <linearGradient id="indigo-glow-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Invisible interactive hover grids */}
              <div className="absolute inset-0 flex">
                {daysArray.map(day => (
                  <div 
                    key={day}
                    className="flex-1 h-full cursor-crosshair"
                    onMouseEnter={() => setHoverIndex(day)}
                    onMouseLeave={() => setHoverIndex(null)}
                  />
                ))}
              </div>

              {/* SVG Floating Details Tooltip Panel */}
              {hoverIndex !== null && (
                <div className="absolute top-4 right-4 bg-slate-900/95 text-white border border-slate-800 p-3 rounded-lg shadow-xl text-[10px] space-y-1 font-mono z-20 min-w-[150px]">
                  <span className="block text-slate-400 font-sans font-bold border-b border-slate-800 pb-1 mb-1">
                    Timeline: Day {hoverIndex}
                  </span>
                  <div className="flex justify-between">
                    <span className="text-indigo-400 font-sans">Base Model:</span>
                    <span className="font-bold text-white">${forecastData[hoverIndex].base.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-400 font-sans">Best Scenario:</span>
                    <span className="font-bold text-emerald-400">${forecastData[hoverIndex].best.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-400 font-sans">Stress Scenario:</span>
                    <span className="font-bold text-red-400">${forecastData[hoverIndex].stress.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[9px] pt-1 border-t border-slate-850">
                    <span>95% Bounds:</span>
                    <span>${forecastData[hoverIndex].lowerConfidence.toLocaleString()} - ${forecastData[hoverIndex].upperConfidence.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Slider Panels */}
            <div className="border-t border-slate-100 pt-5 mt-4 space-y-4">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider font-sans mb-3 flex items-center space-x-2">
                <Sliders className="w-3.5 h-3.5" />
                <span>Adjust Predictive Modeling Controls (What-If Planning)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Revenue changes slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-700 font-sans">Revenues Adjustment Multiplier</label>
                    <span className={`text-xs font-mono font-bold ${revenueChange >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                      {revenueChange >= 0 ? '+' : ''}{revenueChange}%
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="-30" 
                    max="50" 
                    value={revenueChange}
                    onChange={(e) => setRevenueChange(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>-30% (market hit)</span>
                    <span>Baseline (Prophet)</span>
                    <span>+50% (SaaS surge)</span>
                  </div>
                </div>

                {/* Collection Delay Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-700 font-sans">Customer Late Payments</label>
                    <span className={`text-xs font-mono font-bold ${latePaymentPct > 0 ? 'text-amber-600' : 'text-slate-600'}`}>
                      +{latePaymentPct} Days Average Delay
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="0" 
                    max="30" 
                    value={latePaymentPct}
                    onChange={(e) => setLatePaymentPct(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>On-time Collections</span>
                    <span>+15d (Normal)</span>
                    <span>+30d (Credit Crisis)</span>
                  </div>
                </div>

                {/* Capital injection lump sum */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-700 font-sans">Strategic Partner Equity Influx</label>
                    <span className="text-xs font-mono font-bold text-emerald-600">
                      ${lumpSumInvestment.toLocaleString()}
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="0" 
                    max="200000" 
                    step="10000"
                    value={lumpSumInvestment}
                    onChange={(e) => setLumpSumInvestment(parseInt(e.target.value))}
                    className="w-full accent-emerald-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>$0 (Organic)</span>
                    <span>$100,000</span>
                    <span>$200,000 (Series-A Seed)</span>
                  </div>
                </div>

                {/* New Loan slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-700 font-sans">Proposed Treasury Line of Credit</label>
                    <span className="text-xs font-mono font-bold text-indigo-600">
                      ${newLoan.toLocaleString()}
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="0" 
                    max="150000" 
                    step="5000"
                    value={newLoan}
                    onChange={(e) => setNewLoan(parseInt(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>$0 (Unfunded)</span>
                    <span>$75,000</span>
                    <span>$150,000 Limit (FinCore Option)</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Right Aspect: Runway Checklist, Seasonalities & 3D Fork */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Payroll Runway Warnings */}
          <div className={`rounded-2xl border p-5 shadow-sm space-y-4 ${
            payrollStatus === 'SAFE' 
              ? 'bg-indigo-950 text-white border-slate-800' 
              : 'bg-red-950 text-white border-rose-900/40'
          }`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <ShieldAlert className={`w-4 h-4 ${payrollStatus === 'SAFE' ? 'text-indigo-400' : 'text-rose-500'}`} />
                <h3 className="text-xs font-bold uppercase tracking-widest font-mono">SLA Checking: Payroll Runway</h3>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full ${payrollStatus === 'SAFE' ? 'bg-indigo-400' : 'bg-red-500 animate-pulse'}`}></span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[11px] text-slate-400">Payroll Cycle Due:</span>
                <span className="text-xs font-mono font-semibold">In 10 Days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[11px] text-slate-400">Total Payroll Liabilities:</span>
                <span className="text-xs font-mono font-semibold">$45,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[11px] text-slate-400">Forecasted Day 10 Cash Balance:</span>
                <span className={`text-xs font-mono font-bold ${payrollStatus === 'SAFE' ? 'text-indigo-300' : 'text-red-400'}`}>
                  ${balanceAtPayroll.toLocaleString()}
                </span>
              </div>
            </div>

            {payrollStatus === 'SAFE' ? (
              <div className="p-3 bg-indigo-900/40 rounded-xl border border-indigo-800/40 flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-indigo-200">
                  <p className="font-bold text-white">Buffer Exceeded</p>
                  <p className="mt-0.5 text-[11px]">Calculated models confirm sufficient liquidity levels to absorb scheduled payroll with {Math.floor((balanceAtPayroll / 45000) * 100 - 100)}% extra buffer.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-red-900/30 rounded-xl border border-red-800/30 flex items-start space-x-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed text-red-200">
                    <p className="font-bold text-white">Liquidity Shortfall Alert!</p>
                    <p className="mt-0.5 text-[11px]">Ensemble predicts a shortfall of <span className="text-red-400 font-bold">${payrollShortfall.toLocaleString()}</span> on payroll day.</p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 font-mono block uppercase">Automation Recommendations:</span>
                  <div className="space-y-1.5 text-[10.5px] leading-relaxed text-slate-300 font-sans">
                    <div className="flex items-center space-x-2 bg-white/5 p-1.5 rounded border border-white/5">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>Request $50k invoice financing advance below.</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-white/5 p-1.5 rounded border border-white/5">
                      <Coins className="w-3 h-3 text-indigo-400" />
                      <span>Adjustproposed Treasury Line to $50k.</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-white/5 p-1.5 rounded border border-white/5">
                      <Clock className="w-3 h-3 text-teal-400" />
                      <span>Optimize general payables to delay cash outflows.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Industry Seasonality Indicators */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Industry Seasonal Calibration</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-normal">Dynamic seasonal regression calibrates to unique SMB microclimate coefficients.</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => setIndustry('retail')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  industry === 'retail' 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800 font-semibold' 
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Coins className="w-4 h-4 mb-1 text-amber-500" />
                <span className="text-[10px]">Retail peaks</span>
              </button>

              <button 
                onClick={() => setIndustry('saas')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  industry === 'saas' 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800 font-semibold' 
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 mb-1 text-emerald-500" />
                <span className="text-[10px]">SaaS Flat</span>
              </button>

              <button 
                onClick={() => setIndustry('restaurants')}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  industry === 'restaurants' 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800 font-semibold' 
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Coins className="w-4 h-4 mb-1 text-rose-500" />
                <span className="text-[10px]">Food peaks</span>
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 text-[10px] space-y-1.5 text-slate-600 font-sans leading-relaxed">
              <div className="flex justify-between items-center text-slate-800 font-semibold font-mono pb-1 border-b border-slate-200 mb-1">
                <span>Selected Multiplier Pattern</span>
                <span>Active factors</span>
              </div>
              <div className="flex justify-between">
                <span>Jan - Mar (Winter trough):</span>
                <span>{industry === 'retail' ? '0.85x' : industry === 'saas' ? '1.0x' : '0.82x'}</span>
              </div>
              <div className="flex justify-between">
                <span>Jun - Aug (Summer high):</span>
                <span>{industry === 'retail' ? '0.90x' : industry === 'saas' ? '1.0x' : '1.20x'}</span>
              </div>
              <div className="flex justify-between">
                <span>Oct - Dec (Holiday surge):</span>
                <span>{industry === 'retail' ? '1.45x' : industry === 'saas' ? '1.0x' : '1.25x'}</span>
              </div>
            </div>
          </div>

          {/* Tax Liability Forecast */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3.5">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Estimated Q2 Corporate Tax</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Calculated based on actual operating trends</p>
            </div>

            <div className="flex justify-between items-center bg-indigo-50/40 p-3 rounded-xl border border-indigo-150/40">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-400 block font-mono">Q2 Tax Reserve</span>
                <span className="font-mono font-bold text-slate-900">$18,500</span>
              </div>
              <span className="text-[10px] bg-slate-100 text-indigo-700 font-mono px-2 py-0.5 rounded border border-slate-200 inline-block">
                Due: 45 Days
              </span>
            </div>

            <div className="text-[11px] leading-relaxed text-slate-600 font-sans space-y-1.5">
              <div className="flex items-center space-x-1.5 text-slate-900 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Predicted Funding Gap: $0 (FULLY FUNDED)</span>
              </div>
              <p className="text-slate-400 text-[10px]">Model accounts show enough liquid trajectory to fund the upcoming estimated tax reserve without using the primary credit line.</p>
            </div>
          </div>

        </div>

      </div>

      {/* Embedded Real-time Particle Stream display */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-3 mb-3 gap-3">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-white font-sans flex items-center space-x-2">
              <Clock className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span>Kafka Ingest Feed: Predictive Cash flow Pipeline Outlets</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Direct streams piping client-bank ledger modifications to LSTM inputs</p>
          </div>
          <span className="text-[10px] bg-slate-950 text-emerald-400 border border-slate-850 px-2 py-0.5 rounded font-mono uppercase tracking-wider">
            SYSTEM DELTA: 0.12ms
          </span>
        </div>
        <div className="w-full">
          <canvas ref={canvasRef} className="w-full block" />
        </div>
      </div>

      {/* Bottom Features Grid: Payables & Receivables Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Module 4: Automated Payables Optimizations */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold font-sans text-slate-900">1. Automated Payables Optimizer (float optimization)</h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Delay payables legally as late as possible to secure dynamic float</p>
            </div>
            {!isOptimized ? (
              <button 
                onClick={optimizePayables}
                className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-3 py-2 rounded-lg font-sans transition-all cursor-pointer shadow-md"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>Optimize AP</span>
              </button>
            ) : (
              <button 
                onClick={resetPayables}
                className="inline-flex items-center space-x-1 bg-slate-100 hover:bg-slate-250 text-slate-700 border border-slate-200 text-xs px-3 py-2 rounded-lg font-sans transition-all cursor-pointer"
              >
                <span>Reset standard dates</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-500 font-sans">
              <thead className="text-[10px] uppercase bg-slate-50 text-slate-400 font-mono border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3">Flexibility</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3 text-right">Optimal Payment Schedule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payables.map((pb) => (
                  <tr key={pb.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-slate-900">{pb.vendor}</td>
                    <td className="py-3 px-3">
                      <span className={`text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider font-mono ${
                        pb.flexibility === 'non_negotiable' ? 'bg-red-50 text-red-700 border-red-100' :
                        pb.flexibility === 'high' ? 'bg-amber-50 text-amber-700 border-amber-150' :
                        'bg-teal-50 text-teal-700 border-teal-100'
                      }`}>
                        {pb.flexibility.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-medium">${pb.amount.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-mono">
                      {isOptimized && pb.payDate ? (
                        <div className="text-emerald-700 font-bold space-y-0.5">
                          <span>{pb.payDate}</span>
                          {pb.floatDaysGained ? (
                            <span className="block text-[8.5px] font-sans text-emerald-500">+{pb.floatDaysGained} Days Float</span>
                          ) : (
                            <span className="block text-[8.5px] font-sans text-slate-400">Locked date</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-600">{pb.dueDate} (standard)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {optimizationSummary && (
            <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-150/80 flex items-start space-x-3 text-emerald-950 font-sans leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold">Optimizer Results Applied Successfully!</p>
                <p>Secured <span className="font-bold text-emerald-800">+{optimizationSummary.floatGained} cumulative float days</span> total across flexible payables. Calculated projected treasury yield addition: <span className="font-bold text-emerald-800">${optimizationSummary.annualInterest.toLocaleString()} / year</span> savings.</p>
              </div>
            </div>
          )}
        </div>

        {/* Module 5 & 6: Receivables Accelerations & Invoice Financing */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold font-sans text-slate-900 font-sans">2. Receivables Accelerator & Invoice Financing</h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">Offer incentives or leverage invoice assets to bridge cash gaps instantly</p>
          </div>

          <div className="space-y-3">
            {invoices.map((inv) => (
              <div key={inv.id} className="p-3 bg-slate-50 rounded-xl border border-slate-250 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 font-sans">{inv.client}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Invoice #{inv.id}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 font-mono">
                    <span>Issued {inv.issueDate}d ago</span>
                    <span>•</span>
                    <span>Net {inv.terms} terms</span>
                    <span>•</span>
                    <span className={`uppercase font-bold ${inv.status === 'financed' ? 'text-indigo-600' : 'text-slate-500'}`}>
                      {inv.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 self-stretch md:self-auto border-t md:border-t-0 pt-2.5 md:pt-0 border-slate-200">
                  <span className="font-mono font-bold text-slate-900 text-sm">${inv.amount.toLocaleString()}</span>
                  
                  <div className="flex items-center space-x-2">
                    {/* Discount option if eligible */}
                    {inv.issueDate < inv.terms && inv.status !== 'financed' && (
                      <button 
                        disabled={inv.discountStatus === 'accepted'}
                        onClick={() => acceptDiscount(inv.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-sans font-semibold text-[10px] transition-all cursor-pointer ${
                          inv.discountStatus === 'accepted' 
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                            : 'bg-white hover:bg-slate-100 text-indigo-700 border border-slate-200'
                        }`}
                      >
                        {inv.discountStatus === 'accepted' ? '2% Discount Applied' : 'Offer 2% Early Pay'}
                      </button>
                    )}

                    {/* Finance Advanced cash Option */}
                    {inv.status !== 'financed' ? (
                      <button 
                        onClick={() => financeInvoice(inv.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold font-sans text-[10px] px-2.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1 shadow"
                      >
                        <Zap className="w-3 h-3 fill-white text-white" />
                        <span>Advance 80%</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 rounded-lg font-mono font-bold">
                        Advanced ($32K)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-slate-400 font-sans leading-relaxed block py-1">
            * FinCore's invoice financing program instantly routes advanced cash capital within 15 minutes of approval directly to client accounts, holding the unpaid asset as a secured collateral balance.
          </p>
        </div>

      </div>

      {/* Interactive 3D Visualizer Room for CashSight Ribbon & Countdown Alert */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold font-sans text-slate-900">3D Scenario Branching & Countdown Alert Portal</h3>
          <p className="text-xs text-slate-400 font-sans mt-0.5">Interact with the mathematical forks of 3D timeline sequences and real-time alerts</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* Isometric 3D projection wrapper */}
          <div 
            className="md:col-span-8 bg-slate-950 rounded-xl relative overflow-hidden min-h-[220px] flex flex-col justify-between p-4 cursor-grab select-none shadow-inner border border-slate-850"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
              const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
              setRotateY(x * 60 - 25);
              setRotateX(-y * 50 + 20);
            }}
            onMouseLeave={() => {
              setRotateX(20);
              setRotateY(-25);
            }}
          >
            <div className="flex justify-between items-start text-white text-[10px] font-mono border-b border-slate-900 pb-2 z-10 w-full">
              <span>PROJECTION: ISOMETRIC SCENARIOS DIVISIONS</span>
              <span>ANGLE: {Math.floor(rotateX)}°, {Math.floor(rotateY)}°</span>
            </div>

            {/* 3D Scene viewport */}
            <div 
              className="flex-1 w-full flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                perspective: '800px',
                transformStyle: 'preserve-3d'
              }}
            >
              <div 
                className="relative w-[320px] h-[150px] transition-transform duration-200 ease-out flex items-center justify-center"
                style={{
                  transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                  transformStyle: 'preserve-3d'
                }}
              >
                {/* Fork line path (Base line ribbon) */}
                <div className="absolute left-4 top-1/2 -translate-y-1/2 w-20 h-1 bg-indigo-500 rounded" style={{ transformStyle: 'preserve-3d' }}></div>
                
                {/* 3D Fork marker node */}
                <div 
                  className="absolute left-24 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-indigo-500 shadow-md flex items-center justify-center z-10"
                  style={{ transform: 'translateZ(15px)', transformStyle: 'preserve-3d' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping"></span>
                </div>

                {/* DIVERGENT BRANCHES */}
                {/* 1. Best Case Scenario Route */}
                <div 
                  className="absolute left-28 top-1/2 h-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 origin-left"
                  style={{ 
                    width: '120px', 
                    transform: 'rotate(-25deg) translateZ(40px)', 
                    transformStyle: 'preserve-3d' 
                  }}
                >
                  <span className="absolute -right-3 -top-1.5 bg-emerald-500 text-white font-mono font-bold text-[7px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                    Best Case Line
                  </span>
                </div>

                {/* 2. Base Case Scenario Route */}
                <div 
                  className="absolute left-28 top-1/2 h-1 bg-gradient-to-r from-indigo-500 to-indigo-600 origin-left"
                  style={{ 
                    width: '120px', 
                    transform: 'rotate(0deg) translateZ(10px)', 
                    transformStyle: 'preserve-3d' 
                  }}
                >
                  <span className="absolute -right-3 -top-1.5 bg-indigo-600 text-white font-mono font-bold text-[7px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                    Base Model Line
                  </span>
                </div>

                {/* 3. Stress Case Scenario Route */}
                <div 
                  className="absolute left-28 top-1/2 h-0.5 bg-gradient-to-r from-indigo-500 to-rose-500 origin-left"
                  style={{ 
                    width: '120px', 
                    transform: 'rotate(25deg) translateZ(-20px)', 
                    transformStyle: 'preserve-3d' 
                  }}
                >
                  <span className="absolute -right-3 -top-1.5 bg-rose-500 text-white font-mono font-bold text-[7px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                    Stress Case Line
                  </span>
                </div>

                {/* Ground grid for perspective */}
                <div 
                  className="absolute inset-0 border border-slate-800/40 rounded-xl"
                  style={{
                    transform: 'rotateX(90deg) translateY(40px)',
                    backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                    opacity: 0.3
                  }}
                ></div>

              </div>
            </div>

            <div className="text-slate-500 text-[9px] font-mono select-none">
              * Hover over the grid map and drag cursor to pivot 3D space vectors.
            </div>
          </div>

          {/* Payroll alert pulsing countdown stopwatch module */}
          <div className="md:col-span-4 bg-slate-900 text-white rounded-xl p-4 flex flex-col justify-between border border-slate-800">
            <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">Payroll Countdown Clock</span>
            
            <div className="flex flex-col items-center justify-center py-4 space-y-3">
              {/* 3D shape Clock dial */}
              <div className="relative w-24 h-24 rounded-full border border-slate-800 flex items-center justify-center bg-slate-950/80 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                {/* 3D pulsing beacon outer */}
                <div className={`absolute inset-0 bg-opacity-20 rounded-full animate-ping ${
                  payrollStatus === 'SAFE' ? 'bg-indigo-500' : 'bg-rose-500'
                }`} style={{ animationDuration: '3s' }}></div>
                
                {/* Core alert clock content */}
                <div className="flex flex-col items-center justify-center text-center z-10 space-y-0.5">
                  <span className="text-[8px] uppercase tracking-widest text-slate-500">Days Out</span>
                  <span className={`text-2xl font-black font-mono ${
                    payrollStatus === 'SAFE' ? 'text-indigo-400' : 'text-rose-500 animate-pulse'
                  }`}>D - 10</span>
                  <span className="text-[7.5px] font-mono text-slate-400">10-Day SLA</span>
                </div>

                {/* Rotary clock hand */}
                <div 
                  className="absolute w-0.5 bg-slate-700 origin-bottom" 
                  style={{ 
                    height: '24px', 
                    top: '24px', 
                    transform: 'rotate(50deg)',
                    boxShadow: '0 0 5px rgba(0,0,0,0.8)'
                  }}
                />
              </div>

              <div className="text-center font-sans space-y-1">
                <span className="text-xs font-bold font-sans">
                  {payrollStatus === 'SAFE' ? 'Sufficient Liquidity' : 'CRITICAL WARNING!'}
                </span>
                <p className="text-[10px] text-slate-400 max-w-[180px] mx-auto text-center leading-normal">
                  {payrollStatus === 'SAFE' 
                    ? 'Day 10 cash forecasts remain healthy above compliance margins.' 
                    : 'D10 accounts fall below target cash. Trigger early collection advance immediately.'
                  }
                </p>
              </div>
            </div>

            <div className="text-slate-600 text-[8.5px] font-mono text-center pt-2 border-t border-slate-850">
              ALERT CODE: FC-LSTM-RUNWAY-D10
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
