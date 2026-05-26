import React, { useState, useEffect } from 'react';
import { Award, HelpCircle, AlertOctagon, TrendingUp, Sparkles, RefreshCw } from 'lucide-react';

interface Factor {
  name: string;
  impact: number; // positive or negative points
}

interface CreditScoreData {
  score: number;
  tier: 'tier_1' | 'tier_2' | 'tier_3' | 'tier_4';
  factors: Factor[];
  accuracy: number;
}

interface CreditScoreWidgetProps {
  smbId: string;
  initialData?: CreditScoreData;
  onRefresh?: () => void;
}

export function CreditScoreWidget({ smbId, initialData, onRefresh }: CreditScoreWidgetProps) {
  // Simulated state that works beautifully without external React Query setups
  const [creditScore, setCreditScore] = useState<CreditScoreData>(initialData || {
    score: 785,
    tier: 'tier_1',
    factors: [
      { name: 'Double-entry ledger age', impact: 45 },
      { name: 'Low revenue volatility (CV < 12%)', impact: 30 },
      { name: 'Diversified customer concentration', impact: 15 },
      { name: 'Macro economic stress index adjustment', impact: -15 }
    ],
    accuracy: 0.985
  });

  const [isRefetching, setIsRefetching] = useState(false);
  const [lastRefetched, setLastRefetched] = useState<string>(new Date().toLocaleTimeString());

  // Refetch simulation mimicking react-query refetchInterval
  useEffect(() => {
    const timer = setInterval(() => {
      triggerQuickRefetch();
    }, 45000); // refresh every 45 secs to show the live polling
    return () => clearInterval(timer);
  }, [creditScore]);

  const triggerQuickRefetch = () => {
    setIsRefetching(true);
    setTimeout(() => {
      setIsRefetching(false);
      setLastRefetched(new Date().toLocaleTimeString());
      // Slightly fluctuate score to prove live polling in the sandbox
      setCreditScore(prev => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const nextScore = Math.min(Math.max(prev.score + delta, 300), 1000);
        return {
          ...prev,
          score: nextScore,
          tier: nextScore >= 750 ? 'tier_1' : nextScore >= 650 ? 'tier_2' : nextScore >= 500 ? 'tier_3' : 'tier_4'
        };
      });
      if (onRefresh) onRefresh();
    }, 1000);
  };

  const scoreColor = creditScore.score >= 750 ? 'text-emerald-500' 
    : creditScore.score >= 650 ? 'text-indigo-500' 
    : creditScore.score >= 500 ? 'text-amber-500' 
    : 'text-rose-500';

  const strokeColor = creditScore.score >= 750 ? '#10b981' 
    : creditScore.score >= 650 ? '#6366f1' 
    : creditScore.score >= 500 ? '#f59e0b' 
    : '#f43f5e';

  const tierLabel = creditScore.tier === 'tier_1' ? 'Excellent (Tier 1 Prime)'
    : creditScore.tier === 'tier_2' ? 'Good (Tier 2 Standard)'
    : creditScore.tier === 'tier_3' ? 'Fair (Tier 3 Subprime)'
    : 'Poor' ;

  // Circular gauge calculations (r=70 means circumference is 440)
  const scorePercent = creditScore.score / 1000;
  const strokeDashoffset = 440 - (scorePercent * 440);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200" id={`credit-widget-${smbId}`}>
      {/* Title block */}
      <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-bold text-slate-800 font-sans uppercase tracking-wider">CreditIQ Score</h3>
            <span className="p-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-md text-[8px] font-mono font-bold uppercase">
              XGB-MODEL
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">Enterprise ID: {smbId}</p>
        </div>

        {/* Live status feed indicator */}
        <button 
          onClick={triggerQuickRefetch}
          disabled={isRefetching}
          className="text-[9px] font-mono bg-slate-50 border border-slate-200 hover:border-slate-350 hover:bg-slate-100/50 px-2.5 py-1 rounded-lg text-slate-550 flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-all"
        >
          <RefreshCw className={`w-3 h-3 text-indigo-505 ${isRefetching ? 'animate-spin' : ''}`} />
          <span>Synced: {lastRefetched}</span>
        </button>
      </div>
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-10">
        
        {/* Left Column: Gauge */}
        <div className="relative w-40 h-40 flex-shrink-0">
          <svg className="transform -rotate-90 w-full h-full">
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="9"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={strokeColor}
              strokeWidth="9"
              strokeDasharray="440"
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: 'stroke-dashoffset 0.8s ease-out'
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
            <p className={`text-4xl font-bold font-mono leading-none tracking-tight ${scoreColor}`}>
              {creditScore.score}
            </p>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-mono">/1000 Scale</p>
          </div>
        </div>

        {/* Right Column: Key factors List */}
        <div className="flex-1 w-full space-y-4">
          <div>
            <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Rating Tier</p>
            <p className={`text-xl font-bold font-sans ${scoreColor}`}>{tierLabel}</p>
          </div>
          
          <div className="space-y-2 border-t border-slate-50 pt-3">
            <div className="flex justify-between items-center text-[10px] text-slate-450 uppercase font-mono mb-1.5">
              <span>Risk Factor Breakdown</span>
              <span>Impact</span>
            </div>
            
            <div className="space-y-1.5">
              {creditScore.factors.map((factor, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs bg-slate-50/50 border border-slate-100 rounded-lg p-2 hover:bg-slate-100/30 transition-colors">
                  <span className="text-slate-600 font-sans font-medium">{factor.name}</span>
                  <span className={`font-mono font-bold ${factor.impact > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {factor.impact > 0 ? '+' : ''}{factor.impact} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-450">
            <span>Signal Reliability Metric</span>
            <span className="font-mono text-emerald-500 font-bold">{(creditScore.accuracy * 100).toFixed(1)}% Accuracy</span>
          </div>
        </div>

      </div>
    </div>
  );
}
