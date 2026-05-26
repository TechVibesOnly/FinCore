import React, { ReactNode, Suspense, useState } from 'react';
import { 
  Building2, 
  Percent, 
  TrendingUp, 
  Cpu, 
  Sparkles, 
  Layers, 
  HelpCircle, 
  User, 
  Bell, 
  Search, 
  ChevronRight,
  Menu,
  ShieldCheck,
  Settings,
  HelpCircleIcon,
  LogOut
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeSection?: string;
  onNavigate?: (section: string) => void;
}

// 1. Sleek Sidebar Component
export function Sidebar({ activeSection = 'banking', onNavigate }: { activeSection?: string; onNavigate?: (s: string) => void }) {
  const menuItems = [
    { id: 'banking', label: 'Treasury & FDIC Bank', icon: Building2 },
    { id: 'credit', label: 'CreditIQ Score & Pricing', icon: Percent },
    { id: 'forecasting', label: 'CashFlow Forecasting', icon: TrendingUp },
    { id: 'embedded', label: 'Embedded Finance SDK', icon: Cpu },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between text-slate-300 select-none h-full h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="h-9 w-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/30">
            <span className="font-mono text-white text-lg font-bold">FC</span>
          </div>
          <div>
            <span className="text-white font-bold font-sans tracking-tight text-sm block">FinCore Corporate</span>
            <span className="text-[10px] text-slate-500 font-mono">v5.2 ACTIVE</span>
          </div>
        </div>

        {/* Navigation items */}
        <div className="p-4 space-y-1.5">
          <span className="block text-[10px] text-slate-500 font-mono tracking-wider uppercase px-3 mb-2">Core Modules</span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate?.(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium font-sans transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-slate-800 text-white shadow-inner border border-slate-700/50' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* User settings status row */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="h-8 w-8 rounded-full bg-slate-850 border border-slate-750 flex items-center justify-center text-white text-xs font-bold">
            TS
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">Tanya Singh</p>
            <p className="text-[10px] text-slate-500 font-mono truncate">Admin • USA</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 font-sans">
          <button className="flex items-center justify-center gap-1.5 py-1.5 hover:text-white rounded hover:bg-slate-800/30 transition-all cursor-pointer">
            <Settings className="w-3 h-3" />
            <span>Settings</span>
          </button>
          <button className="flex items-center justify-center gap-1.5 py-1.5 hover:text-white rounded hover:bg-slate-800/30 transition-all cursor-pointer">
            <LogOut className="w-3 h-3 text-rose-400" />
            <span className="text-rose-400">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

// 2. Premium TopNav Component
export function TopNav() {
  return (
    <header className="h-[64px] bg-white border-b border-slate-200/80 px-6 flex items-center justify-between select-none">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search transactions, accounts..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.8 focus:outline-none focus:border-indigo-500 font-sans"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Status indicator */}
        <div className="items-center gap-1.5 hidden sm:flex bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] font-mono text-slate-600 font-bold uppercase">System: OPERATIONAL</span>
        </div>

        {/* Notifications and help buttons */}
        <button className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-center border border-slate-200/60 cursor-pointer relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
        </button>

        <button className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-center border border-slate-200/60 cursor-pointer">
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}

// 3. Simple elegant Loading skeleton
export function LoadingSkeleton() {
  return (
    <div className="space-y-4 w-full animate-pulse">
      <div className="h-12 bg-slate-200 rounded-2xl w-2/3"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-44 bg-slate-200 rounded-2xl"></div>
        <div className="h-44 bg-slate-200 rounded-2xl"></div>
        <div className="h-44 bg-slate-200 rounded-2xl"></div>
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl w-full"></div>
    </div>
  );
}

// 4. Primary Dashboard Layout Wrapper
export function DashboardLayout({ children }: { children: ReactNode }) {
  // Simple state to hold inside wrapper if needed
  const [activeSection, setActiveSection] = useState('banking');

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden" id="dashboard-layout-root">
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-auto bg-slate-50/50">
          <div className="max-w-7xl mx-auto p-6">
            <Suspense fallback={<LoadingSkeleton />}>
              {children}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
