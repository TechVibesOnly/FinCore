import React, { useState } from 'react';
import { 
  Building2, 
  Layers, 
  Terminal, 
  Cpu, 
  Percent, 
  Sliders, 
  Check, 
  Copy, 
  PlayCircle, 
  RefreshCw, 
  Zap, 
  Lock, 
  ShieldCheck, 
  Radio,
  FileText,
  Share2,
  Settings,
  Flame,
  Activity,
  Heart,
  ExternalLink,
  ChevronRight,
  UserCheck
} from 'lucide-react';

interface WebhookEvent {
  id: string;
  timestamp: string;
  event: string;
  partnerId: string;
  payload: string;
}

export default function FinCoreEmbeddedFinance() {
  // --- STATE CONTROLS ---
  const [partner, setPartner] = useState<'shopify' | 'toast' | 'qbo'>('shopify');
  const [revSharePct, setRevSharePct] = useState<number>(25); // 20-35%
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Widget Customizer States
  const [widgetAccent, setWidgetAccent] = useState<string>('#10b981'); // Shopify green default
  const [widgetBg, setWidgetBg] = useState<'light' | 'dark'>('light');
  const [widgetRadius, setWidgetRadius] = useState<number>(12); // border radius px
  const [widgetFont, setWidgetFont] = useState<'sans' | 'mono' | 'serif'>('sans');
  const [customTitle, setCustomTitle] = useState<string>('Capital Advance Solution');
  const [isDisbursed, setIsDisbursed] = useState<boolean>(false);

  // API Explorer & Multi-Protocol States
  const [activeEndpoint, setActiveEndpoint] = useState<'decision' | 'score' | 'fund' | 'forecast'>('decision');
  const [requestedAmount, setRequestedAmount] = useState<number>(50000);
  const [loanType, setLoanType] = useState<'revenue_based' | 'term_loan'>('revenue_based');
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(false);

  // Multi-Protocol API Explorer Tabs
  const [activeSpecTab, setActiveSpecTab] = useState<'rest' | 'graphql' | 'components'>('rest');
  const [activeGraphQLQuery, setActiveGraphQLQuery] = useState<'getSMB' | 'creditDecision' | 'cashFlowForecast' | 'requestLoan' | 'applyCreditRequest'>('getSMB');
  const [graphqlResponse, setGraphqlResponse] = useState<string | null>(null);
  const [isLoadingGraphql, setIsLoadingGraphql] = useState<boolean>(false);

  // Revenue Sharing Model Calculators
  const [calcFundAmount, setCalcFundAmount] = useState<number>(50000);
  const [calcSubFee, setCalcSubFee] = useState<number>(2700);
  const [calcInterest, setCalcInterest] = useState<number>(6000);

  // Tenant Isolation States
  const [selectedIsolationSegment, setSelectedIsolationSegment] = useState<'shopify_123' | 'toast_456' | 'qbo_789'>('shopify_123');
  const [isolationQueryResult, setIsolationQueryResult] = useState<string | null>(null);

  // Webhooks States
  const [webhooksFeed, setWebhooksFeed] = useState<WebhookEvent[]>([
    {
      id: 'evt_91a01',
      timestamp: '2026-05-26T10:14:15Z',
      event: 'smb.credit.approved',
      partnerId: 'shopify_123',
      payload: `{ "decision_id": "dec_shopify_442a", "status": "approved", "approved_amount": 50000 }`
    },
    {
      id: 'evt_91a02',
      timestamp: '2026-05-26T10:14:10Z',
      event: 'smb.balance.updated',
      partnerId: 'shopify_123',
      payload: `{ "account_id": "acc_shop_8221", "available_balance": 45000, "currency": "USD" }`
    }
  ]);

  // Partner Constants
  const partnerConfig = {
    shopify: {
      name: 'Shopify Partners Inc',
      defaultAccent: '#10b981',
      volumeScale: 14250000,
      activeSubtenants: 420,
      baseFee: 0.05 // 5% flat processor revenue
    },
    toast: {
      name: 'Toast POS Client Network',
      defaultAccent: '#f97316',
      volumeScale: 8850000,
      activeSubtenants: 195,
      baseFee: 0.045
    },
    qbo: {
      name: 'Intuit QuickBooks ERP Suite',
      defaultAccent: '#3b82f6',
      volumeScale: 24700000,
      activeSubtenants: 890,
      baseFee: 0.04
    }
  };

  // --- CALCULATE VALUES ---
  const activePartnerDef = partnerConfig[partner];
  const totalVolume = activePartnerDef.volumeScale;
  const rawRevenue = totalVolume * 0.08; // assume average 8% yield on loans
  const partnerRevenueShare = Math.floor(rawRevenue * (revSharePct / 100));

  // --- ACTIONS ---
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Run Customizer Default Syncs
  const syncDefaultAccent = (key: 'shopify' | 'toast' | 'qbo') => {
    setPartner(key);
    setWidgetAccent(partnerConfig[key].defaultAccent);
  };

  // Helper to generate a realistic mock signature hmac-sha256
  const generateMockSignature = (payloadStr: string) => {
    let hash = 0;
    for (let i = 0; i < payloadStr.length; i++) {
      hash = (hash << 5) - hash + payloadStr.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `sha256=hmac_sha256_${hex}70e88fa29ccba10ef982c7f0931fac2098ca39bd8bb484d84f88e`;
  };

  // Trigger Mock Webhook Simulation supporting 10 event types
  const triggerSimulatedEvent = (type: string) => {
    const timeNow = new Date().toISOString();
    const newId = `evt_${Math.random().toString(36).substr(2, 6)}`;
    const signSecret = `wh_sk_${partner}_789`;
    
    let eventName = type;
    let dataObj: any = {};

    switch (type) {
      case 'smb.created':
        eventName = 'smb.created';
        dataObj = {
          event_type: "smb.created",
          timestamp: timeNow,
          data: {
            smb_id: "smb_9912x",
            legal_name: "Acme Retailers & Enterprise LLC",
            country: "US",
            kyb_status: "APPROVED",
            onboarded_at: timeNow
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'credit_decision.approved':
        eventName = 'credit_decision.approved';
        dataObj = {
          event_type: "credit_decision.approved",
          timestamp: timeNow,
          data: {
            decision_id: "dec_123",
            smb_id: "smb_456",
            approved_amount: calcFundAmount,
            interest_rate: 0.045,
            expires_at: "2026-07-15T00:00:00Z"
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'credit_decision.declined':
        eventName = 'credit_decision.declined';
        dataObj = {
          event_type: "credit_decision.declined",
          timestamp: timeNow,
          data: {
            decision_id: "dec_124",
            smb_id: "smb_9921",
            decline_reason: "INSUFFICIENT_CASH_BUFFERS_30D",
            reapplication_eligible_days: 30
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'loan.funded':
        eventName = 'loan.funded';
        dataObj = {
          event_type: "loan.funded",
          timestamp: timeNow,
          data: {
            loan_id: "lon_881a",
            smb_id: "smb_456",
            disbursed_funds: calcFundAmount,
            disbursed_at: timeNow,
            clearing_reference: `wir_fincore_${Math.floor(Math.random() * 90000 + 10000)}`
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'loan.repaid':
        eventName = 'loan.repaid';
        dataObj = {
          event_type: "loan.repaid",
          timestamp: timeNow,
          data: {
            loan_id: "lon_881a",
            smb_id: "smb_456",
            total_principal_paid: calcFundAmount,
            total_interest_paid: calcInterest,
            repayment_status: "FULLY_SETTLED"
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'credit_score.updated':
        eventName = 'credit_score.updated';
        dataObj = {
          event_type: "credit_score.updated",
          timestamp: timeNow,
          data: {
            smb_id: "smb_456",
            previous_score: 710,
            new_score: 765,
            score_tier: "TIER_1_SUPERIOR",
            updated_at: timeNow
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'forecast.generated':
        eventName = 'forecast.generated';
        dataObj = {
          event_type: "forecast.generated",
          timestamp: timeNow,
          data: {
            forecast_id: "fcst_9921",
            smb_id: "smb_456",
            horizon_days: 90,
            confidence_rating_pct: 94.23,
            base_case_ar_growth: 0.125
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'transaction.processed':
        eventName = 'transaction.processed';
        dataObj = {
          event_type: "transaction.processed",
          timestamp: timeNow,
          data: {
            transaction_id: `txn_${Math.floor(Math.random() * 90000 + 10000)}x`,
            account_id: "acc_789",
            amount: -1250.00,
            category: "Payroll Vendor Payment",
            available_balance_post_txn: 42000.00
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'account.created':
        eventName = 'account.created';
        dataObj = {
          event_type: "account.created",
          timestamp: timeNow,
          data: {
            account_id: "acc_789",
            smb_id: "smb_456",
            currency: "USD",
            escrow_compartment: `${partner.toUpperCase()}_EAST_PRIMARY`,
            created_at: timeNow
          },
          partner_id: `${partner}_789`
        };
        break;

      case 'alert.triggered':
        eventName = 'alert.triggered';
        dataObj = {
          event_type: "alert.triggered",
          timestamp: timeNow,
          data: {
            alert_id: "alt_882x",
            smb_id: "smb_456",
            alert_type: "PAYROLL_RESERVES_WARNING",
            severity: "CRITICAL",
            message: "Projected cash balance falls below mandatory payroll threshold on day 15."
          },
          partner_id: `${partner}_789`
        };
        break;

      default:
        eventName = 'smb.credit.approved';
        dataObj = {
          decision_id: `dec_${newId}`,
          status: "approved",
          approved_amount: 50000
        };
    }

    const payloadStr = JSON.stringify(dataObj, null, 2);
    const signature = generateMockSignature(payloadStr);

    const newObj: WebhookEvent = {
      id: newId,
      timestamp: timeNow,
      event: eventName,
      partnerId: `${partner}_123`,
      payload: `POST https://api.${partner}.com/fincore-webhook-receiver
Headers:
  Content-Type: application/json
  X-Fincore-Signature: ${signature}
  X-Fincore-Event-ID: ${newId}

Body:
${payloadStr}`
    };

    setWebhooksFeed(prev => [newObj, ...prev]);
  };

  // Execute interactive HTTP request simulator
  const executeApiSimulation = () => {
    setIsLoadingApi(true);
    setApiResponse(null);

    setTimeout(() => {
      setIsLoadingApi(false);
      
      const partnerIdTag = `${partner}_123`;
      if (activeEndpoint === 'decision') {
        const calculatedRate = 0.045;
        const maxRepay = requestedAmount * 1.3;
        setApiResponse(`{
  "decision_id": "dec_sim_9921x",
  "status": "approved",
  "approved_amount": ${requestedAmount},
  "interest_rate": ${calculatedRate},
  "terms": {
    "repayment_percentage": 0.06,
    "max_repayment": ${maxRepay},
    "term_days": 365
  },
  "expires_at": "2026-08-30T23:59:59Z",
  "source_partner_metadata": {
    "partner_id": "${partnerIdTag}",
    "integration_channel": "white-label-embedded-checkout"
  }
}`);
      } else if (activeEndpoint === 'score') {
        setApiResponse(`{
  "score": 765,
  "tier": "tier_1",
  "default_probability": 0.005,
  "updated_at": "2026-05-26T10:18:19Z",
  "key_factors": [
    {"name": "revenue_growth", "impact": "+45 points", "verification_source": "internal_ledger"},
    {"name": "payment_consistency", "impact": "+30 points", "verification_source": "stripe_pipeline"},
    {"name": "cash_reserves", "impact": "-20 points", "verification_source": "fdic_balance_cache"}
  ],
  "associated_partner_id": "${partnerIdTag}"
}`);
      } else if (activeEndpoint === 'fund') {
        const wireRef = `wir_abc${Math.floor(Math.random() * 900000 + 100000)}`;
        setApiResponse(`{
  "status": "funded",
  "funded_amount": ${requestedAmount},
  "funding_reference": "${wireRef}",
  "settlement_date": "2026-05-26",
  "destination_escrow_target": "escrow_settle_${partner}_account",
  "fee_accrued_to_escrow": ${Math.floor(requestedAmount * 0.005)}
}`);
      } else {
        setApiResponse(`{
  "forecast_id": "fcst_sim_8819d",
  "horizon_days": 90,
  "scenarios": {
    "base_case": [45000, 48000, 52000, 58000, 61000, 63000, 67000],
    "best_case": [50000, 53000, 58000, 64000, 69055, 71200, 77000],
    "stress_case": [40000, 43000, 46000, 48000, 49200, 50100, 49000]
  },
  "confidence_95": {
    "upper_bound": [50000, 55000, 62000, 68000, 72000, 78000, 84000],
    "lower_bound": [40000, 41000, 42000, 44000, 45100, 42000, 40100]
  },
  "model_accuracy": 0.9423,
  "created_at": "2026-05-26T10:15:00Z"
}`);
      }
    }, 850);
  };

  // Execute interactive GraphQL query simulator
  const executeGraphQLSimulation = () => {
    setIsLoadingGraphql(true);
    setGraphqlResponse(null);

    setTimeout(() => {
      setIsLoadingGraphql(false);
      
      const pId = `${partner}_789`;
      switch (activeGraphQLQuery) {
        case 'getSMB':
          setGraphqlResponse(JSON.stringify({
            data: {
              smb: {
                id: "smb_shopify_442",
                name: "Acme Retailers LLC",
                creditScore: {
                  score: 765,
                  tier: "TIER_1_SUPERIOR",
                  defaultProbability: 0.005,
                  factors: [
                    { name: "revenue_growth", impact: 45, interpretation: "Extremely strong year-over-year revenue pipeline growth (+45%)" },
                    { name: "payment_consistency", impact: 35, interpretation: "Perfect payout ledger history over 12 consecutive months (+35%)" },
                    { name: "cash_reserves", impact: -15, interpretation: "Moderate decline in liquid buffers due to heavy inventory investments (-15%)" }
                  ],
                  expiresAt: "2026-07-30T23:59:59Z"
                },
                accounts: [
                  { id: "acc_789", balance: 42000.00, currency: "USD" }
                ],
                activeLoans: [
                  { id: "loan_881a", amount: calcFundAmount, interestRate: 0.045, repaymentRate: 0.06 }
                ],
                forecast: {
                  id: "fcst_9921",
                  horizonDays: 90,
                  accuracy: 0.9423,
                  createdAt: "2026-05-26T10:24:00Z"
                }
              }
            }
          }, null, 2));
          break;
        case 'creditDecision':
          setGraphqlResponse(JSON.stringify({
            data: {
              creditDecision: {
                decisionId: "dec_123",
                status: "APPROVED",
                approvedAmount: calcFundAmount,
                interestRate: 0.045,
                expiresAt: "2026-07-15T00:00:00Z",
                terms: {
                  repaymentPercentage: 0.06,
                  maxRepayment: Math.floor(calcFundAmount * 1.3)
                }
              }
            }
          }, null, 2));
          break;
        case 'cashFlowForecast':
          setGraphqlResponse(JSON.stringify({
            data: {
              cashFlowForecast: {
                id: "fcst_9921",
                horizonDays: 90,
                baseCaseValues: [45000, 48000, 52000, 58000, 61000, 63000, 67000],
                bestCaseValues: [50050, 53200, 58100, 64200, 69000, 71200, 77000],
                stressCaseValues: [40000, 42100, 45200, 47100, 48200, 49100, 48000],
                confidence95: {
                  upperBound: [50000, 55000, 62000, 68000, 72000, 78000, 84000],
                  lowerBound: [40000, 41000, 42000, 44000, 45100, 42000, 40100]
                },
                accuracy: 0.9423,
                createdAt: "2026-05-26T10:24:00Z"
              }
            }
          }, null, 2));
          break;
        case 'requestLoan':
          setGraphqlResponse(JSON.stringify({
            data: {
              requestLoan: {
                id: "lon_app_9912",
                status: "APPROVED_PENDING_DISBURSEMENT",
                approvedAmount: calcFundAmount,
                terms: {
                  interestRate: 0.045,
                  repaymentRate: 0.06
                }
              }
            }
          }, null, 2));
          break;
        case 'applyCreditRequest':
          setGraphqlResponse(JSON.stringify({
            data: {
              applyCreditRequest: {
                id: "lon_881a",
                amount: calcFundAmount,
                disbursedAt: new Date().toISOString(),
                status: "ACTIVE_REPAYMENT_FLOW"
              }
            }
          }, null, 2));
          break;
      }
    }, 750);
  };

  // Run Sub-Tenant SQL Isolation simulation query
  const queryTenantIsolation = () => {
    setIsolationQueryResult(null);
    setTimeout(() => {
      setIsolationQueryResult(`-- SQL query segment targeting partner-tenant Compartment Boundaries
SELECT * FROM lending_portfolio_states 
WHERE tenant_id = '${selectedIsolationSegment}'
  AND jurisdiction_code = 'US'
ORDER BY current_balance DESC;

-- RESULT: Returns isolated partition. 0 leakage of other partners' SMB logs.
[
  { 
    "contract_id": "c882-91f1-44bb", 
    "tenant_id": "${selectedIsolationSegment}", 
    "approved_limit": 150000.00, 
    "current_balance": 35000.00, 
    "credit_rating_v5": 88, 
    "jurisdiction_code": "US" 
  }
]`);
    }, 450);
  };

  // Widget custom styles bindings
  const fontClass = widgetFont === 'mono' ? 'font-mono' : widgetFont === 'serif' ? 'font-serif' : 'font-sans';
  const radiusClass = `${widgetRadius}px`;

  return (
    <div className="space-y-8" id="embedded-finance-panel">
      
      {/* Module Hub Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="inline-flex items-center space-x-2 bg-indigo-50 border border-indigo-150 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider font-sans">
              <Cpu className="w-3.5 h-3.5 text-indigo-600 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Embedded APIs & Partner Integration SDK</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold font-sans text-slate-950 tracking-tight leading-tight">
              API-First Financial Products Distribution
            </h2>
            <p className="text-slate-600 text-sm md:text-base leading-relaxed font-sans max-w-3xl">
              Equip white-label directories, ERPs, and marketplace channels with native credit scoring and cash flow analytics modules in under <span className="font-semibold text-slate-900">3 days</span>. Secure localized compartmental barriers and satisfy stringent regulatory compliance standards instantly.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-white min-w-[210px]">
            <span className="block text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1.5">Platform Target Bounds</span>
            <div className="space-y-1.5 font-sans text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Y3 Revenue Contribution:</span>
                <span className="font-semibold text-emerald-400">30% target</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Core Partners:</span>
                <span className="font-semibold text-teal-400">200+ Integrations</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SLA Latency Bounds:</span>
                <span className="font-semibold text-teal-400">&lt; 15ms response</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Section: Partner Monitoring & Yield Modeler */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Partner KPI Monitoring Deck */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 gap-4">
            <div>
              <h3 className="text-base font-bold font-sans text-slate-900">Embedded Partner Yield & Dashboard</h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Real-time metrics and dynamic revenue split modeling for major platforms</p>
            </div>

            {/* Quick selectors for Active Partner */}
            <div className="flex space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button 
                onClick={() => syncDefaultAccent('shopify')}
                className={`px-3 py-1.5 text-[11px] font-sans rounded-lg font-semibold transition-all cursor-pointer ${
                  partner === 'shopify' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Shopify
              </button>
              <button 
                onClick={() => syncDefaultAccent('toast')}
                className={`px-3 py-1.5 text-[11px] font-sans rounded-lg font-semibold transition-all cursor-pointer ${
                  partner === 'toast' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Toast POS
              </button>
              <button 
                onClick={() => syncDefaultAccent('qbo')}
                className={`px-3 py-1.5 text-[11px] font-sans rounded-lg font-semibold transition-all cursor-pointer ${
                  partner === 'qbo' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                QuickBooks
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Subtenant Loan Volume</span>
              <span className="block font-sans text-xl font-bold font-black text-slate-900 mt-1">${totalVolume.toLocaleString()}</span>
              <span className="text-[10px] text-indigo-600 block mt-0.5 font-semibold font-sans">Active partition</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Active Embedded SMBs</span>
              <span className="block font-sans text-xl font-bold font-black text-slate-900 mt-1">{activePartnerDef.activeSubtenants} Accounts</span>
              <span className="text-[10px] text-emerald-600 block mt-0.5 font-semibold font-sans">KYC/KYB Clean passed</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-emerald-150/80">
              <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Partner Rev Share</span>
              <span className="block font-sans text-xl font-bold font-black text-emerald-700 mt-1">${partnerRevenueShare.toLocaleString()}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">{revSharePct}% split yield</span>
            </div>
          </div>

          {/* Revenue split slider */}
          <div className="p-4 bg-indigo-50/50 border border-indigo-150/40 rounded-xl space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-800 font-sans flex items-center space-x-1.5">
                <Percent className="w-3.5 h-3.5 text-indigo-500" />
                <span>Adjust Partner Revenue Share Allocation Ratio</span>
              </span>
              <span className="font-mono font-bold text-indigo-700">{revSharePct}% Partition</span>
            </div>
            
            <input 
              type="range"
              min="20" 
              max="35" 
              value={revSharePct}
              onChange={(e) => setRevSharePct(parseInt(e.target.value))}
              className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>20% Tier-3 (Standard Integration)</span>
              <span>28% Premium Share Tier</span>
              <span>35% Tier-1 (Enterprise Accelerator)</span>
            </div>
          </div>

          {/* INTERACTIVE REVENUE SHARING LEDGER & CALCULATOR */}
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/80 space-y-4">
            <div className="border-b border-slate-200/60 pb-2">
              <h4 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-wider flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-indigo-500" />
                <span>Interactive Yield & Rev Share Split Modeler</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Customize transaction parameters to simulate partner yield allocations based on your active {revSharePct}% split tier.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Funded Loan Amount */}
              <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                <label className="text-[10px] font-semibold text-slate-500 block">SMB Credit Amount</label>
                <div className="relative">
                  <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold">$</span>
                  <input 
                    type="number"
                    value={calcFundAmount}
                    onChange={(e) => setCalcFundAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full pl-4 pr-1 py-1 text-[11px] font-mono border border-slate-200 rounded text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <input 
                  type="range"
                  min="5000"
                  max="250000"
                  step="5000"
                  value={calcFundAmount}
                  onChange={(e) => setCalcFundAmount(parseInt(e.target.value))}
                  className="w-full h-1 accent-indigo-500 rounded bg-slate-100 cursor-pointer"
                />
              </div>

              {/* Annual Subscription Fee */}
              <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                <label className="text-[10px] font-semibold text-slate-500 block">Annual Subscription</label>
                <div className="relative">
                  <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold">$</span>
                  <input 
                    type="number"
                    value={calcSubFee}
                    onChange={(e) => setCalcSubFee(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full pl-4 pr-1 py-1 text-[11px] font-mono border border-slate-200 rounded text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <input 
                  type="range"
                  min="0"
                  max="10000"
                  step="100"
                  value={calcSubFee}
                  onChange={(e) => setCalcSubFee(parseInt(e.target.value))}
                  className="w-full h-1 accent-indigo-500 rounded bg-slate-100 cursor-pointer"
                />
              </div>

              {/* Repayment Interest Yield */}
              <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                <label className="text-[10px] font-semibold text-slate-500 block">Est. Repayment Interest</label>
                <div className="relative">
                  <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-bold">$</span>
                  <input 
                    type="number"
                    value={calcInterest}
                    onChange={(e) => setCalcInterest(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full pl-4 pr-1 py-1 text-[11px] font-mono border border-slate-200 rounded text-slate-800 focus:outline-none focus:border-indigo-400"
                  />
                </div>
                <input 
                  type="range"
                  min="0"
                  max="30000"
                  step="250"
                  value={calcInterest}
                  onChange={(e) => setCalcInterest(parseInt(e.target.value))}
                  className="w-full h-1 accent-indigo-500 rounded bg-slate-100 cursor-pointer"
                />
              </div>
            </div>

            {/* Live Ledger Calculation Output */}
            <div className="p-3 bg-slate-900 text-indigo-100 rounded-lg space-y-2 border border-slate-800 shadow-inner">
              <div className="flex justify-between items-center text-[10px] border-b border-slate-800 pb-1.5 uppercase font-mono text-slate-400">
                <span>Revenue Split Breakdown (Ledger Preview)</span>
                <span>Formula: (Sub + Interest) * Ratio</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-1">
                <div className="space-y-0.5 border-r border-slate-800">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Gross SMB Yield</span>
                  <span className="text-xs font-black font-mono text-white">${(calcSubFee + calcInterest).toLocaleString()}</span>
                </div>
                <div className="space-y-0.5 border-r border-slate-800">
                  <span className="text-[9px] uppercase tracking-wider text-emerald-400 block">{partnerConfig[partner].name} Share ({revSharePct}%)</span>
                  <span className="text-xs font-black font-mono text-emerald-400">${Math.floor((calcSubFee + calcInterest) * (revSharePct / 100)).toLocaleString()}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] uppercase tracking-wider text-indigo-400 block">FinCore Net Retained</span>
                  <span className="text-xs font-black font-mono text-indigo-300">${Math.floor((calcSubFee + calcInterest) * (1 - revSharePct / 100)).toLocaleString()}</span>
                </div>
              </div>

              <div className="text-[9.5px] text-slate-405 bg-slate-950 p-2 rounded text-center border border-slate-850 font-mono leading-normal">
                {partner === 'shopify' && calcFundAmount === 50000 && calcSubFee === 2700 && calcInterest === 6000 ? (
                  <span className="text-emerald-400 font-bold">✓ Matched standard Shopify Case Study formula: (Subscription: $2,700 + Interest: $6,000) = $8,700 total. Partner receives $2,175, FinCore keeps $6,525.</span>
                ) : (
                  <span>Dynamic telemetry calibration: Invoice payouts settle dynamically every 30 days under secure partition references.</span>
                )}
              </div>
            </div>
          </div>

          {/* Compliance & Isolation checklist metrics */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-widest mb-3 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Compliance & Subtenant Isolation Health Status</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center font-sans text-[11px] leading-relaxed text-slate-600">
              <div className="p-2 bg-white rounded border border-slate-150 font-sans">
                <span className="font-mono font-bold block text-emerald-600">SEC-91 COMPLIANT</span>
                <span className="text-[10px] text-slate-400">Pre-built forms active</span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-150 font-sans">
                <span className="font-mono font-bold block text-emerald-600">WATCHLISTS: SDN</span>
                <span className="text-[10px] text-slate-400">Continuous PEP check</span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-150 font-sans">
                <span className="font-mono font-bold block text-indigo-600">mTLS MESH ACTIVE</span>
                <span className="text-[10px] text-slate-400">Zero clear-text endpoints</span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-150 font-sans">
                <span className="font-mono font-bold block text-emerald-600">ISOLATION CHECK</span>
                <span className="text-[10px] text-slate-400">Strict subtenant partition</span>
              </div>
            </div>
          </div>

        </div>

        {/* 3-Day Quick Start Developer Integration card */}
        <div className="lg:col-span-4 bg-slate-950 text-white rounded-2xl border border-slate-850 p-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-widest font-mono">3-Day SDK Setup Protocol</h3>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Embed credit verification, banking, and flow forecasting products into any ERP dashboard in just 3 days:
            </p>

            <div className="space-y-3 font-sans text-[11px] leading-relaxed">
              <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-lg">
                <span className="block text-indigo-400 font-bold font-mono">Day 1: Setup & Authenticate</span>
                <pre className="text-[10px] text-slate-300 font-mono mt-1 overflow-x-auto p-1.5 bg-slate-950 rounded">
                  {`npm install @fincore/embedded-sdk`}
                </pre>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-lg">
                <span className="block text-emerald-400 font-bold font-mono">Day 2: Insert Embed Widget</span>
                <pre className="text-[10px] text-slate-300 font-mono mt-1 overflow-x-auto p-1.5 bg-slate-950 rounded">
                  {`<FinCoreWidget type="credit_check" />`}
                </pre>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-850 rounded-lg">
                <span className="block text-amber-400 font-bold font-mono">Day 3: Listen with Webhooks</span>
                <pre className="text-[10px] text-slate-300 font-mono mt-1 overflow-x-auto p-1.5 bg-slate-950 rounded">
                  {`sdk.on('credit_approved', cb)`}
                </pre>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 flex items-center justify-between text-slate-500 text-[10px] font-mono">
            <span>VERSION: v5.2_NATIVE_SDK</span>
            <span className="text-indigo-400 font-sans cursor-pointer hover:underline inline-flex items-center space-x-1">
              <span>API Specs</span>
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
        </div>

      </div>

      {/* Interactive REST / GraphQL / Web-Components Explorer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-4 mb-5 gap-4">
          <div>
            <h3 className="text-base font-bold font-sans text-slate-900 flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Terminal className="w-4 h-4" />
              </span>
              <span>Developer Multi-Protocol SDK Playground</span>
            </h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">Toggle between JSON REST feeds, type-safe GraphQL schemas, and embedded whitelabel web elements.</p>
          </div>

          {/* Protocols Tabs */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start md:self-auto">
            <button 
              onClick={() => setActiveSpecTab('rest')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-lg transition-all cursor-pointer ${
                activeSpecTab === 'rest' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              REST Endpoints
            </button>
            <button 
              onClick={() => setActiveSpecTab('graphql')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-lg transition-all cursor-pointer ${
                activeSpecTab === 'graphql' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              GraphQL Engine
            </button>
            <button 
              onClick={() => setActiveSpecTab('components')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-lg transition-all cursor-pointer ${
                activeSpecTab === 'components' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              HTML Custom Elements
            </button>
          </div>
        </div>

        {/* -------------------- TAB: REST ENDPOINTS -------------------- */}
        {activeSpecTab === 'rest' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
              <button 
                onClick={() => { setActiveEndpoint('decision'); setApiResponse(null); }}
                className={`px-3 py-1.5 text-[10.5px] font-mono rounded transition-all cursor-pointer ${
                  activeEndpoint === 'decision' ? 'bg-indigo-550 text-white font-bold' : 'bg-slate-50 text-slate-500 hover:text-slate-800'
                }`}
              >
                POST /v2/smbs/:id/credit/decisions
              </button>
              <button 
                onClick={() => { setActiveEndpoint('score'); setApiResponse(null); }}
                className={`px-3 py-1.5 text-[10.5px] font-mono rounded transition-all cursor-pointer ${
                  activeEndpoint === 'score' ? 'bg-indigo-550 text-white font-bold' : 'bg-slate-50 text-slate-500 hover:text-slate-800'
                }`}
              >
                GET /v2/smbs/:id/credit/score
              </button>
              <button 
                onClick={() => { setActiveEndpoint('fund'); setApiResponse(null); }}
                className={`px-3 py-1.5 text-[10.5px] font-mono rounded transition-all cursor-pointer ${
                  activeEndpoint === 'fund' ? 'bg-indigo-550 text-white font-bold' : 'bg-slate-50 text-slate-500 hover:text-slate-800'
                }`}
              >
                POST /v2/smbs/:id/loans/:loanId/fund
              </button>
              <button 
                onClick={() => { setActiveEndpoint('forecast'); setApiResponse(null); }}
                className={`px-3 py-1.5 text-[10.5px] font-mono rounded transition-all cursor-pointer ${
                  activeEndpoint === 'forecast' ? 'bg-indigo-550 text-white font-bold' : 'bg-slate-50 text-slate-500 hover:text-slate-800'
                }`}
              >
                GET /v2/smbs/:id/forecasts/cash-flow
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-4 bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-widest border-b border-slate-200 pb-2">
                    Query Request Controls
                  </span>
                  <div className="space-y-3 font-sans text-xs">
                    {activeEndpoint === 'decision' && (
                      <>
                        <div className="space-y-2">
                          <label className="font-semibold text-slate-700">Requested Credit Amount</label>
                          <input 
                            type="number"
                            min="10000"
                            max="250000"
                            step="5000"
                            value={requestedAmount}
                            onChange={(e) => setRequestedAmount(parseFloat(e.target.value) || 0)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="font-semibold text-slate-700">Lending Loan Type</label>
                          <select 
                            value={loanType}
                            onChange={(e: any) => setLoanType(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 font-sans"
                          >
                            <option value="revenue_based">Revenue Based Advance</option>
                            <option value="term_loan">Amortized Term Loan</option>
                          </select>
                        </div>
                      </>
                    )}

                    {activeEndpoint === 'score' && (
                      <div className="p-3 bg-white border border-slate-150 rounded-lg space-y-1 text-slate-600">
                        <span className="font-bold text-slate-800">Endpoint target parameter:</span>
                        <p className="font-mono text-[10.5px]">GET /smbs/{partner}_subtenant_99/credit/score</p>
                        <p className="text-[10px] text-slate-400 mt-1">Queries machine learning credit score computed continuously across double-entry transactions.</p>
                      </div>
                    )}

                    {activeEndpoint === 'fund' && (
                      <>
                        <div className="space-y-2">
                          <label className="font-semibold text-slate-700">Disbursement Funding Method</label>
                          <select className="w-full bg-white border border-slate-200 rounded-lg p-2 font-sans">
                            <option value="wire">Federal Reserve Wire System (Immediate)</option>
                            <option value="ach">ACH Automated Clearinghouse (1-Day)</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="font-semibold text-slate-700">Destination Account (Partner's escrow)</label>
                          <input 
                            type="text" 
                            readOnly 
                            value={`acc_escrow_${partner}_subdomain`}
                            className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 font-mono text-[10.5px]"
                          />
                        </div>
                      </>
                    )}

                    {activeEndpoint === 'forecast' && (
                      <div className="p-3 bg-white border border-slate-150 rounded-lg space-y-1.5 text-slate-600">
                        <span className="font-bold text-slate-800">Horizon days parameter:</span>
                        <p className="font-mono text-[10.5px]">?days=90&confidence=95</p>
                        <p className="text-[10px] text-slate-400">Requests three predictive scenarios (Base, Best, Stress) along with confidence interval boundaries.</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-mono mb-1">Raw request URL:</span>
                    <span className="text-[10px] font-mono text-indigo-700 font-bold block bg-white p-2 rounded border border-slate-250 overflow-x-auto">
                      {activeEndpoint === 'decision' && `POST /v2/smbs/${partner}_sub_99/credit/decisions`}
                      {activeEndpoint === 'score' && `GET /v2/smbs/${partner}_sub_99/credit/score`}
                      {activeEndpoint === 'fund' && `POST /v2/smbs/${partner}_sub_99/loans/loan_992x/fund`}
                      {activeEndpoint === 'forecast' && `GET /v2/smbs/${partner}_sub_99/forecasts/cash-flow?days=90`}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={executeApiSimulation}
                  disabled={isLoadingApi}
                  className="w-full bg-indigo-600 hover:bg-indigo-750 disabled:bg-indigo-200 text-white text-xs font-semibold p-3.5 rounded-xl transition-all cursor-pointer shadow-md inline-flex items-center justify-center space-x-2"
                >
                  {isLoadingApi ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Transmitting... IP Layer Check</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-4 h-4" />
                      <span>Send Request Simulator</span>
                    </>
                  )}
                </button>
              </div>

              {/* REST Shell Output terminal screen */}
              <div className="lg:col-span-8 flex flex-col justify-between bg-slate-950 text-white rounded-xl p-4 border border-slate-850 min-h-[300px]">
                <div className="flex justify-between items-center text-[10px] font-mono border-b border-slate-900 pb-3">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-indigo-400">REST Sandbox Response</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-emerald-400 font-bold">LATENCY: 12.5ms</span>
                    <span className="text-slate-500">KEEPALIVE HEADER SECURED</span>
                  </div>
                </div>

                <div className="flex-1 font-mono text-[10.5px] leading-relaxed text-slate-100 py-3 overflow-x-auto whitespace-pre">
                  {isLoadingApi ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2 animate-pulse">
                      <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                      <span>Initiating Envoy proxy & verifying partner TLS signature...</span>
                    </div>
                  ) : apiResponse ? (
                    apiResponse
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center space-y-1 py-8">
                      <Terminal className="w-8 h-8 text-slate-700" />
                      <p>REST logs are currently clean.</p>
                      <p className="text-[9.5px]">Click "Send Request Simulator" to transmit telemetry packets.</p>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono border-t border-slate-900 pt-3 text-slate-500">
                  <span>AUTHENTICATION: Bearer fc-sk_client_{partner}_99x</span>
                  {apiResponse && (
                    <button 
                      onClick={() => handleCopy(apiResponse, 'api_response')}
                      className="hover:text-white inline-flex items-center space-x-1 cursor-pointer transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedText === 'api_response' ? 'Copied Response!' : 'Copy Schema'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB: GRAPHQL ENGINE -------------------- */}
        {activeSpecTab === 'graphql' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row gap-6">
              
              {/* Query Selector Pane */}
              <div className="w-full lg:w-1/3 bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-4">
                <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-widest border-b border-slate-200 pb-2">
                  GraphQL Schema Queries & Mutations
                </span>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-sans font-bold text-slate-500 block uppercase">Select Schema Entry Point</span>
                  
                  <button 
                    onClick={() => { setActiveGraphQLQuery('getSMB'); setGraphqlResponse(null); }}
                    className={`w-full text-left px-3 py-2 text-[11px] font-mono rounded border transition-all flex justify-between items-center ${
                      activeGraphQLQuery === 'getSMB' ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>query GetSMBData</span>
                    <span className="text-[9px] bg-slate-200 text-slate-600 px-1 rounded font-sans uppercase">QUERY</span>
                  </button>

                  <button 
                    onClick={() => { setActiveGraphQLQuery('creditDecision'); setGraphqlResponse(null); }}
                    className={`w-full text-left px-3 py-2 text-[11px] font-mono rounded border transition-all flex justify-between items-center ${
                      activeGraphQLQuery === 'creditDecision' ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>query GetDecision</span>
                    <span className="text-[9px] bg-slate-200 text-slate-600 px-1 rounded font-sans uppercase font-bold text-amber-700 bg-amber-50">QUERY</span>
                  </button>

                  <button 
                    onClick={() => { setActiveGraphQLQuery('cashFlowForecast'); setGraphqlResponse(null); }}
                    className={`w-full text-left px-3 py-2 text-[11px] font-mono rounded border transition-all flex justify-between items-center ${
                      activeGraphQLQuery === 'cashFlowForecast' ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>query GetForecast</span>
                    <span className="text-[9px] bg-slate-200 text-slate-600 px-1 rounded font-sans uppercase">QUERY</span>
                  </button>

                  <button 
                    onClick={() => { setActiveGraphQLQuery('requestLoan'); setGraphqlResponse(null); }}
                    className={`w-full text-left px-3 py-2 text-[11px] font-mono rounded border transition-all flex justify-between items-center ${
                      activeGraphQLQuery === 'requestLoan' ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>mutation RequestLoan</span>
                    <span className="text-[9px] text-indigo-700 bg-indigo-55 px-1 rounded font-sans uppercase font-bold">MUTATION</span>
                  </button>

                  <button 
                    onClick={() => { setActiveGraphQLQuery('applyCreditRequest'); setGraphqlResponse(null); }}
                    className={`w-full text-left px-3 py-2 text-[11px] font-mono rounded border transition-all flex justify-between items-center ${
                      activeGraphQLQuery === 'applyCreditRequest' ? 'bg-indigo-5 /50 border-indigo-200 text-indigo-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>mutation ApplyCredit</span>
                    <span className="text-[9px] text-indigo-700 bg-indigo-55 px-1 rounded font-sans uppercase font-bold">MUTATION</span>
                  </button>
                </div>

                {/* Subtenant Query values block */}
                <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2 text-[11px] text-slate-600 leading-normal">
                  <span className="font-bold text-slate-800 uppercase block text-[10px] tracking-wider">Dynamic Query Variable:</span>
                  <div className="flex justify-between">
                    <span>$id / $smbId:</span>
                    <span className="font-mono bg-slate-100 text-slate-700 px-1.5 rounded">{partner}_smb_442</span>
                  </div>
                  <div className="flex justify-between">
                    <span>$amount:</span>
                    <span className="font-mono bg-slate-100 text-slate-700 px-1.5 rounded">${calcFundAmount.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  onClick={executeGraphQLSimulation}
                  disabled={isLoadingGraphql}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-semibold p-3 rounded-lg flex items-center justify-center space-x-2 transition-all cursor-pointer shadow"
                >
                  {isLoadingGraphql ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Executing GraphQL Query...</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Execute Sandbox Query</span>
                    </>
                  )}
                </button>
              </div>

              {/* GraphQL Sandbox Console */}
              <div className="w-full lg:w-2/3 flex flex-col justify-between bg-slate-950 text-slate-300 rounded-xl p-4 border border-slate-850 min-h-[300px]">
                <div className="flex justify-between items-center text-[10px] font-mono border-b border-slate-900 pb-3">
                  <span className="text-indigo-400 font-bold uppercase tracking-wider">GraphQL Executable Query / Variables</span>
                  <span className="text-slate-500 font-mono">POST /graphql | Application/JSON</span>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 py-3 divide-y md:divide-y-0 md:divide-x divide-slate-900">
                  {/* Left Column: Executed GraphQL Code Block */}
                  <div className="pr-0 md:pr-4 overflow-x-auto">
                    <span className="block text-[9px] uppercase text-slate-500 font-mono mb-1.5 tracking-widest">Active Document:</span>
                    <pre className="text-[10px] font-mono text-slate-300 leading-relaxed leading-normal bg-slate-1000 p-2.5 rounded border border-slate-900">
                      {activeGraphQLQuery === 'getSMB' && `query GetSMBData($id: ID!) {
  smb(id: $id) {
    id
    name
    creditScore {
      score
      tier
      defaultProbability
      factors {
        name
        impact
        interpretation
      }
    }
    accounts {
      id
      balance
    }
    activeLoans {
      id
      amount
    }
  }
}`}
                      {activeGraphQLQuery === 'creditDecision' && `query GetDecision($smbId: ID!, $type: String!) {
  creditDecision(smbId: $smbId, type: $type) {
    id
    decisionStatus
    approvedAmount
    interestRate
    expiresAt
  }
}`}
                      {activeGraphQLQuery === 'cashFlowForecast' && `query GetForecast($smbId: ID!, $days: Int) {
  cashFlowForecast(smbId: $smbId, days: $days) {
    id
    horizonDays
    baseCaseValues
    bestCaseValues
    stressCaseValues
    accuracy
    createdAt
  }
}`}
                      {activeGraphQLQuery === 'requestLoan' && `mutation RequestLoan($smbId: ID!, $amount: Float!, $type: String!) {
  requestLoan(smbId: $smbId, amount: $amount, type: $type) {
    applicationId
    status
    approvedLimit
  }
}`}
                      {activeGraphQLQuery === 'applyCreditRequest' && `mutation ApplyCredit($smbId: ID!, $amount: Float!) {
  applyCreditRequest(smbId: $smbId, amount: $amount) {
    loanId
    status
    disbursedAt
  }
}`}
                    </pre>
                  </div>

                  {/* Right Column: Simulated JSON Response */}
                  <div className="pl-0 md:pl-4 pt-4 md:pt-0 overflow-x-auto">
                    <span className="block text-[9px] uppercase text-slate-500 font-mono mb-1.5 tracking-widest text-indigo-400">Response Object:</span>
                    {isLoadingGraphql ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2 animate-pulse font-mono py-8">
                        <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                        <span>Querying AST nodes on GraphQL Engine...</span>
                      </div>
                    ) : graphqlResponse ? (
                      <pre className="text-[10px] font-mono text-emerald-400 leading-normal leading-relaxed bg-slate-1000 p-2.5 rounded border border-slate-900">
                        {graphqlResponse}
                      </pre>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-slate-600 py-8 text-center text-[10px]">
                        <Terminal className="w-5 h-5 text-slate-800 mb-1.5" />
                        <span>Console output empty.</span>
                        <p>Click "Execute Sandbox Query" to fetch GraphQL JSON schema nodes.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-mono border-t border-slate-900 pt-3 text-slate-500">
                  <span>AST SCHEMA PARSED SUCCESSFUL</span>
                  {graphqlResponse && (
                    <button 
                      onClick={() => handleCopy(graphqlResponse, 'gql_response')}
                      className="hover:text-white inline-flex items-center space-x-1 cursor-pointer transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedText === 'gql_response' ? 'Copied Response!' : 'Copy Object'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Static Schematic Documentation Box according to the spec */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-2 mb-3">
                Pre-Compiled SDL Schema Types Definition Reference (.graphqls)
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] font-mono leading-relaxed leading-normal text-slate-600">
                <div className="bg-white p-3 rounded border border-slate-150 space-y-1">
                  <span className="font-bold text-indigo-600">type SMB</span>
                  <pre className="text-[9px] text-slate-500">
{`type SMB {
  id: ID!
  name: String!
  creditScore: CreditScore!
  accounts: [Account!]!
  activeLoans: [Loan!]!
  forecast: CashFlowForecast
  transactions(first: Int): TransactionConnection!
}`}
                  </pre>
                </div>

                <div className="bg-white p-3 rounded border border-slate-150 space-y-1">
                  <span className="font-bold text-indigo-600">type CreditScore</span>
                  <pre className="text-[9px] text-slate-500">
{`type CreditScore {
  score: Int!
  tier: String!
  defaultProbability: Float!
  factors: [CreditFactor!]!
  expiresAt: DateTime!
}`}
                  </pre>
                </div>

                <div className="bg-white p-3 rounded border border-slate-150 space-y-1">
                  <span className="font-bold text-indigo-600">type CashFlowForecast</span>
                  <pre className="text-[9px] text-slate-500">
{`type CashFlowForecast {
  id: ID!
  horizonDays: Int!
  baseCaseValues: [Float!]!
  bestCaseValues: [Float!]!
  stressCaseValues: [Float!]!
  accuracy: Float!
  createdAt: DateTime!
}`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB: WHITE-LABEL WEB-COMPONENTS -------------------- */}
        {activeSpecTab === 'components' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="block text-[10.5px] font-bold text-slate-800 font-sans uppercase tracking-wider mb-2">
                Copy-Paste Embedded Web Widget HTML Custom Elements (White-Label)
              </span>
              <p className="text-xs text-slate-500 leading-normal mb-4">
                Our pre-built custom HTML tags let embeded partners host highly precise FinCore experiences inside their dashboard without code complexity. These tags compile dynamically based on the customization settings configured in the playground above.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Credit Widget Element selection */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase font-mono block">Custom Credit Widget</span>
                    <span className="font-bold text-xs text-slate-800 block">&lt;fincore-credit-widget&gt;</span>
                    <p className="text-[10px] text-slate-400">Renders localized credit limits, score impact analysis, what-if sliders, and legal KYB acceptance prompts.</p>
                  </div>
                  
                  <div className="bg-slate-900 text-slate-300 p-2.5 rounded font-mono text-[9px] overflow-auto select-all max-h-[80px] leading-tight">
{`<fincore-credit-widget
  partner-id="${partner}_789"
  accent-color="${widgetAccent}"
  theme="${widgetBg}"
  border-radius="${widgetRadius}px"
  product-type="${loanType}"
  approved-limit="${calcFundAmount}">
</fincore-credit-widget>`}
                  </div>

                  <button 
                    onClick={() => handleCopy(`<fincore-credit-widget partner-id="${partner}_789" accent-color="${widgetAccent}" theme="${widgetBg}" border-radius="${widgetRadius}px" product-type="${loanType}" approved-limit="${calcFundAmount}"></fincore-credit-widget>`, 'badge_credit_widget')}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white font-semibold text-[10.5px] p-2 rounded transition-colors text-center cursor-pointer font-sans"
                  >
                    {copiedText === 'badge_credit_widget' ? 'Copied HTML Widget!' : 'Copy Code Snippet'}
                  </button>
                </div>

                {/* Forecast Widget Element Selection */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-600 uppercase font-mono block">Custom Forecast Widget</span>
                    <span className="font-bold text-xs text-slate-800 block">&lt;fincore-forecast-widget&gt;</span>
                    <p className="text-[10px] text-slate-400">Renders real-time 90-day cash flow charts, confidence buffers, stress cases, and tax liabilities summary balances.</p>
                  </div>
                  
                  <div className="bg-slate-900 text-slate-300 p-2.5 rounded font-mono text-[9px] overflow-auto select-all max-h-[80px] leading-tight">
{`<fincore-forecast-widget
  partner-id="${partner}_789"
  theme="${widgetBg}"
  horizon-days="90"
  fidelity-sla="0.94"
  accent-color="${widgetAccent}">
</fincore-forecast-widget>`}
                  </div>

                  <button 
                    onClick={() => handleCopy(`<fincore-forecast-widget partner-id="${partner}_789" theme="${widgetBg}" horizon-days="90" fidelity-sla="0.94" accent-color="${widgetAccent}"></fincore-forecast-widget>`, 'badge_forecast_widget')}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white font-semibold text-[10.5px] p-2 rounded transition-colors text-center cursor-pointer font-sans"
                  >
                    {copiedText === 'badge_forecast_widget' ? 'Copied HTML Widget!' : 'Copy Code Snippet'}
                  </button>
                </div>

                {/* Ledger Transactions Widget selection */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase font-mono block">Custom Ledger Transactions</span>
                    <span className="font-bold text-xs text-slate-800 block">&lt;fincore-transactions&gt;</span>
                    <p className="text-[10px] text-slate-400">Displays real-time double-entry financial journals directly synced within partner isolated ledger database partitions.</p>
                  </div>
                  
                  <div className="bg-slate-900 text-slate-300 p-2.5 rounded font-mono text-[9px] overflow-auto select-all max-h-[80px] leading-tight">
{`<fincore-transactions
  partner-id="${partner}_789"
  theme="${widgetBg}"
  max-feed="20"
  accent-color="${widgetAccent}">
</fincore-transactions>`}
                  </div>

                  <button 
                    onClick={() => handleCopy(`<fincore-transactions partner-id="${partner}_789" theme="${widgetBg}" max-feed="20" accent-color="${widgetAccent}"></fincore-transactions>`, 'badge_transactions_widget')}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white font-semibold text-[10.5px] p-2 rounded transition-colors text-center cursor-pointer font-sans"
                  >
                    {copiedText === 'badge_transactions_widget' ? 'Copied HTML Widget!' : 'Copy Code Snippet'}
                  </button>
                </div>

              </div>
            </div>

            {/* Quick Component Implementation Guidelines */}
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-xs font-bold text-indigo-900 block font-sans">Integrating custom tags require zero custom bundling</span>
                <p className="text-[11px] text-indigo-700 leading-normal max-w-xl">
                  Simply load the CDN SDK bundler `fincore-embedded-loader.js` once in your HTML index file, and all micro-components will immediately mount natively and bind to the shadow DOM.
                </p>
              </div>
              <pre className="p-2.5 bg-slate-950 text-indigo-300 font-mono text-[9px] rounded border border-slate-900 text-left select-all">
{`<!-- CDN link -->
<script src="https://cdn.fincore.com/v5/embedded-loader.js"></script>`}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Sub-tenant isolation visualization with query testing */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 mb-4 gap-4">
          <div>
            <h3 className="text-base font-bold font-sans text-slate-900">Logical Sub-Tenant Isolation Partitioning</h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">Enforces physical database compartment isolation. Absolutely zero bleed-ratio across partners' databases.</p>
          </div>

          {/* Compartment selection */}
          <div className="flex space-x-1.5 items-center">
            <span className="text-xs text-slate-600 font-semibold font-sans">Active Sandbox Namespace:</span>
            <select 
              value={selectedIsolationSegment}
              onChange={(e: any) => setSelectedIsolationSegment(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-mono"
            >
              <option value="shopify_123">Shopify Compartment Partition</option>
              <option value="toast_456">Toast POS Compartment Partition</option>
              <option value="qbo_789">QuickBooks Compartment Partition</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          <div className="lg:col-span-5 text-xs space-y-4 font-sans leading-relaxed text-slate-600">
            <p>
              In multi-distribution credit systems, physical database safety is paramount. FinCore safeguards partner accounts via <span className="font-semibold text-slate-900">Logical Partitioning Tables</span>. Each API request extracts partner namespaces directly from authorized JWT claims, injecting strict context scoping.
            </p>

            <div className="space-y-2 border-l-2 border-indigo-500 pl-4 bg-indigo-50/20 py-2.5 rounded-r-xl">
              <span className="font-semibold text-slate-900 block font-sans">Strict Isolation Guarantee Highlights:</span>
              <ul className="list-disc list-inside space-y-1.5 text-[11px] text-slate-500">
                <li>Logical namespaces enforced globally at DB driver layers.</li>
                <li>Zero database-sharing across distinct partner portfolios.</li>
                <li>Isolated, geography-bound PostgreSQL partitions matching GDPR guidelines.</li>
                <li>Dynamic sub-tenant isolation testing via partition query simulator.</li>
              </ul>
            </div>

            <button 
              onClick={queryTenantIsolation}
              className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-xs py-3 px-4 rounded-xl transition-all cursor-pointer shadow inline-flex items-center space-x-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Query Isolated database rows</span>
            </button>
          </div>

          <div className="lg:col-span-7 bg-slate-950 rounded-xl p-4 border border-slate-850 flex flex-col justify-between">
            <span className="block text-[9.5px] text-slate-500 font-mono uppercase tracking-wider mb-2">Isolated PostgreSQL Console logs</span>
            <pre className="text-[10px] font-mono text-emerald-400 overflow-x-auto flex-1 min-h-[140px] whitespace-pre-wrap leading-relaxed">
              {isolationQueryResult || `-- Click "Query Isolated database rows" to fire query statements.\n-- Active Namespace filters isolate query checks to ${selectedIsolationSegment}.`}
            </pre>
            <div className="text-[9px] text-slate-500 font-mono border-t border-slate-900 pt-2 mt-2">
              STATEMENT LOG: 100% SECURE SUBTENANT BOUNDS
            </div>
          </div>

        </div>
      </div>

      {/* Widget Customizer Customizer & Live White-label preview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
        <div className="border-b border-slate-100 pb-4 mb-4">
          <h3 className="text-base font-bold font-sans text-slate-900">Partner White-Label Credit & Flow Customizer Playground</h3>
          <p className="text-xs text-slate-400 font-sans mt-0.5">Customize accent boundaries, font pairings, and widgets and inspect immediate rendering results</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Customizer sidebar inputs */}
          <div className="lg:col-span-4 bg-slate-50 p-4 border border-slate-250 rounded-xl space-y-4">
            <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-widest border-b border-slate-200 pb-2">
              Visual Customizer Configs
            </span>

            {/* Title entry */}
            <div className="space-y-1.5 text-xs font-sans">
              <label className="font-semibold text-slate-700">Embedded Card Header</label>
              <input 
                type="text" 
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 font-medium"
              />
            </div>

            {/* Accent Color picker */}
            <div className="space-y-2 text-xs font-sans">
              <label className="font-semibold text-slate-700 block">Accent Brand Color</label>
              <div className="flex items-center space-x-2">
                <input 
                  type="color" 
                  value={widgetAccent}
                  onChange={(e) => setWidgetAccent(e.target.value)}
                  className="w-10 h-10 border border-slate-200 rounded cursor-pointer p-0 bg-transparent"
                />
                <span className="font-mono text-slate-600 text-xs uppercase">{widgetAccent}</span>
              </div>
            </div>

            {/* Background picker */}
            <div className="space-y-1.5 text-xs font-sans">
              <label className="font-semibold text-slate-700">Widget Dark/Light Theme</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setWidgetBg('light')}
                  className={`p-2 border rounded-xl text-center cursor-pointer font-medium transition-all ${
                    widgetBg === 'light' ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/10 text-slate-950' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  Light Theme
                </button>
                <button 
                  onClick={() => setWidgetBg('dark')}
                  className={`p-2 border rounded-xl text-center cursor-pointer font-medium transition-all ${
                    widgetBg === 'dark' ? 'bg-slate-900 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  Dark Theme
                </button>
              </div>
            </div>

            {/* Corner Radius */}
            <div className="space-y-1.5 text-xs font-sans">
              <div className="flex justify-between items-center">
                <label className="font-semibold text-slate-700">Corner Radius</label>
                <span className="font-mono text-slate-500 font-semibold">{widgetRadius}px</span>
              </div>
              <input 
                type="range"
                min="0" 
                max="24" 
                value={widgetRadius}
                onChange={(e) => setWidgetRadius(parseInt(e.target.value))}
                className="w-full accent-indigo-650 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Font selector */}
            <div className="space-y-1.5 text-xs font-sans">
              <label className="font-semibold text-slate-700">Display Font pairing</label>
              <div className="grid grid-cols-3 gap-2">
                {['sans', 'mono', 'serif'].map((f: any) => (
                  <button 
                    key={f}
                    onClick={() => setWidgetFont(f)}
                    className={`p-1.5 border rounded text-xs capitalize cursor-pointer font-bold ${
                      widgetFont === f ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Live White-Label Component Mock Preview */}
          <div className="lg:col-span-8 space-y-6">
            <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">
              Live White-Label embedded Preview Workspace
            </span>

            <div className="p-8 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center">
              
              {/* Dynamic Embed Widget Frame */}
              <div 
                className={`w-full max-w-md p-6 shadow-2xl border transition-all ${fontClass} ${
                  widgetBg === 'light' ? 'bg-white text-slate-950 border-slate-200' : 'bg-slate-950 text-white border-slate-850'
                }`}
                style={{ borderRadius: radiusClass }}
              >
                <div className="flex items-center justify-between border-b pb-4 mb-4 border-slate-200/50">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                      style={{ backgroundColor: widgetAccent }}
                    >
                      {partner === 'shopify' ? 'S' : partner === 'toast' ? 'T' : 'Q'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold leading-none">{partnerConfig[partner].name}</h4>
                      <span className="text-[8.5px] text-slate-400 tracking-wider">SECURE FINCORE COMPARTMENT</span>
                    </div>
                  </div>
                  <span className="text-[9px] bg-indigo-50 border border-indigo-150 text-indigo-700 px-2 py-0.5 rounded font-mono uppercase font-bold">
                    WHITELABEL ACTIVE
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block tracking-widest">Available Credit Advance</span>
                    <h3 className="text-2xl font-black font-sans leading-none" style={{ color: widgetAccent }}>
                      $50,000
                    </h3>
                    <p className="text-[10px] text-slate-400">Yield APR: 4.50% | Term days: 12 Months Net repayment</p>
                  </div>

                  <div className="bg-slate-50/50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200/50 dark:border-slate-800 space-y-2 text-xs">
                    <span className="font-semibold block">Pre-flight verification checklist:</span>
                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex items-center space-x-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>KYB Verification: Clean incorporation registry matches</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Director screening: SDN/OFAC screening passed</span>
                      </div>
                    </div>
                  </div>

                  {!isDisbursed ? (
                    <button 
                      onClick={() => setIsDisbursed(true)}
                      className="w-full text-white font-semibold text-xs p-3.5 transition-all text-center cursor-pointer shadow-md"
                      style={{ backgroundColor: widgetAccent, borderRadius: radiusClass }}
                    >
                      Accept Capital Advance & Disburse Funds
                    </button>
                  ) : (
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-150 text-emerald-950 dark:text-emerald-300 font-sans text-xs text-center space-y-1 border-t border-emerald-300/40">
                      <p className="font-bold text-sm">Disbursement successful!</p>
                      <p>Advanced $50,000 immediately to partner escrow account via Fed-Wire under reference wir_9921c88.</p>
                      <button 
                        onClick={() => setIsDisbursed(false)}
                        className="mt-3 text-[10px] underline hover:text-emerald-700 cursor-pointer block mx-auto text-slate-400 hover:text-slate-200"
                      >
                        Reset Widget Demo
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Real-time Simulated webhooks events stream log terminal */}
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-3 gap-3">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-white font-sans flex items-center space-x-2">
              <Radio className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span>Embedded Event Stream (Live Webhooks logs)</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time callbacks notifying partner databases of transactions and scoring updates</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => triggerSimulatedEvent('approved')}
              className="bg-slate-950 border border-slate-850 hover:bg-slate-900 transition-colors text-[10px] text-indigo-400 font-sans py-1.5 px-3 rounded-lg cursor-pointer"
            >
              Simulate: Credit Decision Approved
            </button>
            <button 
              onClick={() => triggerSimulatedEvent('settled')}
              className="bg-slate-950 border border-slate-850 hover:bg-slate-900 transition-colors text-[10px] text-emerald-400 font-sans py-1.5 px-3 rounded-lg cursor-pointer"
            >
              Simulate: Settlement Transfer Posted
            </button>
            <button 
              onClick={() => triggerSimulatedEvent('forecast_updated')}
              className="bg-slate-950 border border-slate-850 hover:bg-slate-900 transition-colors text-[10px] text-amber-400 font-sans py-1.5 px-3 rounded-lg cursor-pointer"
            >
              Simulate: Forecast Recalculated
            </button>
          </div>
        </div>

        <div className="space-y-2 max-h-[250px] overflow-y-auto scrollbar-thin">
          {webhooksFeed.map((evt) => (
            <div key={evt.id} className="p-3 bg-slate-950 border border-slate-900 rounded-lg space-y-2 text-[10.5px] font-mono text-indigo-300">
              <div className="flex justify-between items-center text-[9px] text-slate-500 border-b border-slate-900 pb-1.5">
                <span className="text-indigo-400 font-bold block">{evt.event}</span>
                <span>Timestamp: {evt.timestamp}</span>
              </div>
              <pre className="text-slate-300 overflow-x-auto whitespace-pre leading-relaxed font-mono">
                {evt.payload}
              </pre>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
