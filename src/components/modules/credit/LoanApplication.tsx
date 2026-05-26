import React, { useState } from 'react';
import { Sparkles, Calendar, ArrowRight, ArrowLeft, Check, CheckCircle2, ShieldAlert, FileText, Landmark } from 'lucide-react';

interface LoanApplicationProps {
  smbId: string;
  onSuccess?: (loanDetails: any) => void;
}

export function LoanApplicationFlow({ smbId, onSuccess }: LoanApplicationProps) {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    loanType: 'revenue_based',
    amount: 50000,
    purpose: '',
  });

  const [inputErrors, setInputErrors] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [finished, setFinished] = useState(false);

  // Steps labeling list
  const stepsList = ['Loan Type', 'Amount', 'Review', 'Complete'];

  // Handle forms submits
  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setInputErrors(null);

    if (step === 1) {
      if (!formData.amount || formData.amount < 5000) {
        setInputErrors('Minimum permissible borrowing amount is $5,000.');
        return;
      }
      if (formData.amount > 500000) {
        setInputErrors('Maximum automatic borrowing amount based on credit is $500,000.');
        return;
      }
    }

    if (step < 2) {
      setStep(step + 1);
    } else {
      // Review step → initiate mock mutation
      submitLoanApplication();
    }
  };

  const submitLoanApplication = () => {
    setIsPending(true);
    setTimeout(() => {
      setIsPending(false);
      setFinished(true);
      setStep(3);
      if (onSuccess) {
        onSuccess({
          smbId,
          ...formData,
          applicationId: `APPL-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'AUTO_APPROVED',
          interestRate: '6.85% (APR)',
          created_at: new Date().toISOString()
        });
      }
    }, 2000);
  };

  const handleBack = () => {
    setInputErrors(null);
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const resetForm = () => {
    setStep(0);
    setFormData({
      loanType: 'revenue_based',
      amount: 50000,
      purpose: '',
    });
    setFinished(false);
    setInputErrors(null);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
      
      {/* Upper Module header */}
      <div className="border-b border-slate-100 pb-5 mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 font-sans uppercase tracking-wider">Lending Provision Portal</h3>
          <p className="text-[10px] text-slate-450 font-mono mt-0.5">Enterprise underwrite route for ID: {smbId}</p>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded font-mono font-bold text-slate-500 uppercase">
          <Landmark className="w-3 h-3 text-indigo-505" />
          <span>PORTFOLIO CODE: F-LEND</span>
        </div>
      </div>

      {/* Progress Circles Steps Indicator */}
      <div className="mb-8 select-none">
        <div className="flex items-center justify-between relative">
          {/* Connector line behind circles */}
          <div className="absolute top-5 left-4 right-4 h-0.5 bg-slate-100 -z-0 pointer-events-none" />
          
          {stepsList.map((label, idx) => {
            const isCompleted = idx < step;
            const isCurrent = idx === step;
            return (
              <div key={idx} className="flex flex-col items-center z-10 flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 border ${
                  isCompleted 
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-600 shadow-md shadow-emerald-100' 
                    : isCurrent 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-150' 
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}>
                  {isCompleted ? <Check className="w-4 h-4 text-emerald-600" strokeWidth={3} /> : idx + 1}
                </div>
                <span className={`text-[10px] font-bold mt-2 font-sans tracking-wide ${
                  isCompleted ? 'text-emerald-600' : isCurrent ? 'text-indigo-600' : 'text-slate-400'
                }`}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content Stage wrapper */}
      <form onSubmit={handleNextStep}>
        
        {/* Step 0: Category Select */}
        {step === 0 && (
          <div className="space-y-4 animate-fadeIn">
            <h4 className="text-sm font-bold text-slate-800 font-sans uppercase tracking-wide mb-3">What type of credit facility do you need?</h4>
            <div className="space-y-3">
              {[
                { value: 'revenue_based', label: 'Revenue-Based Financing', desc: 'Pay back 5-8% of weekly revenue with static risk coefficients.' },
                { value: 'invoice', label: 'Invoice Factoring / Financing', desc: 'Acquire up to 80% of outstanding unpaid invoices same-day.' },
                { value: 'equipment', label: 'Equipment & Asset Financing', desc: 'Acquire servers/infrastructure with 3-7 year fixed rate terms.' },
              ].map((option) => (
                <label 
                  key={option.value} 
                  className={`flex items-start p-4 border rounded-xl cursor-pointer hover:bg-slate-50/50 transition-all ${
                    formData.loanType === option.value 
                      ? 'bg-indigo-50/20 border-indigo-400/80 shadow-md shadow-indigo-50/20' 
                      : 'border-slate-200/80'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="loanType"
                    checked={formData.loanType === option.value}
                    value={option.value} 
                    onChange={e => setFormData({ ...formData, loanType: e.target.value })}
                    className="w-4 h-4 mt-1 accent-indigo-600 cursor-pointer"
                  />
                  <div className="ml-4 flex-1">
                    <p className="font-bold text-slate-850 font-sans text-xs">{option.label}</p>
                    <p className="text-[11px] text-slate-500 font-sans leading-relaxed mt-0.5">{option.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Capital Amount requested */}
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <h4 className="text-sm font-bold text-slate-800 font-sans uppercase tracking-wide mb-3">How much capital are you acquiring?</h4>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <label className="block text-[10px] uppercase font-mono text-slate-450 tracking-wider">Loan Amount (USD)</label>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-lg font-bold text-slate-400">$</span>
                <input 
                  type="number" 
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full text-base font-bold font-mono pl-8 pr-4 py-3 bg-white border border-slate-250 rounded-xl text-slate-850 focus:outline-none focus:border-indigo-500 shadow-inner"
                />
              </div>

              {inputErrors && (
                <div className="mt-2.5 flex items-center gap-2 text-xs text-rose-500 bg-rose-50 border border-rose-100 px-3 py-2 rounded-lg font-sans">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{inputErrors}</span>
                </div>
              )}

              <p className="text-[11px] text-slate-450 font-sans leading-relaxed mt-3.5">
                Maximum automatic underwriting loan ceiling is <span className="font-bold text-indigo-600">$500,000</span>. Applications requiring larger capital pools are routed to manual Credit Committee review.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase font-mono text-slate-455 tracking-wider">Facility Purpose Memo</label>
              <input 
                type="text" 
                placeholder="e.g. Server cluster expansion, APAC payroll provisions"
                value={formData.purpose}
                onChange={e => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full text-xs font-sans px-3.5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>
          </div>
        )}

        {/* Step 2: Review screen before mutation submission */}
        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <h4 className="text-sm font-bold text-slate-800 font-sans uppercase tracking-wide mb-3">Review & Submit Credit Facility Request</h4>
            <div className="bg-slate-900 text-white rounded-xl divide-y divide-slate-800 border border-slate-800 shadow-xl overflow-hidden font-sans">
              <div className="p-4 bg-slate-950 flex justify-between items-center border-b border-slate-800">
                <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">Fincore Security Clearance Summary</span>
                <span className="text-[9px] bg-emerald-900/40 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded font-mono uppercase">PASSED</span>
              </div>
              <div className="p-4 flex justify-between text-xs">
                <span className="text-slate-400">Target SMB Enterprise ID:</span>
                <span className="font-mono font-bold text-slate-200">{smbId}</span>
              </div>
              <div className="p-4 flex justify-between text-xs">
                <span className="text-slate-400">Chosen Lending Structure:</span>
                <span className="font-bold text-slate-200 capitalize">
                  {formData.loanType.replace('_', ' ')} Loan
                </span>
              </div>
              <div className="p-4 flex justify-between text-xs">
                <span className="text-slate-400">Drafted Capital Amount:</span>
                <span className="font-mono font-bold text-indigo-400 text-sm">
                  ${formData.amount.toLocaleString()}
                </span>
              </div>
              {formData.purpose && (
                <div className="p-4 text-xs">
                  <span className="text-slate-400 block mb-1">Facility Memo:</span>
                  <p className="text-slate-200 italic font-medium bg-slate-950 p-2 border border-slate-800 rounded-lg">{formData.purpose}</p>
                </div>
              )}
            </div>

            <div className="p-4 bg-indigo-50 border border-indigo-120 text-indigo-700 rounded-xl space-y-1 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-505" />
                <span>CreditIQ Auto-Approve Rating Eligibility Passed</span>
              </p>
              <p className="text-[11px] text-slate-550 leading-relaxed">
                By clicking Submit Application, you authorize our automated XGBoost ledger underwriter to issue legal bonds in accord with SEC Rule 2b.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Success Completed State */}
        {step === 3 && finished && (
          <div className="space-y-4 text-center py-6 animate-fadeIn">
            <div className="w-14 h-14 bg-emerald-50 rounded-full border border-emerald-200 flex items-center justify-center mx-auto shadow-md shadow-emerald-100">
              <CheckCircle2 className="w-9 h-9 text-emerald-500" strokeWidth={2.5} />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-800 font-sans uppercase tracking-wide">Loan Application Approved!</h4>
              <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1.5">
                <span>Facility Application reference:</span>
                <span className="font-mono font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150">APPL-SUCCESS-VAL</span>
              </p>
            </div>
            
            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 max-w-sm mx-auto text-xs space-y-2 text-left text-slate-600 font-sans">
              <div className="flex justify-between border-b border-slate-200/50 pb-1 px-1">
                <span>Borrowed Limit:</span>
                <span className="font-bold text-slate-850 font-mono">${formData.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/50 pb-1 px-1">
                <span>Calculated APR:</span>
                <span className="font-bold text-slate-850 font-mono">6.85% (APR)</span>
              </div>
              <div className="flex justify-between px-1">
                <span>Settlement Speed:</span>
                <span className="font-bold text-emerald-500 font-mono">INSTANT (SLA)</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={resetForm}
              className="bg-slate-900 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-slate-850 cursor-pointer transition-colors"
            >
              Apply for another Facility
            </button>
          </div>
        )}

        {/* Action button triggers for steps 0, 1, 2 only */}
        {step < 3 && (
          <div className="flex gap-3 mt-8 border-t border-slate-100 pt-5">
            {step > 0 && (
              <button 
                type="button" 
                onClick={handleBack}
                className="px-4 py-2.5 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-700 font-sans text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
            <button 
              type="submit" 
              disabled={isPending}
              className="flex-1 bg-slate-900 text-white font-sans text-xs font-bold py-2.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center gap-1.5 focus:outline-none"
            >
              <span>{isPending ? 'Verifying Risk Policy...' : step === 2 ? 'Submit Application' : 'Next'}</span>
              {!isPending && step < 2 && <ArrowRight className="w-3.5 h-3.5 animate-pulse" />}
            </button>
          </div>
        )}

      </form>
    </div>
  );
}
