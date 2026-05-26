import React, { useState } from 'react';
import { DATABASE_TABLES } from '../data/architectureData';
import { DatabaseTable } from '../types';
import { 
  Database, 
  Key, 
  FileText, 
  Layers, 
  Maximize2, 
  Copy, 
  BadgeCheck,
  Check
} from 'lucide-react';

export default function DatabaseExplorer() {
  const [selectedTable, setSelectedTable] = useState<DatabaseTable>(DATABASE_TABLES[0]); // Default to transactions ledger
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const handleCopy = (sql: string) => {
    navigator.clipboard.writeText(sql);
    setCopiedIndex(sql);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getEngineBadgeColor = (engine: string) => {
    switch(engine) {
      case 'PostgreSQL': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Redis': return 'bg-red-100 text-red-800 border-red-200';
      case 'Elasticsearch': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="database-explorer-panel">
      {/* Table Selector Column */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <h3 className="text-base font-semibold tracking-tight text-slate-900 font-sans mb-3 flex items-center space-x-2">
            <Database className="w-4 h-4 text-indigo-500" />
            <span>Database Schema Registry</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-sans">
            FinCore segregates OLTP writes and OLAP analytical queries to guarantee mathematical transaction isolation with sub-millisecond querying latency under 10k TPS.
          </p>

          <div className="space-y-2">
            {DATABASE_TABLES.map((table) => {
              const isSelected = selectedTable.id === table.id;
              return (
                <button
                  key={table.id}
                  id={`table-btn-${table.id}`}
                  onClick={() => setSelectedTable(table)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-600/5 shadow-sm' 
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:bg-slate-550'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-slate-800">{table.name}</span>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${getEngineBadgeColor(table.engine)}`}>
                      {table.engine}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {table.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Normalization & Separation Callouts */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <h4 className="text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">OLTP / OLAP Isolation Strategy</h4>
          <div className="space-y-2 text-xs font-sans text-slate-600 leading-relaxed">
            <div className="p-2.5 bg-white rounded border border-slate-200">
              <span className="block font-semibold text-slate-800 text-[11px]">Ledger Database (OLTP CockroachDB)</span>
              <p className="text-[11px] text-slate-500 mt-0.5">Strict double-entry checks with geo-distributed serializable isolation levels. Zero-loss transaction path.</p>
            </div>
            <div className="p-2.5 bg-white rounded border border-slate-200">
              <span className="block font-semibold text-slate-800 text-[11px]">Reporting Warehouse (OLAP ClickHouse)</span>
              <p className="text-[11px] text-slate-500 mt-0.5">Consolidated analytical reports built using Change-Data-Capture (CDC) via Kafka to eliminate ledger query resource lock conflicts.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Field Inspection Schema Column */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${getEngineBadgeColor(selectedTable.engine)}`}>
                {selectedTable.engine} Storage target
              </span>
              <h4 className="text-lg font-bold font-sans text-slate-900 mt-2 leading-tight">Physical Model: <span className="text-indigo-600 font-mono text-sm sm:text-base">{selectedTable.name}</span></h4>
              <p className="text-xs text-slate-500 mt-0.5 font-sans">{selectedTable.description}</p>
            </div>
          </div>

          {/* Sharding Info Ribbon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 p-4 rounded-xl bg-slate-50 border border-slate-100 font-sans">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Physical Partitioning Key</span>
              <div className="flex items-center space-x-1.5 mt-1">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-xs font-mono font-medium text-slate-800">{selectedTable.partitionKey}</span>
              </div>
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Sharding/Distribution Strategy</span>
              <div className="flex items-center space-x-1.5 mt-1">
                <Key className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-xs font-mono font-medium text-slate-800">{selectedTable.shardingStrategy}</span>
              </div>
            </div>
          </div>

          {/* Table Columns Schema */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans mt-4 border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-2.5 px-3">Field Name</th>
                  <th className="py-2.5 px-3">Data Type</th>
                  <th className="py-2.5 px-3">Physical constraints</th>
                  <th className="py-2.5 px-3">Functional Description</th>
                </tr>
              </thead>
              <tbody>
                {selectedTable.columns.map((column, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/30 last:border-b-0">
                    <td className="py-3 px-3 font-mono font-semibold text-slate-800 text-[11px]">{column.name}</td>
                    <td className="py-3 px-3 font-mono text-slate-600 text-[11px]">
                      <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                        {column.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[10px] text-indigo-600">{column.constraints || '—'}</td>
                    <td className="py-3 px-3 text-slate-600 text-[11px] leading-relaxed max-w-xs">{column.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Index Specifications */}
        <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-5 md:p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold font-sans text-slate-100 flex items-center space-x-2">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Optimized Regional Production Indexing (DDL Scripts)</span>
              </h4>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">Optimized for high cardinality, range limits, and sub-10ms querying benchmarks.</p>
            </div>
          </div>

          <div className="space-y-2">
            {selectedTable.indexes.map((sql, idx) => (
              <div 
                key={idx} 
                className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800/80 hover:border-slate-700/50 transition-colors"
              >
                <code className="text-indigo-300 font-mono text-xs overflow-x-auto mr-4 py-0.5 block">
                  {sql}
                </code>
                <button
                  id={`btn-copy-index-${idx}`}
                  onClick={() => handleCopy(sql)}
                  className="p-1 px-2 text-[10px] font-mono rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-all flex items-center space-x-1 border border-slate-800 cursor-pointer"
                >
                  {copiedIndex === sql ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-slate-500" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
