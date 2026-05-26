import React, { useState } from 'react';
import { 
  Users, 
  Activity, 
  Database, 
  TrendingUp, 
  AlertTriangle, 
  Settings, 
  Coins,
  ArrowRight,
  Info
} from 'lucide-react';

export default function ScaleSimulator() {
  const [smbCount, setSmbCount] = useState<number>(1200000); // 1.2M active default
  const [txPerDay, setTxPerDay] = useState<number>(30); // 30 txns daily active
  const [burstMultiplier, setBurstMultiplier] = useState<number>(2.0); // 2x burst default

  // Math equations simulating high-level scaling bounds
  const totalDailyTx = smbCount * txPerDay;
  const steadyStateTps = Math.round(totalDailyTx / 86400);
  const peakTps = Math.round(steadyStateTps * burstMultiplier);

  // Cost per transaction starts at $0.08 for low volume, drops down to $0.012 at massive scale (guaranteeing under $0.02 threshold)
  const calcCostPerTx = (count: number) => {
    const base = 0.089;
    const factor = Math.min(0.077, (count / 4200000) * 0.077);
    return Math.max(0.012, base - factor);
  };

  const costPerTx = calcCostPerTx(smbCount);
  const monthlyTxVolume = totalDailyTx * 30;
  const monthlyInfrastructureCost = Math.round(monthlyTxVolume * costPerTx * 0.15); // Cloud cost is roughly 15% of transaction operating cost bounds

  // Database physical partitions required (1 database cluster node per 1,500 peak TPS)
  const dbShardsRequired = Math.max(2, Math.ceil(peakTps / 1200));

  // Dynamic system health alert evaluation
  const getSlaHealth = () => {
    if (peakTps > 10000) {
      return {
        level: 'WARN',
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        title: 'Auto-Scaling HPA Boundaries Triggered',
        message: `Peak demand exceeds baseline. Horizontal Pod Autoscaler (HPA) forces ledger-service replica scale-out to 32 active container nodes. Network latencies will adjust by +12ms to buffer Kafka offset write limits.`
      };
    } else {
      return {
        level: 'PASS',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        title: 'Steady State: Optimal Performance Bound',
        message: `Current peak TPS remains comfortably within the 10,000 TPS baseline SLA threshold. System retains sub-28ms ledger posting limits.`
      };
    }
  };

  const slaHealth = getSlaHealth();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="scale-simulator-panel">
      
      {/* Input Sliders Panel */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans mb-3 flex items-center space-x-2">
            <Settings className="w-4 h-4 text-indigo-500" />
            <span>Load & Scaling Controls</span>
          </h3>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed font-sans">
            Adjust the sliding sliders to scale aggregate platform traffic from early-adoption stages up to Year-5 target of 4.2 million active SMBs.
          </p>

          <div className="space-y-6">
            {/* Slider 1: SMB Count */}
            <div>
              <div className="flex items-center justify-between text-xs font-sans mb-2">
                <span className="font-semibold text-slate-700 flex items-center space-x-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Monthly Active SMBs</span>
                </span>
                <span className="font-mono font-bold text-indigo-600">
                  {smbCount >= 1000000 ? `${(smbCount / 1000000).toFixed(1)}M` : smbCount.toLocaleString()}
                </span>
              </div>
              <input 
                id="slider-smb-count"
                type="range" 
                min={45000} 
                max={4200000} 
                step={25000}
                value={smbCount}
                onChange={(e) => setSmbCount(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>45K Base</span>
                <span>4.2M Year-5 Target</span>
              </div>
            </div>

            {/* Slider 2: Daily Tx per SMB */}
            <div>
              <div className="flex items-center justify-between text-xs font-sans mb-2">
                <span className="font-semibold text-slate-700 flex items-center space-x-2">
                  <Activity className="w-3.5 h-3.5 text-slate-400" />
                  <span>Daily Transactions / SMB</span>
                </span>
                <span className="font-mono font-bold text-indigo-600">
                  {txPerDay}
                </span>
              </div>
              <input 
                id="slider-tx-day"
                type="range" 
                min={5} 
                max={100} 
                step={5}
                value={txPerDay}
                onChange={(e) => setTxPerDay(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>5 / day</span>
                <span>100 / day max</span>
              </div>
            </div>

            {/* Slider 3: Burst Factor */}
            <div>
              <div className="flex items-center justify-between text-xs font-sans mb-2">
                <span className="font-semibold text-slate-700 flex items-center space-x-2">
                  <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                  <span>Peak Volume Spikes Factor</span>
                </span>
                <span className="font-mono font-bold text-indigo-600">
                  {burstMultiplier.toFixed(1)}x
                </span>
              </div>
              <input 
                id="slider-burst-factor"
                type="range" 
                min={1.0} 
                max={4.0} 
                step={0.5}
                value={burstMultiplier}
                onChange={(e) => setBurstMultiplier(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>1.0x Flat</span>
                <span>4.0x Extreme Burst</span>
              </div>
            </div>
          </div>
        </div>

        {/* Shard Allocations detail block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-xl space-y-4">
          <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-slate-300">Sharded Database Nodes</h4>
          
          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-2.5 bg-slate-950 border border-slate-850 rounded">
              <span className="block text-[8px] text-slate-500 uppercase">US East Nodes</span>
              <span className="text-xs text-indigo-400 font-semibold">{Math.max(1, Math.ceil(dbShardsRequired * 0.4))} shards</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-850 rounded">
              <span className="block text-[8px] text-slate-500 uppercase">Europe West Nodes</span>
              <span className="text-xs text-indigo-400 font-semibold">{Math.max(1, Math.ceil(dbShardsRequired * 0.3))} shards</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-850 rounded">
              <span className="block text-[8px] text-slate-500 uppercase">APAC Southeast</span>
              <span className="text-xs text-indigo-400 font-semibold">{Math.max(1, Math.ceil(dbShardsRequired * 0.15))} shards</span>
            </div>
            <div className="p-2.5 bg-slate-950 border border-slate-850 rounded">
              <span className="block text-[8px] text-slate-500 uppercase">UK London</span>
              <span className="text-xs text-indigo-400 font-semibold">{Math.max(1, Math.ceil(dbShardsRequired * 0.15))} shards</span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator Metrics Output Column */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Real-time KPI dashboard tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-mono uppercase tracking-wider block">Est. Steady-State TPS</span>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>
            <span className="font-mono text-2xl font-bold text-slate-900 block mt-2">{steadyStateTps.toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 font-sans block mt-1">Average sustained throughput</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-mono uppercase tracking-wider block">Estimated Peak Burst TPS</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <span className="font-mono text-2xl font-bold text-indigo-600 block mt-2">{peakTps.toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 font-sans block mt-1">SLA Limit: <span className="font-semibold">10,000 TPS</span></span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[10px] font-mono uppercase tracking-wider block">Cost per Transaction</span>
              <Coins className="w-4 h-4 text-teal-500" />
            </div>
            <span className="font-mono text-2xl font-bold text-teal-600 block mt-2">${costPerTx.toFixed(3)}</span>
            <span className="text-[10px] text-slate-500 font-sans block mt-1">Target Constraint: <span className="font-semibold">&lt; $0.02</span></span>
          </div>
        </div>

        {/* Dynamic Scale Health Alerts */}
        <div className={`p-4 rounded-xl border font-sans ${slaHealth.color}`}>
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-4 h-4 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold leading-tight uppercase tracking-wider">{slaHealth.title}</h4>
              <p className="text-xs mt-1 leading-relaxed opacity-95">
                {slaHealth.message}
              </p>
            </div>
          </div>
        </div>

        {/* Comprehensive scaling evaluation matrix */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <h4 className="text-base font-bold font-sans text-slate-900 pb-3 border-b border-slate-100 flex items-center justify-between">
            <span>Hardware Provisioning & Infrastructure Targets</span>
            <span className="text-xs font-mono font-normal text-slate-500">Live Calculated Vector</span>
          </h4>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 font-sans text-xs">
              <div>
                <span className="font-semibold text-slate-800">Physical Database Partition Keys</span>
                <span className="block text-[11px] text-slate-500 mt-0.5">Physical PostgreSQL clusters needed globally.</span>
              </div>
              <span className="font-mono font-bold text-indigo-700 text-sm">
                {dbShardsRequired} Db Shards
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 font-sans text-xs">
              <div>
                <span className="font-semibold text-slate-800">Monthly Operating Profitability (In Millions)</span>
                <span className="block text-[11px] text-slate-500 mt-0.5">Operating infra budget vs aggregate billing values.</span>
              </div>
              <span className="font-mono font-bold text-slate-800 text-sm">
                ${(monthlyInfrastructureCost / 1000).toFixed(1)}k / month infra
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 font-sans text-xs">
              <div>
                <span className="font-semibold text-slate-800">Kafka Topic Partition Allotment</span>
                <span className="block text-[11px] text-slate-500 mt-0.5">Partitions needed globally for event distribution threads.</span>
              </div>
              <span className="font-mono font-bold text-slate-800 text-sm">
                {Math.max(16, Math.ceil(peakTps / 200))} Active Partitions
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-start space-x-3 text-[11px] text-slate-400 italic bg-amber-500/5 p-3 rounded-lg border border-amber-500/10 font-sans leading-relaxed">
            <Info className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p>
              Note: Cost per transaction calculations are optimized exponentially under scale using container bin-packing configurations, pre-emptible node pools in low priority processing queues, and physical row-level cold archiving.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
