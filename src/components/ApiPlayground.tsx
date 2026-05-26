import React, { useState } from 'react';
import { API_CONTRACTS } from '../data/architectureData';
import { ApiContract } from '../types';
import { 
  Play, 
  Terminal, 
  Layers, 
  Eye, 
  RotateCw, 
  HelpCircle,
  Copy,
  Check,
  Globe,
  Loader2
} from 'lucide-react';

export default function ApiPlayground() {
  const [selectedContract, setSelectedContract] = useState<ApiContract>(API_CONTRACTS[0]); // Default to REST transaction post
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState<string>('');
  const [simResult, setSimResult] = useState<any | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const runSimulation = () => {
    setIsSimulating(true);
    setSimResult(null);
    setSimStep('1/4 Connecting to Envoy Edge Gateway & checking mTLS...');
    
    setTimeout(() => {
      setSimStep('2/4 Querying Auth Service: Extracting scopes and parsing security claims...');
      
      setTimeout(() => {
        setSimStep('3/4 Parsing Idempotency Registry & evaluating fraud vector...');
        
        setTimeout(() => {
          setSimStep('4/4 Success! Committing to double-entry ledger & broadcasting Kafka event.');
          
          setTimeout(() => {
            setIsSimulating(false);
            setSimResult({
              statusCode: selectedContract.type === 'REST' ? 201 : selectedContract.type === 'GraphQL' ? 200 : 'CONNECTED',
              latencyMs: selectedContract.type === 'REST' ? 24 : selectedContract.type === 'GraphQL' ? 42 : 5,
              rateLimitRemaining: selectedContract.type === 'REST' ? 4992 : selectedContract.type === 'GraphQL' ? 98 : 'N/A',
              payload: selectedContract.responsePayload
            });
            setSimStep('');
          }, 400);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="api-playground-panel">
      {/* Spec Sidebar Column */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans mb-3 flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-indigo-500" />
            <span>Developer Core Contracts</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-sans">
            Validate the exact network payload interfaces required to write payments, query machine learning credit scores, and open real-time WebSocket cash projection streams.
          </p>

          <div className="space-y-2">
            {API_CONTRACTS.map((api) => {
              const isSelected = selectedContract.id === api.id;
              return (
                <button
                  key={api.id}
                  id={`api-btn-${api.id}`}
                  onClick={() => {
                    setSelectedContract(api);
                    setSimResult(null);
                    setSimStep('');
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-600/5 font-medium text-slate-900 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold tracking-tight">{api.title}</span>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono border uppercase ${
                      api.type === 'REST' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                      api.type === 'GraphQL' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                      'bg-teal-100 text-teal-700 border-teal-200'
                    }`}>
                      {api.type}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 font-mono text-[10px] text-slate-500 mt-2">
                    {api.method && <span className="font-bold text-indigo-600">{api.method}</span>}
                    <span className="truncate">{api.path}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Standard Standards */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">Engine Global Header Standards</h4>
          <div className="space-y-3 font-sans text-xs text-slate-600 leading-relaxed">
            <div className="p-2.5 bg-white rounded border border-slate-200/80">
              <span className="block font-mono font-bold text-slate-800 text-[10px]">X-Idempotency-Key</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Enforces exact-once transactions. Blocked double-spend requests evaluate immediately within 4ms without database lock strain.</p>
            </div>
            <div className="p-2.5 bg-white rounded border border-slate-200/80">
              <span className="block font-mono font-bold text-slate-800 text-[10px]">Authorization</span>
              <p className="text-[11px] text-slate-400 mt-0.5">Expects dynamic bearer token <span className="text-indigo-600 font-mono">fc-sk_live_...</span> authorizing tenant compartment scopes.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator Sandbox Console */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* API Details Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex-1">
          <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${
                  selectedContract.type === 'REST' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                  selectedContract.type === 'GraphQL' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                  'bg-teal-100 text-teal-700 border-teal-200'
                }`}>
                  {selectedContract.type} Specifications
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Rate Limits: {selectedContract.rateLimit}</span>
              </div>
              <h4 className="text-lg font-bold font-sans text-slate-900 mt-2 leading-tight">{selectedContract.title}</h4>
            </div>
          </div>

          {/* Active URL block */}
          <div className="mt-4 p-3 bg-slate-900 text-indigo-300 rounded-xl overflow-x-auto flex items-center justify-between border border-slate-850">
            <div className="flex items-center space-x-2 font-mono text-xs text-slate-200">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              {selectedContract.method && <span className="text-teal-400 font-extrabold">{selectedContract.method}</span>}
              <span className="text-slate-400 font-extrabold">https://api.fincore.io{selectedContract.path}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {/* Left Pane - Request */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold font-sans text-slate-700">Request Body / Args Query</span>
                <button 
                  onClick={() => handleCopy(selectedContract.requestPayload || '', 'req')}
                  className="p-1 text-[10px] text-indigo-600 font-sans hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  {copiedText === 'req' ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Copied Schema</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-slate-400" />
                      <span>Copy Payload</span>
                    </>
                  )}
                </button>
              </div>
              {selectedContract.requestPayload ? (
                <pre className="bg-slate-950 text-emerald-400 font-mono text-[11px] p-3.5 rounded-xl block max-h-80 overflow-y-auto border border-slate-850">
                  {selectedContract.requestPayload}
                </pre>
              ) : (
                <div className="bg-slate-50 border border-slate-200 border-dashed rounded-xl p-8 text-center text-xs text-slate-400 font-sans">
                  No request body payload required for this standard endpoint pattern.
                </div>
              )}
            </div>

            {/* Right Pane - Contract Schema Response */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold font-sans text-slate-700">Contract Response Spec</span>
                <button 
                  onClick={() => handleCopy(selectedContract.responsePayload, 'res')}
                  className="p-1 text-[10px] text-indigo-600 font-sans hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  {copiedText === 'res' ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Copied Schema</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-slate-400" />
                      <span>Copy Schema</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="bg-slate-950 text-indigo-300 font-mono text-[11px] p-3.5 rounded-xl block max-h-80 overflow-y-auto border border-slate-850">
                {selectedContract.responsePayload}
              </pre>
            </div>
          </div>

          {/* Simulate Action area */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-slate-500 font-sans">
              Test dynamic endpoint validation, JWT scope authorization, and transaction ledger routing directly in our live router sandbox.
            </p>
            <button
              onClick={runSimulation}
              disabled={isSimulating}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold font-sans hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer shadow-lg shadow-indigo-600/25"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Simulating Route Handlers...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-white" />
                  <span>Send Call to Edge Gateway</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Router Simulation Output Terminal */}
        {(isSimulating || simResult) && (
          <div className="bg-slate-950 border border-slate-800 text-white rounded-2xl p-5 md:p-6 shadow-md font-mono">
            <span className="text-[10px] text-indigo-400 uppercase tracking-widest block mb-2.5">Gateway Ingress Simulation Output</span>
            
            {isSimulating && (
              <div className="flex items-center space-x-3 py-1.5 animate-pulse text-xs text-slate-200">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                <span>{simStep}</span>
              </div>
            )}

            {simResult && !isSimulating && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-850">
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Response Code</span>
                    <span className="text-xs font-semibold text-emerald-400">{simResult.statusCode} OK</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Gateway Latency</span>
                    <span className="text-xs font-semibold text-indigo-400">{simResult.latencyMs}ms</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Rate-Limit Remaining</span>
                    <span className="text-xs font-semibold text-slate-300">{simResult.rateLimitRemaining}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Idempotency Fence</span>
                    <span className="text-xs font-semibold text-teal-400">PASSED_VALID</span>
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] text-slate-400 uppercase mb-2">Simulated JSON Output</span>
                  <pre className="bg-slate-900 border border-slate-850/80 p-3.5 rounded-lg text-emerald-300 text-[11px] max-h-56 overflow-y-auto">
                    {simResult.payload}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
