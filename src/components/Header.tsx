import React from 'react';
import { ActiveTab } from '../types';
import { 
  Network, 
  Database, 
  GitFork, 
  Terminal, 
  Activity, 
  Cpu, 
  Percent, 
  TrendingUp, 
  Lock, 
  Heart,
  ShieldCheck,
  AlertOctagon,
  Landmark,
  LayoutDashboard,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const navItems = [
    { id: 'overview', label: 'Arch Overview', icon: Network },
    { id: 'partner', label: 'Partner Portal', icon: LayoutDashboard },
    { id: 'vis3d', label: '3D Simulation Center', icon: Sparkles },
    { id: 'banking', label: 'FDIC Bank Hub', icon: Landmark },
    { id: 'credit', label: 'CreditIQ Score & Pricing', icon: Percent },
    { id: 'cashsight', label: 'CashSight Forecasting', icon: TrendingUp },
    { id: 'embedded', label: 'Embedded Finance SDK', icon: Cpu },
    { id: 'services', label: 'Topology & Services', icon: Cpu },
    { id: 'flows', label: 'Data Flow Sequencer', icon: GitFork },
    { id: 'database', label: 'Data Architecture', icon: Database },
    { id: 'api', label: 'API specifications', icon: Terminal },
    { id: 'simulator', label: 'SLA & Scale Engine', icon: Activity },
    { id: 'security', label: 'Security & mTLS', icon: Lock },
    { id: 'compliance', label: 'Compliance & Auditing', icon: ShieldCheck },
    { id: 'risks', label: 'Risk & Tradeoffs', icon: AlertOctagon },
  ] as const;

  return (
    <header className="w-full bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/30">
              <span className="font-mono text-xl font-bold tracking-wider text-white">FC</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-semibold tracking-tight font-sans text-white">FinCore Platform</h1>
                <span className="text-[10px] bg-slate-800 text-indigo-400 font-mono px-2 py-0.5 rounded border border-slate-700">v5.2-RELEASE</span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Financial Operating System for SMB Scale & Embedded Finance</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800 max-w-2xl">
            <div className="px-3 py-1.5 border-r border-slate-800 last:border-r-0">
              <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">TPS Guarantee</span>
              <span className="font-mono text-sm font-semibold text-teal-400">10,000 TPS</span>
            </div>
            <div className="px-3 py-1.5 border-r border-slate-800 last:border-r-0">
              <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">System SLA</span>
              <span className="font-mono text-sm font-semibold text-emerald-400">99.99% Uptime</span>
            </div>
            <div className="px-3 py-1.5 border-r border-slate-800 last:border-r-0">
              <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">Credit Engine</span>
              <span className="font-mono text-sm font-semibold text-indigo-400">&lt; 4 Minutes</span>
            </div>
            <div className="px-3 py-1.5 last:border-r-0">
              <span className="block text-[9px] text-slate-500 font-mono uppercase tracking-wider">Cost Limit SLA</span>
              <span className="font-mono text-sm font-semibold text-sky-400">&lt; $0.02 / Tx</span>
            </div>
          </div>
        </div>

        {/* Global Navigation Bus */}
        <div className="mt-6 -mb-4 overflow-x-auto">
          <nav className="flex space-x-1 pb-4 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-medium font-sans transition-all duration-150 cursor-pointer ${
                    isActive 
                      ? 'bg-slate-800 text-white shadow-inner border border-slate-700/50' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
