import React, { useState } from 'react';
import { RISK_ITEMS } from '../data/architectureData';
import { RiskItem } from '../types';
import { 
  AlertOctagon, 
  ShieldCheck, 
  Info, 
  Search,
  CheckCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';

export default function RiskMatrix() {
  const [selectedRisk, setSelectedRisk] = useState<RiskItem>(RISK_ITEMS[0]);

  const getSeverityBadgeColor = (severity: string) => {
    switch(severity) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200 font-bold';
      case 'High': return 'bg-orange-100 text-orange-850 border-orange-200';
      case 'Medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getProbabilityBadgeColor = (prob: string) => {
    switch(prob) {
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium': return 'bg-orange-100 text-orange-850 border-orange-200';
      case 'Low': return 'bg-slate-100 text-slate-800 border-slate-200';
      default: return 'bg-slate-100 text-slate-850 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="risk-matrix-panel">
      
      {/* Risk Selection column */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-100 mb-4">
            <div className="p-2 bg-red-50 text-red-600 border border-red-150 rounded-lg">
              <AlertOctagon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold font-sans text-slate-900 leading-tight">Architectural Risk Register</h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">Critical system failover risks and core structural mitigations.</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-sans">
            Finishes credit assessments and double-entry ledgers securely, even under network split partitions, regional outages, or adverse machine learning data drifts.
          </p>

          <div className="space-y-2">
            {RISK_ITEMS.map((risk) => {
              const isSelected = selectedRisk.id === risk.id;
              return (
                <button
                  key={risk.id}
                  id={`risk-btn-${risk.id}`}
                  onClick={() => setSelectedRisk(risk)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-red-600 bg-red-50/10 ring-2 ring-red-600/5 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-800 tracking-tight leading-snug">{risk.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase ${getSeverityBadgeColor(risk.severity)}`}>
                      Svr: {risk.severity}
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase ${getProbabilityBadgeColor(risk.probability)}`}>
                      Prob: {risk.probability}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {risk.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global SLA warning indicators */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-lg border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold font-sans text-slate-300 uppercase tracking-widest flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Operational Failover SLA bounds</span>
          </h4>
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            In the event of a physical data center split (network partitions), CockroachDB defaults to <span className="font-semibold text-indigo-400">Strict Serializable Isolation</span> parameters, refusing inconsistent writes to prevent double-spending at all costs.
          </p>
          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs font-mono text-slate-400">
            <span>RPO (Ledger Data loss)</span>
            <span className="text-white font-bold">0 Seconds (Zero Loss)</span>
          </div>
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>RTO (Ledger Recovery time)</span>
            <span className="text-white font-bold">&lt; 30 Seconds Auto-failover</span>
          </div>
        </div>
      </div>

      {/* Risk details Column */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <div className="pb-4 border-b border-slate-100">
            <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded border uppercase tracking-wider ${getSeverityBadgeColor(selectedRisk.severity)}`}>
              Severity: {selectedRisk.severity} Risk
            </span>
            <h4 className="text-lg font-bold font-sans text-slate-900 mt-2 leading-tight">{selectedRisk.title}</h4>
            <p className="text-xs text-slate-500 font-mono mt-0.5 mt-1">Classification: <span className="text-indigo-600 font-bold">{selectedRisk.category}</span></p>
          </div>

          <div className="mt-5 space-y-4 font-sans">
            
            {/* Risk Impact description */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs font-bold text-slate-700 block uppercase tracking-wider text-[10px] mb-1.5">Failure Impact Assessment</span>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedRisk.impactDescription}
              </p>
            </div>

            {/* Downstream Technical Mitigation */}
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
              <span className="text-xs font-bold text-emerald-800 block uppercase tracking-wider text-[10px] mb-2 flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Engine Mitigation Architecture</span>
              </span>
              <p className="text-xs text-slate-700 leading-relaxed font-sans">
                {selectedRisk.mitigationStrategy}
              </p>
            </div>

            {/* Matrix parameters */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Detection Time Frame</span>
                <span className="font-semibold text-slate-800 block mt-1">
                  {selectedRisk.id === 'double-spend' ? '< 50ms Real-time Intercept' : 'Continuous Cron Sweep'}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Automated Remediation</span>
                <span className="font-semibold text-slate-850 block mt-1">
                  {selectedRisk.id === 'double-spend' ? 'Distributed Fencing Lockout' : 'Shadow model fallbacks & pager alert'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
