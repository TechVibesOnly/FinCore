import React, { useState } from 'react';
import { MoreVertical, Download, ExternalLink, ArrowRight, ShieldCheck } from 'lucide-react';

interface AccountCardProps {
  key?: string | number;
  accountId: string;
  accountName: string;
  balance: number;
  currency: string;
  isPrimary?: boolean;
  onTransfer?: () => void;
  onStatementDownload?: (accountId: string) => void;
}

export function AccountCard({
  accountId,
  accountName,
  balance,
  currency,
  isPrimary = false,
  onTransfer,
  onStatementDownload
}: AccountCardProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [statementLoading, setStatementLoading] = useState(false);

  const balanceFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(balance);

  const triggerStatementDownload = () => {
    setStatementLoading(true);
    setShowDropdown(false);
    setTimeout(() => {
      setStatementLoading(false);
      if (onStatementDownload) {
        onStatementDownload(accountId);
      } else {
        alert(`Account Statement for "${accountName}" downloaded successfully in CSV/PDF ledger format.`);
      }
    }, 1200);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 relative group" id={`account-card-${accountId}`}>
      {/* Top Details & Context Menu Row */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-800 font-sans tracking-tight">{accountName}</h3>
            {isPrimary && (
              <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                <ShieldCheck className="w-2.5 h-2.5" />
                Primary
              </span>
            )}
          </div>
          <p className="text-[10px] text-slate-450 font-mono uppercase mt-1">ID: {accountId}</p>
        </div>

        {/* More Menu Dropdown */}
        <div className="relative">
          <button 
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showDropdown && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowDropdown(false)}
              />
              <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-250 rounded-xl shadow-xl z-20 p-1 divide-y divide-slate-100 animate-fadeIn">
                <div className="py-1">
                  <button 
                    onClick={onTransfer}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 font-sans flex items-center gap-2 rounded-lg cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Initiate Transfer</span>
                  </button>
                </div>
                <div className="py-1">
                  <button 
                    onClick={triggerStatementDownload}
                    disabled={statementLoading}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 font-sans flex items-center gap-2 rounded-lg cursor-pointer"
                  >
                    <Download className={`w-3.5 h-3.5 text-slate-505 ${statementLoading ? 'animate-bounce' : ''}`} />
                    <span>{statementLoading ? 'Exporting...' : 'Export Statements'}</span>
                  </button>
                  <button 
                    onClick={() => { setShowDropdown(false); alert(`Viewed Audit trail for ledger segment: ${accountId}`); }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 font-sans flex items-center gap-2 rounded-lg cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-505" />
                    <span>View Audit Trail</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Balance Display */}
      <div className="mb-6">
        <p className="text-3xl font-bold font-mono text-slate-900 tracking-tight">{balanceFormatted}</p>
        <p className="text-[10px] uppercase font-mono text-slate-450 mt-1 bg-slate-50 border border-slate-100 inline-block px-1.5 py-0.5 rounded">
          FDIC Guarantee: 100% In-Scope
        </p>
      </div>

      {/* Quick Action buttons */}
      <div className="flex gap-2.5 pt-2 border-t border-slate-50">
        <button
          type="button"
          onClick={onTransfer}
          className="flex-1 bg-slate-900 text-white font-sans text-xs font-bold py-2.5 rounded-xl hover:bg-slate-800 focus:outline-none transition-colors cursor-pointer text-center"
        >
          Transfer
        </button>
        <button
          type="button"
          onClick={() => alert('Feature flag "add-capital-embed" is restricted to designated Treasury staff.')}
          className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 font-sans text-xs font-bold py-2.5 rounded-xl hover:bg-slate-100 focus:outline-none transition-colors cursor-pointer text-center"
        >
          Add Money
        </button>
      </div>
    </div>
  );
}
