import React, { useState } from 'react';
import { ActiveTab } from './types';
import Header from './components/Header';
import SystemTopology from './components/SystemTopology';
import SequenceWalkthrough from './components/SequenceWalkthrough';
import DatabaseExplorer from './components/DatabaseExplorer';
import ApiPlayground from './components/ApiPlayground';
import ScaleSimulator from './components/ScaleSimulator';
import SecurityCompliance from './components/SecurityCompliance';
import RiskMatrix from './components/RiskMatrix';
import InfrastructureCode from './components/InfrastructureCode';
import FinCoreBankHub from './components/FinCoreBankHub';
import FinCoreCreditEngine from './components/FinCoreCreditEngine';
import FinCoreCashSight from './components/FinCoreCashSight';
import FinCoreEmbeddedFinance from './components/FinCoreEmbeddedFinance';
import PartnerDashboard from './components/PartnerDashboard';
import FinCore3DSpace from './components/FinCore3DSpace';
import { 
  Network, 
  MapPin, 
  Cpu, 
  GitFork, 
  Database, 
  Terminal, 
  Activity, 
  Lock, 
  ShieldCheck, 
  AlertOctagon, 
  Layers,
  ArrowRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const containerVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
    exit: { opacity: 0, y: -12, transition: { duration: 0.15 } }
  };

  const asciiTopology = `
                            [ GLOBAL ENTERPRISE EDGE WAN ]
                                          |
                              (Cloudflare CDN / DNS)
                                          |
                        +-----------------+-----------------+
                        |                                   |
              [ REGION A: NORTH AMERICA ]        [ REGION B: EUROPE ]
                        |                                   |
             +----------v----------+             +----------v----------+
             |  Envoy Edge Gateway |             |  Envoy Edge Gateway |
             |     (TLS 1.3)       |             |     (TLS 1.3)       |
             +----------+----------+             +----------+----------+
                        |                                   |
                  ( mTLS Mesh )                       ( mTLS Mesh )
                        |                                   |
             +----------v----------+             +----------v----------+
             |  Auth & IAM (OPA)   |             |  Auth & IAM (OPA)   |
             +----------+----------+             +----------+----------+
                        |                                   |
       +----------------+----------------+                  |
       |                                 |                  |
+------v--------+                 +------v--------+   +------v--------+
| Double-Entry  |                 | Credit Scoring|   | Forecasting   |
| Ledger Engine |                 | Evaluation Engine | Engine        |
+------#--------+                 +------#--------+   +------#--------+
       # (CDC)                           # (CDC)             # (CDC)
       #                                 #                   #
+------v---------------------------------v-------------------v--------+
|                      Unified Kafka Message Broker Stream                     |
+----------------------------------------#----------------------------+
                                         # (CDC Consumer Feed)
                                +--------v--------+
                                |  ClickHouse OLAP|
                                |  (Analytics)    |
                                +-----------------+
`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans selection:bg-indigo-600/10 selection:text-indigo-900">
      <div className="w-full">
        {/* Header Console */}
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Primary Main Content Stage */}
        <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-8"
            >
              {/* TAB 1: ARCH SUMMARY OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8" id="overview-tab">
                  {/* Executive summary banner card */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                      <div className="space-y-4 max-w-4xl">
                        <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-150 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider font-sans">
                          <Layers className="w-3.5 h-3.5" />
                          <span>Financial Operating OS Specification</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold font-sans text-slate-900 tracking-tight leading-tight">
                          The Architecture of FinCore Platform
                        </h2>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed font-sans">
                          FinCore Platform represents the ultimate, highly available financial OS operating under strict compliance globally. Tailored to scale to 4.2M SMB transactions safely (with cost per transaction targeted below $0.02), this complete blueprint provides a deep architectural walkthrough of its microservices boundaries, transaction pipelines, sharded entities, and zero-trust authentication matrices.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-white min-w-[220px]">
                        <span className="block text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-2.5">Global Scale Targets</span>
                        <div className="space-y-2 font-sans text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Target SMBs</span>
                            <span className="font-semibold text-teal-400">4.2M Users</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Revenue (Y5)</span>
                            <span className="font-semibold text-emerald-400">$4.8B / Yr</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Lending Book</span>
                            <span className="font-semibold text-indigo-400">$11B Book</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Jurisdictions</span>
                            <span className="font-semibold text-slate-100">40+ Regions</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ASCII Diagram Visual */}
                  <div className="bg-slate-950 rounded-2xl border border-slate-850 p-6 md:p-8 shadow-xl text-white">
                    <div className="border-b border-slate-850 pb-4 mb-4 flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold font-sans text-slate-100">Global Microservices Topology (Section 1)</h3>
                        <p className="text-xs text-slate-400 font-sans mt-0.5">Strict double-entry boundaries, mTLS routing pools, and event-driven logging pipelines.</p>
                      </div>
                      <span className="text-[10px] bg-slate-900 text-indigo-400 font-mono px-2 py-0.5 border border-slate-800 rounded">
                        ASCII Art Standard
                      </span>
                    </div>

                    <pre className="font-mono text-[10.5px] leading-tight text-indigo-300 md:text-xs overflow-x-auto block py-2.5 bg-slate-950/50 rounded-xl max-w-full">
                      {asciiTopology}
                    </pre>
                  </div>

                  {/* Highlights Grid of specs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-2.5">
                      <span className="text-[10px] font-mono text-indigo-600 uppercase tracking-widest block font-bold">1. Microservices boundaries</span>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        Fincore separates ledger writes and credit models. API entrypoint terminates securely at <span className="font-semibold text-slate-700">Envoy Edge Gateway</span> proxying internally using strict, low-overhead gRPC protocol formats.
                      </p>
                      <button 
                        onClick={() => setActiveTab('services')}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-850 flex items-center space-x-1 font-sans cursor-pointer pt-1"
                      >
                        <span>Explore Topology</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-2.5">
                      <span className="text-[10px] font-mono text-teal-600 uppercase tracking-widest block font-bold">2. Local Data Sharding</span>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        Addresses strict cross-border localization laws (GDPR, BaFin, SEC) using geographical PostgreSQL partitions that lock localized client data within physical regional borders.
                      </p>
                      <button 
                        onClick={() => setActiveTab('database')}
                        className="text-xs font-semibold text-teal-600 hover:text-teal-850 flex items-center space-x-1 font-sans cursor-pointer pt-1"
                      >
                        <span>View SQL Schema</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-2.5">
                      <span className="text-[10px] font-mono text-emerald-600 uppercase tracking-widest block font-bold">3. Cost SLA boundaries</span>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        Employs pre-emptible processing, automated HPA bounds, and warm Redis caches to push transactional execution costing limits to sub-penny levels (&lt; $0.02/tx).
                      </p>
                      <button 
                        onClick={() => setActiveTab('simulator')}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1 font-sans cursor-pointer pt-1"
                      >
                        <span>Test Scaling sliders</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: PARTNER PORTAL / DASHBOARD */}
              {activeTab === 'partner' && (
                <PartnerDashboard />
              )}

              {/* TAB: 3D ANIMATION PORTAL */}
              {activeTab === 'vis3d' && (
                <FinCore3DSpace />
              )}

              {/* TAB: BANKING & FDIC HUB */}
              {activeTab === 'banking' && (
                <FinCoreBankHub />
              )}

              {/* TAB: CREDITIQ SCORING ENGINE */}
              {activeTab === 'credit' && (
                <FinCoreCreditEngine />
              )}

              {/* TAB: CASHSIGHT FORECAST ENG */}
              {activeTab === 'cashsight' && (
                <FinCoreCashSight />
              )}

              {/* TAB: EMBEDDED FINANCE SDK */}
              {activeTab === 'embedded' && (
                <FinCoreEmbeddedFinance />
              )}

              {/* TAB 2: SYSTEM TOPOLOGY */}
              {activeTab === 'services' && (
                <SystemTopology />
              )}

              {/* TAB 3: DATA FLOW SEQUENCE */}
              {activeTab === 'flows' && (
                <SequenceWalkthrough />
              )}

              {/* TAB 4: DATABASE SCHEMAS */}
              {activeTab === 'database' && (
                <DatabaseExplorer />
              )}

              {/* TAB 5: DEVELOPER API CONTRACTS */}
              {activeTab === 'api' && (
                <ApiPlayground />
              )}

              {/* TAB 6: SCALE SIMULATOR SECTION */}
              {activeTab === 'simulator' && (
                <ScaleSimulator />
              )}

              {/* TAB 7: INFRASTRUCTURE CODE CODEBASE */}
              {activeTab === 'infrastructure' && (
                <InfrastructureCode />
              )}

              {/* TAB 8: SECURITY ARCH */}
              {activeTab === 'security' && (
                <SecurityCompliance />
              )}

              {/* TAB 9: COMPLIANCE MATRIX (Merges with active Security block but offers dedicated focus) */}
              {activeTab === 'compliance' && (
                <SecurityCompliance />
              )}

              {/* TAB 10: ARCH RISKS MATRIX */}
              {activeTab === 'risks' && (
                <RiskMatrix />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Sub-Footer shortcuts ribbon */}
      <footer className="w-full bg-white border-t border-slate-200 mt-16 font-sans">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            <span className="font-mono text-slate-600">FinCore Technical System Board Blueprint</span>
          </div>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setActiveTab('infrastructure')} className="hover:text-indigo-600 transition-colors cursor-pointer">Kubernetes & IaC blue-print</button>
            <span>•</span>
            <button onClick={() => setActiveTab('risks')} className="hover:text-indigo-600 transition-colors cursor-pointer">Risk mitigations matrix</button>
            <span>•</span>
            <span className="font-mono text-slate-500">Local Environment Time Context: 2026-05-25</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
