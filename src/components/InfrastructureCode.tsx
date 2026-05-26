import React, { useState } from 'react';
import { DEPLOYMENT_CONFIGS } from '../data/architectureData';
import { DeploymentConfig } from '../types';
import { 
  FileCode, 
  Terminal, 
  Layers, 
  Check, 
  Copy, 
  AlertTriangle,
  Server
} from 'lucide-react';

export default function InfrastructureCode() {
  const [selectedConfig, setSelectedConfig] = useState<DeploymentConfig>(DEPLOYMENT_CONFIGS[0]); // Default to deployment.yaml
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="infrastructure-code-panel">
      {/* File Navigator sidebar */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans mb-3 flex items-center space-x-2">
            <Server className="w-4 h-4 text-indigo-500" />
            <span>Infrastructure-as-Code Files</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-sans">
            Validate the exact orchestrating blueprints powering FinCore Multi-Region Kubernetes clusters, sharding architectures, and secure Envoy configurations.
          </p>

          <div className="space-y-2">
            {DEPLOYMENT_CONFIGS.map((config) => {
              const isSelected = selectedConfig.fileName === config.fileName;
              return (
                <button
                  key={config.fileName}
                  id={`infra-btn-${config.fileName}`}
                  onClick={() => {
                    setSelectedConfig(config);
                    setCopiedText(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-600/5 font-medium text-slate-900 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:bg-slate-555'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <FileCode className="w-4 h-4 text-slate-400" />
                    <span className="font-mono text-[11px] font-bold text-slate-800">{config.fileName}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                    <span className="uppercase">{config.language} syntax</span>
                    <span>Multi-Region Config</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Cluster Targets */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">Kubernetes Auto-Scaler Target Thresholds</h4>
          <div className="space-y-3 font-sans text-xs text-slate-600 leading-relaxed">
            <div className="p-2.5 bg-white rounded border border-slate-200/80">
              <span className="block font-semibold text-slate-800 text-[11px]">Ledger Engine CPU Thresholds</span>
              <p className="text-[11px] text-slate-500 mt-1">Automatic container expansion boots (within &lt; 20 seconds) when Average Pod CPU utilization crosses <span className="font-semibold text-indigo-600 font-mono">65%</span>.</p>
            </div>
            <div className="p-2.5 bg-white rounded border border-slate-200/80">
              <span className="block font-semibold text-slate-800 text-[11px]">Failover CDN Geo Replication</span>
              <p className="text-[11px] text-slate-500 mt-1">Cloudflare Enterprise edge targets serve assets globally in under <span className="font-semibold text-indigo-600 font-mono">15ms</span> latency bounding.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="bg-slate-950 border border-slate-850/80 rounded-2xl p-5 md:p-6 text-white shadow-xl flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-850 mb-4">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Active System Template</span>
                <span className="font-mono text-xs font-bold text-slate-200 block mt-1">
                  Blueprint: /{selectedConfig.fileName}
                </span>
              </div>

              <button
                id="btn-copy-code"
                onClick={() => handleCopy(selectedConfig.content)}
                className="p-1.5 px-3 text-xs font-medium font-sans rounded bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white transition-all flex items-center space-x-1.5 border border-slate-800 cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">Copied File</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy to Clipboard</span>
                  </>
                )}
              </button>
            </div>

            {/* Structured Pre block coding */}
            <div className="relative">
              <pre className="bg-slate-900 p-4 rounded-xl text-slate-300 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto max-h-[460px] border border-slate-850 shadow-inner">
                {selectedConfig.content}
              </pre>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-850 flex items-start space-x-3 text-[11px] text-slate-500 italic font-sans leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
            <p>
              Warning: Changing replicas, resources, or limits directly inside manual Kubernetes configurations without adjusting Horizontal Pod Autoscaler (HPA) triggers can degrade system-wide SLA limits under high burst multiplier conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
