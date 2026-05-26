import React, { useState } from 'react';
import { DATA_FLOWS } from '../data/architectureData';
import { DataFlow, RouteStep } from '../types';
import { 
  ArrowRight, 
  Layers, 
  Terminal, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  ChevronDown,
  Clock,
  ExternalLink,
  Code
} from 'lucide-react';

export default function SequenceWalkthrough() {
  const [selectedFlow, setSelectedFlow] = useState<DataFlow>(DATA_FLOWS[1]); // Default to real-time transaction ledger flow
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const getProtocolBadge = (proto: string) => {
    switch(proto) {
      case 'HTTPS': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'gRPC': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'Kafka': return 'bg-pink-100 text-pink-700 border-pink-200';
      case 'REST': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'WebSocket': return 'bg-teal-100 text-teal-700 border-teal-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="sequence-walkthrough-panel">
      {/* Selector and Metadata Column */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans mb-3">Critical Architectural Flows</h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-sans">
            Validate the exact data transitions, transaction boundaries, and network models routing across FinCore systems.
          </p>
          
          <div className="space-y-2">
            {DATA_FLOWS.map((flow) => {
              const isSelected = selectedFlow.id === flow.id;
              return (
                <button
                  key={flow.id}
                  id={`flow-btn-${flow.id}`}
                  onClick={() => {
                    setSelectedFlow(flow);
                    setActiveStep(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-600 bg-indigo-50/30 font-medium text-slate-900 group shadow-sm' 
                      : 'border-slate-200 hover:border-slate-350 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold tracking-tight block">{flow.title}</span>
                    <ChevronRight className={`w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform ${isSelected ? 'text-indigo-600' : ''}`} />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed font-normal">
                    {flow.description}
                  </p>
                  <div className="mt-2.5 flex items-center space-x-2 text-[9px] font-mono text-slate-400">
                    <span>{flow.steps.length} Steps</span>
                    <span>•</span>
                    <span>Async/Sync Mixed</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Service Intersections */}
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 shadow-inner">
          <div className="flex items-center space-x-2 mb-3">
            <span className="p-1 rounded bg-indigo-600 text-white"><Clock className="w-3.5 h-3.5" /></span>
            <span className="font-mono text-xs font-semibold text-slate-200 tracking-tight">Active Latency & Isolation</span>
          </div>
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            This flow leverages zero-trust authentication via <span className="text-indigo-400 font-mono">Envory mTLS</span> and writes transaction log updates downstream directly to Kafka topics mapped by regional localization codes.
          </p>
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-500">P99 Target SLA</span>
              <span className="text-teal-400 font-bold">
                {selectedFlow.id === 'transaction' ? '< 50ms (Ledger)' : selectedFlow.id === 'credit-scoring' ? '< 4 Minutes' : '< 120ms'}
              </span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-500">Jurisdiction Isolation</span>
              <span className="text-slate-300">Tenant-scoping enforced</span>
            </div>
          </div>
        </div>
      </div>

      {/* Steps Sequencer Output Drawer */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-6">
            <div>
              <h4 className="text-base font-bold font-sans text-slate-900 leading-tight">{selectedFlow.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{selectedFlow.description}</p>
            </div>
            <button 
              onClick={() => setActiveStep(activeStep === null ? 0 : null)}
              className="text-xs font-medium font-sans text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
            >
              {activeStep === null ? 'Simulate Step-by-Step' : 'Reset Simulation'}
            </button>
          </div>

          {/* Graphical Sequence Timeline */}
          <div className="space-y-4">
            {selectedFlow.steps.map((step, idx) => {
              const isSimActive = activeStep !== null && idx <= activeStep;
              const isCurrentSim = activeStep === idx;
              const isDetailsOpen = activeStep === idx || activeStep === null;

              return (
                <div 
                  key={step.step}
                  onClick={() => {
                    if (activeStep !== null) {
                      setActiveStep(idx);
                    }
                  }}
                  className={`p-4 rounded-xl border transition-all duration-200 ${
                    activeStep !== null && !isSimActive 
                      ? 'opacity-40 filter grayscale border-slate-100' 
                      : isCurrentSim 
                        ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-600/5 shadow-sm'
                        : 'border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 flex items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isCurrentSim 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {step.step}
                      </span>
                      <div>
                        {/* Source -> Destination arrow route */}
                        <div className="flex items-center space-x-1.5 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-slate-800">{step.from}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                          <span className="font-mono text-xs font-semibold text-indigo-600">{step.to}</span>
                        </div>
                        {/* Action details */}
                        <span className="text-xs text-slate-700 font-sans mt-1 block font-medium">
                          {step.action}
                        </span>
                      </div>
                    </div>

                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${getProtocolBadge(step.protocol)}`}>
                      {step.protocol}
                    </span>
                  </div>

                  {/* Expandable step JSON Payload */}
                  {isDetailsOpen && (
                    <div className="mt-3.5 pt-3 border-t border-slate-200/50">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1.5">
                        <span className="flex items-center space-x-1">
                          <Code className="w-3 h-3 text-indigo-500" />
                          <span>Ledger Packet Frame / Context</span>
                        </span>
                        <span>Structured JSON Payload</span>
                      </div>
                      <pre className="bg-slate-900 text-indigo-300 font-mono text-[11px] p-3 rounded-lg overflow-x-auto max-h-48 border border-slate-800 shadow-inner">
                        {step.payload}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step-by-Step interactive controller bar */}
        {activeStep !== null && (
          <div className="mt-6 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-xs font-mono text-slate-500">
              Simulation Stream: Step <span className="text-slate-800 font-semibold font-sans">{activeStep + 1}</span> of {selectedFlow.steps.length}
            </span>
            <div className="flex items-center space-x-2">
              <button 
                disabled={activeStep === 0}
                onClick={(e) => { e.stopPropagation(); setActiveStep(activeStep - 1); }}
                className="px-2.5 py-1 text-xs font-medium font-sans rounded bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 border border-slate-200 disabled:cursor-not-allowed cursor-pointer"
              >
                Previous Step
              </button>
              <button 
                disabled={activeStep === selectedFlow.steps.length - 1}
                onClick={(e) => { e.stopPropagation(); setActiveStep(activeStep + 1); }}
                className="px-2.5 py-1 text-xs font-medium font-sans rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Next Step
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
