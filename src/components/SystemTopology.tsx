import React, { useState } from 'react';
import { MICROSERVICES } from '../data/architectureData';
import { Microservice } from '../types';
import { 
  ArrowRight, 
  Cpu, 
  Database, 
  Layers, 
  GitCommit, 
  Zap, 
  Activity, 
  RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SystemTopologyProps {
  onSelectService?: (service: Microservice) => void;
}

export default function SystemTopology({ onSelectService }: SystemTopologyProps) {
  const [selectedService, setSelectedService] = useState<Microservice>(MICROSERVICES[2]); // Default to double-entry ledger

  const getCategoryColor = (cat: string) => {
    switch(cat) {
      case 'gateway': return 'border-orange-500/35 bg-orange-50/50 text-orange-950';
      case 'api': return 'border-indigo-500/35 bg-indigo-50/50 text-indigo-950';
      case 'core': return 'border-teal-500/35 bg-teal-50/50 text-teal-950';
      case 'data': return 'border-pink-500/35 bg-pink-50/50 text-pink-950';
      default: return 'border-slate-300 bg-slate-50 text-slate-800';
    }
  };

  const getBadgeColor = (cat: string) => {
    switch(cat) {
      case 'gateway': return 'bg-orange-100 text-orange-700';
      case 'api': return 'bg-indigo-100 text-indigo-700';
      case 'core': return 'bg-teal-100 text-teal-700';
      case 'data': return 'bg-pink-100 text-pink-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="system-topology-wrapper">
      {/* Topology Map Graph Column */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans">Interactive Services Topology</h3>
              <p className="text-xs text-slate-500 mt-0.5 font-sans">Click on any core container or database to trace its system boundaries, P99 SLAs, and dependency trees.</p>
            </div>
            <span className="flex items-center space-x-1.5 text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono border border-slate-200">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>STATE ACTIVE</span>
            </span>
          </div>

          {/* Interactive Flow Grid */}
          <div className="relative mt-8 min-h-[380px] border border-dashed border-slate-200 rounded-xl bg-slate-50/50 p-6 flex flex-col justify-between overflow-x-auto">
            
            {/* Layer 1: Ingress & Gateways */}
            <div className="mb-6">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2.5">Ingress Layer (Edge & Security)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MICROSERVICES.filter(m => m.category === 'gateway' || m.id === 'auth-service').map((service) => {
                  const isSelected = selectedService.id === service.id;
                  return (
                    <button
                      key={service.id}
                      id={`node-${service.id}`}
                      onClick={() => setSelectedService(service)}
                      className={`text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/10 shadow-md' 
                          : 'hover:border-slate-300 hover:bg-white bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-slate-800">{service.name}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase ${getBadgeColor(service.category)}`}>
                          {service.category}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>P99: {service.p99Latency}</span>
                        <span>Max TPS: {service.tpsLimit.toLocaleString()}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Connecting lines spacer (Visuals handled elegantly via SVG backgrounds or text indicators) */}
            <div className="flex justify-center my-1.5 text-slate-300">
              <ArrowRight className="w-4 h-4 transform rotate-90" />
            </div>

            {/* Layer 2: Core Processing Engines */}
            <div className="mb-6">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2.5">Distributed Processing Layer (Microservices)</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {MICROSERVICES.filter(m => m.category === 'core').map((service) => {
                  const isSelected = selectedService.id === service.id;
                  return (
                    <button
                      key={service.id}
                      id={`node-${service.id}`}
                      onClick={() => setSelectedService(service)}
                      className={`text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/10 shadow-md' 
                          : 'hover:border-slate-300 hover:bg-white bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col h-full justify-between">
                        <div>
                          <div className="flex items-start justify-between">
                            <span className="font-mono text-xs font-semibold text-slate-800 leading-tight">{service.name.replace('Dynamic ', '')}</span>
                          </div>
                          <span className={`inline-block mt-1 text-[9px] font-mono px-1.5 py-0.5 rounded uppercase ${getBadgeColor(service.category)}`}>
                            {service.category}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-100">
                          <span>{service.p99Latency}</span>
                          <span className="text-slate-500">TPS: {service.tpsLimit.toLocaleString()}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Connecting lines spacer */}
            <div className="flex justify-center my-1.5 text-slate-300">
              <ArrowRight className="w-4 h-4 transform rotate-90" />
            </div>

            {/* Layer 3: Event Broker & Ledger Ledger Tier */}
            <div>
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-2.5">Unified Data Broker & Storage Ledger Tier</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MICROSERVICES.filter(m => m.category === 'data' || m.id === 'embedded-partner').map((service) => {
                  const isSelected = selectedService.id === service.id;
                  return (
                    <button
                      key={service.id}
                      id={`node-${service.id}`}
                      onClick={() => setSelectedService(service)}
                      className={`text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-white ring-2 ring-indigo-600/10 shadow-md' 
                          : 'hover:border-slate-300 hover:bg-white bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-slate-800">{service.name}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase ${getBadgeColor(service.category)}`}>
                          {service.category}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>Cluster Nodes: {service.replicaCount.min}-{service.replicaCount.max}</span>
                        <span>{service.p99Latency}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Trace Info */}
        <div className="mt-6 p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between border border-slate-800">
          <div className="flex items-center space-x-3">
            <Layers className="w-4 h-4 text-indigo-400" />
            <div>
              <span className="block text-[9px] text-slate-400 font-mono uppercase tracking-widest">Active System Routing Key</span>
              <span className="font-mono text-xs font-medium text-slate-200">
                {selectedService.name} → [{selectedService.dependencies.join(', ') || 'No Downstream External dependencies'}]
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono text-indigo-400 px-2 py-0.5 h-max border border-indigo-500/20 rounded bg-indigo-500/5">
            gRPC Enabled
          </span>
        </div>
      </div>

      {/* Service Details Detail Sidebar */}
      <div className="lg:col-span-5 flex flex-col gap-6" id="service-details-panel">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex-1">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${getBadgeColor(selectedService.category)}`}>
                {selectedService.category} Tier service
              </span>
              <h4 className="text-lg font-bold font-sans text-slate-900 mt-1.5 leading-tight">{selectedService.name}</h4>
              <p className="text-xs text-slate-500 font-mono mt-0.5">Physical Namespace: <span className="text-indigo-600">fincore-prod-{selectedService.id}</span></p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {/* Core Responsibility */}
            <div>
              <span className="text-xs font-semibold font-sans text-slate-700 block">Core Responsibility</span>
              <p className="text-xs text-slate-600 leading-relaxed mt-1 font-sans bg-slate-50 p-3 rounded-lg border border-slate-100">
                {selectedService.responsibility}
              </p>
            </div>

            {/* Core Tech Stack */}
            <div>
              <span className="text-xs font-semibold font-sans text-slate-700 block mb-2">Service Tech Environment</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedService.techStack.map((tech) => (
                  <span key={tech} className="bg-slate-100 text-slate-800 font-mono text-[10px] px-2.5 py-1 rounded border border-slate-250">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Scale boundaries */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Scale Out Trigger</span>
                <span className="font-sans text-xs text-slate-800 font-medium block mt-1 leading-snug">
                  {selectedService.scalingTrigger}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">HPA Container Bounds</span>
                <span className="font-sans text-xs text-indigo-700 font-medium block mt-1">
                  Min: <span className="font-mono">{selectedService.replicaCount.min} pods</span> / Max: <span className="font-mono">{selectedService.replicaCount.max} pods</span>
                </span>
              </div>
            </div>

            {/* SLAs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">P99 SLA Limit</span>
                <span className="font-mono text-sm font-semibold text-slate-800 block mt-0.5">
                  &lt; {selectedService.p99Latency}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">TPS Saturation Point</span>
                <span className="font-mono text-sm font-semibold text-slate-800 block mt-0.5">
                  {selectedService.tpsLimit.toLocaleString()} / sec
                </span>
              </div>
            </div>

            {/* Hardcoded system dependencies */}
            <div>
              <span className="text-xs font-semibold font-sans text-slate-700 block mb-2">Direct Outbound Connections</span>
              {selectedService.dependencies.length > 0 ? (
                <div className="space-y-1.5">
                  {selectedService.dependencies.map((depId) => {
                    const depObj = MICROSERVICES.find(m => m.id === depId);
                    return (
                      <div key={depId} className="flex items-center justify-between p-2 rounded bg-slate-50/80 border border-slate-100 text-xs font-sans text-slate-700">
                        <div className="flex items-center space-x-2">
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                          <span className="font-medium">{depObj?.name || depId}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">gRPC mTLS</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No external microservice dependencies. Autonomous operations boundary.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
