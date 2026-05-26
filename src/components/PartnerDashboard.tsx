import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  TrendingUp, 
  Terminal, 
  HelpCircle, 
  Search, 
  Filter, 
  Download, 
  Key, 
  RefreshCw, 
  Play, 
  Send, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle, 
  CheckCircle2, 
  Activity, 
  Percent, 
  ShieldAlert, 
  DollarSign, 
  Layers, 
  FileText, 
  Check, 
  Plus, 
  Trash2, 
  Copy,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Shield
} from 'lucide-react';

// Interfaces
interface SMBProfile {
  id: string;
  name: string;
  industry: 'Retail' | 'SaaS' | 'Restaurant' | 'Healthcare' | 'Services';
  product: 'Term Loan' | 'Revenue Based' | 'Cash Advance';
  creditTier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  score: number;
  avgLoanSize: number;
  adoptionRatePct: number;
  defaultRatePct: number;
  integratedAt: string;
  status: 'active' | 'pending' | 'suspended';
  monthlyRevenue: number;
  ledgerBalance: number;
}

interface ApiKey {
  id: string;
  token: string;
  created: string;
  permissions: string[];
  status: 'active' | 'revoked';
}

interface WebhookSimEvent {
  id: string;
  timestamp: string;
  type: string;
  status: '200_OK' | '500_ERR' | '401_UNAUTH';
  payload: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'finbot';
  text: string;
  timestamp: string;
}

const mockSMBs: SMBProfile[] = [
  { id: 'smb-01', name: 'Acme Retailers LLC', industry: 'Retail', product: 'Revenue Based', creditTier: 'Tier 1', score: 765, avgLoanSize: 85000, adoptionRatePct: 94, defaultRatePct: 0.12, integratedAt: '2025-11-12', status: 'active', monthlyRevenue: 12500, ledgerBalance: 42000 },
  { id: 'smb-02', name: 'Pixel Tech Solutions', industry: 'SaaS', product: 'Term Loan', creditTier: 'Tier 2', score: 710, avgLoanSize: 120000, adoptionRatePct: 88, defaultRatePct: 0.45, integratedAt: '2026-01-15', status: 'active', monthlyRevenue: 18400, ledgerBalance: 61000 },
  { id: 'smb-03', name: 'Le Bistro Gastronomy', industry: 'Restaurant', product: 'Cash Advance', creditTier: 'Tier 3', score: 620, avgLoanSize: 45000, adoptionRatePct: 76, defaultRatePct: 1.85, integratedAt: '2026-02-01', status: 'active', monthlyRevenue: 9500, ledgerBalance: 15400 },
  { id: 'smb-04', name: 'Pine Dental Partners', industry: 'Healthcare', product: 'Term Loan', creditTier: 'Tier 1', score: 785, avgLoanSize: 150000, adoptionRatePct: 96, defaultRatePct: 0.08, integratedAt: '2025-08-20', status: 'active', monthlyRevenue: 24000, ledgerBalance: 98000 },
  { id: 'smb-05', name: 'Omega Logistics & Deliveries', industry: 'Services', product: 'Revenue Based', creditTier: 'Tier 2', score: 690, avgLoanSize: 75000, adoptionRatePct: 82, defaultRatePct: 0.65, integratedAt: '2026-03-10', status: 'active', monthlyRevenue: 14000, ledgerBalance: 32500 },
  { id: 'smb-06', name: 'Bloom Florists Group', industry: 'Retail', product: 'Cash Advance', creditTier: 'Tier 3', score: 605, avgLoanSize: 30000, adoptionRatePct: 71, defaultRatePct: 2.10, integratedAt: '2026-04-05', status: 'pending', monthlyRevenue: 5200, ledgerBalance: 8100 },
  { id: 'smb-07', name: 'ByteSized Mobile Inc', industry: 'SaaS', product: 'Revenue Based', creditTier: 'Tier 1', score: 745, avgLoanSize: 110000, adoptionRatePct: 91, defaultRatePct: 0.22, integratedAt: '2026-02-18', status: 'active', monthlyRevenue: 16500, ledgerBalance: 51200 },
  { id: 'smb-08', name: 'Spicy Wok Franchise', industry: 'Restaurant', product: 'Cash Advance', creditTier: 'Tier 2', score: 675, avgLoanSize: 55000, adoptionRatePct: 84, defaultRatePct: 0.95, integratedAt: '2026-01-22', status: 'active', monthlyRevenue: 11200, ledgerBalance: 21500 },
  { id: 'smb-09', name: 'Vanguard Legal Corp', industry: 'Services', product: 'Term Loan', creditTier: 'Tier 1', score: 790, avgLoanSize: 200000, adoptionRatePct: 98, defaultRatePct: 0.05, integratedAt: '2025-06-14', status: 'active', monthlyRevenue: 31000, ledgerBalance: 124000 }
];

export default function PartnerDashboard() {
  // Navigation State
  const [activePortalTab, setActivePortalTab] = useState<'overview' | 'smbs' | 'revenue' | 'api' | 'support'>('overview');
  const [partnerType, setPartnerType] = useState<'shopify' | 'toast' | 'qbo'>('shopify');

  // Interactive configurations based on selected partner view
  const partnerMetadata = {
    shopify: {
      name: 'Shopify Embedded Finance Portal',
      integrationsCount: 45000,
      avgCreditScore: 734,
      adoptionRate: 8.4,
      monthlyRev: 182000,
      ytdRev: 1050000,
      uptime: '99.98%',
      avgIntegrationTime: 2.3,
      avgLoanSize: 84500,
      defaultRate: 0.34,
      latency: 48,
      errorRate: 0.04
    },
    toast: {
      name: 'Toast POS Capital Center',
      integrationsCount: 28400,
      avgCreditScore: 712,
      adoptionRate: 11.2,
      monthlyRev: 145000,
      ytdRev: 864000,
      uptime: '99.95%',
      avgIntegrationTime: 2.7,
      avgLoanSize: 52000,
      defaultRate: 0.68,
      latency: 54,
      errorRate: 0.08
    },
    qbo: {
      name: 'QuickBooks Ledger Advance',
      integrationsCount: 88200,
      avgCreditScore: 755,
      adoptionRate: 6.9,
      monthlyRev: 320000,
      ytdRev: 2120000,
      uptime: '99.99%',
      avgIntegrationTime: 1.8,
      avgLoanSize: 115000,
      defaultRate: 0.18,
      latency: 42,
      errorRate: 0.01
    }
  };

  const partner = partnerMetadata[partnerType];

  // Filters State for SMBs
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [selectedSMB, setSelectedSMB] = useState<SMBProfile | null>(null);

  // API State
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: 'key-1', token: 'fc_live_pk_shopify_9921bc8201a74d28', created: '2025-11-12T14:24:00Z', permissions: ['decision.read', 'disbusement.write'], status: 'active' },
    { id: 'key-2', token: 'fc_live_sk_shopify_ff7102e3b2c1f938', created: '2025-11-12T14:25:30Z', permissions: ['decision.read', 'decision.write', 'disbursement.write', 'forecast.read'], status: 'active' }
  ]);
  const [newKeyPermissions, setNewKeyPermissions] = useState({
    'decision.read': true,
    'decision.write': true,
    'disbursement.write': false,
    'forecast.read': true
  });
  const [rateLimitValue, setRateLimitValue] = useState(2500);

  // Webhook State
  const [webhookUrl, setWebhookUrl] = useState('https://api.partner-services.com/fincore-ingest');
  const [webhookEventsList, setWebhookEventsList] = useState<WebhookSimEvent[]>([
    { id: 'wh-ev-01', timestamp: '2026-05-26T10:24:12Z', type: 'smb.credit_decision.approved', status: '200_OK', payload: '{"decision_id":"dec_shopify_881","smb_id":"smb_442a","amount":50000,"apr":0.045}' },
    { id: 'wh-ev-02', timestamp: '2026-05-26T10:18:45Z', type: 'smb.loan.disbursed', status: '200_OK', payload: '{"loan_id":"lon_shopify_22x","clearing_ref":"fed_wire_9901","disbursed_amount":50000}' },
    { id: 'wh-ev-03', timestamp: '2026-05-26T09:45:00Z', type: 'smb.forecast.recalculated', status: '200_OK', payload: '{"forecast_id":"fcst_shopify_992","horizon_days":90,"confidence_pct":94.2}' }
  ]);

  // Support State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 'msg-1', sender: 'finbot', text: 'Welcome to FinCore Partner Support. My name is Amanda, a senior financial cloud service engineer. How can I assist you with your subtenant credentialing, mTLS isolation segments, or ledger queries today?', timestamp: 'Right Now' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [supportSubTab, setSupportSubTab] = useState<'sandbox' | 'database_metrics'>('sandbox');

  // Playground States
  const [playgroundAmount, setPlaygroundAmount] = useState(50000);
  const [playgroundTerm, setPlaygroundTerm] = useState(12);
  const [playgroundResult, setPlaygroundResult] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Alert State for copied texts
  const [copiedMessage, setCopiedMessage] = useState<string | null>(null);

  const displayCopyAlert = (text: string) => {
    setCopiedMessage(text);
    setTimeout(() => setCopiedMessage(null), 2500);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    displayCopyAlert('Copied to clipboard');
  };

  const generateApiKey = () => {
    const scopes = Object.entries(newKeyPermissions)
      .filter(([_, value]) => value)
      .map(([key]) => key);
    
    if (scopes.length === 0) {
      alert('Please check at least one permission scope.');
      return;
    }

    const randomHex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const prefixes = { shopify: 'shopify', toast: 'toast', qbo: 'qbo' };
    const prefix = prefixes[partnerType];
    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      token: `fc_live_sk_${prefix}_${randomHex}`,
      created: new Date().toISOString(),
      permissions: scopes,
      status: 'active'
    };

    setApiKeys([...apiKeys, newKey]);
    displayCopyAlert('New API key generated successfully!');
  };

  const revokeApiKey = (id: string) => {
    setApiKeys(apiKeys.map(k => k.id === id ? { ...k, status: 'revoked' } : k));
    displayCopyAlert('API Key Revoked');
  };

  const fireWebhookSimulation = (type: string) => {
    const now = new Date().toISOString();
    const id = `wh-ev-sim-${Math.floor(Math.random() * 9000 + 1000)}`;
    let payload = '';

    if (type === 'decision') {
      payload = JSON.stringify({
        event: 'smb.credit_decision.approved',
        timestamp: now,
        partner: partnerType,
        data: {
          decision_id: `dec_${partnerType}_${Math.floor(Math.random() * 9000 + 1000)}`,
          subtenant_id: `smb_segment_${Math.floor(Math.random() * 90 + 10)}`,
          approved_amount: partner.avgLoanSize,
          calculated_interest: Math.floor(partner.avgLoanSize * 0.08),
          score_tier: partner.avgCreditScore > 730 ? 'TIER_1_SUPERIOR' : 'TIER_2_BALANCED'
        }
      }, null, 2);
    } else if (type === 'disbursed') {
      payload = JSON.stringify({
        event: 'smb.loan.disbursed',
        timestamp: now,
        partner: partnerType,
        data: {
          loan_id: `lon_${partnerType}_${Math.floor(Math.random() * 9000 + 1000)}`,
          disbursed_funds: partner.avgLoanSize,
          routing_channel: 'FRB_WIRE_NETWORK',
          destination_escrow: `acc_escrow_${partnerType}_332`
        }
      }, null, 2);
    } else {
      payload = JSON.stringify({
        event: 'smb.compliance_alert.triggered',
        timestamp: now,
        partner: partnerType,
        data: {
          alert_id: `alt_${partnerType}_882x`,
          severity: 'CRITICAL_WARNING',
          type: 'PAYROLL_FLOW_FALLOFF',
          description: 'Subtenant liquid buffer decreases below mandatory 10-day operational margin'
        }
      }, null, 2);
    }

    const newWh: WebhookSimEvent = {
      id,
      timestamp: now,
      type: type === 'decision' ? 'smb.credit_decision.approved' : type === 'disbursed' ? 'smb.loan.disbursed' : 'smb.compliance.alert',
      status: Math.random() > 0.05 ? '200_OK' : '500_ERR',
      payload
    };

    setWebhookEventsList([newWh, ...webhookEventsList]);
    displayCopyAlert('Webhook payload sent and recorded!');
  };

  // Chat message send handler
  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: chatInput,
      timestamp: 'Just now'
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      let botResponse = '';
      const txt = chatInput.toLowerCase();
      if (txt.includes('key') || txt.includes('auth') || txt.includes('token')) {
        botResponse = "Regarding API authorization, your current environment enforces mutual TLS 1.3 coupled with custom Open Policy Agent permissions. Ensure the 'X-Fincore-Signature' is concatenated as hmac-sha256 using the key details listed in the 'API Management' tab.";
      } else if (txt.includes('webhook') || txt.includes('listen')) {
        botResponse = "Under stood! Webhook events stream securely over port 443 with TLS handshakes. You can verify the incoming message cryptographic signatures using the webhook validation schema. Be sure to trigger individual simulations inside the API Management console.";
      } else if (txt.includes('repayment') || txt.includes('split') || txt.includes('revenue')) {
        botResponse = "Revenue splits are automatically deducted via double-entry ledger transactions post payouts. Your current split tier generates a dynamic " + (partnerType === 'shopify' ? '25%' : partnerType === 'toast' ? '30%' : '20%') + " split directly visible inside clickhouse queries.";
      } else {
        botResponse = "Acknowledged. Let me search our localized database indexes for this concern. If this involves regional subtenant compliance (M-91 audit logs), you can download the CSV profile via the SMB Directory tab.";
      }

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'finbot',
        text: botResponse,
        timestamp: 'Right Now'
      };
      setChatMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  // Run Playground API Request
  const runPlaygroundRequest = () => {
    setIsPlaying(true);
    setPlaygroundResult(null);
    setTimeout(() => {
      setIsPlaying(false);
      const interest = Math.floor(playgroundAmount * 0.045);
      const fee = Math.floor(playgroundAmount * 0.015);
      const dailyRepay = Math.floor((playgroundAmount + interest + fee) / (playgroundTerm * 30));
      setPlaygroundResult(JSON.stringify({
        status: "SUCCESS",
        timestamp: new Date().toISOString(),
        request_id: `req_playground_${Math.floor(Math.random() * 90000 + 10000)}`,
        data: {
          principal_disbursed: playgroundAmount,
          term_months: playgroundTerm,
          rates_and_pricing: {
            stated_apr_repayment: 0.045,
            interest_yield_est: interest,
            origination_clearing_fee: fee,
            total_repayable: playgroundAmount + interest + fee
          },
          repayment_schedule: {
            frequency: "DAILY_AUTOMATED_LEDGER_LED",
            estimated_daily_amortization: dailyRepay,
            payout_destination_routing: `acc_payout_${partnerType}_78x`
          }
        }
      }, null, 2));
    }, 800);
  };

  // Export SMBs list to CSV
  const exportToCSV = () => {
    const headers = 'ID,Name,Industry,Loan Product,Credit Tier,Credit Score,Average Loan Size,Default Rate (%),Monthly Revenue ($),Ledger Balance ($),Status,Timestamp\n';
    const rows = filteredSMBs.map(smb => (
      `${smb.id},"${smb.name}",${smb.industry},"${smb.product}",${smb.creditTier},${smb.score},${smb.avgLoanSize},${smb.defaultRatePct},${smb.monthlyRevenue},${smb.ledgerBalance},${smb.status},"${smb.integratedAt}"`
    )).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `fincore_subtenant_metrics_${partnerType}_${new Date().toISOString().split('T')[0]}.csv`);
    a.click();
    displayCopyAlert('Subtenant database CSV trigger generated and exported.');
  };

  // Filter logic
  const filteredSMBs = mockSMBs.filter(smb => {
    const matchesSearch = smb.name.toLowerCase().includes(searchQuery.toLowerCase()) || smb.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = industryFilter === 'all' || smb.industry === industryFilter;
    const matchesProduct = productFilter === 'all' || smb.product === productFilter;
    const matchesTier = tierFilter === 'all' || smb.creditTier === tierFilter;
    return matchesSearch && matchesIndustry && matchesProduct && matchesTier;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="partner-dashboard-wrapper">
      
      {/* Dynamic Copied Notification */}
      <AnimatePresence>
        {copiedMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-indigo-400 font-mono text-xs px-4 py-3 rounded-xl border border-indigo-500/30 shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{copiedMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner Control Rail */}
      <div className="bg-slate-900 border-b border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-600 rounded-lg text-white">
              <LayoutDashboard className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight font-sans text-white">Global Partner Dashboard & Management Portal</h2>
          </div>
          <p className="text-xs text-indigo-200">
            Monitor real-time subtenants, track revenue splits, configure API tokens, test webhooks, and chat with FinCore core engineering.
          </p>
        </div>

        {/* Selected Partner View Selector */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start md:self-center">
          <button 
            onClick={() => setPartnerType('shopify')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              partnerType === 'shopify' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Shopify View
          </button>
          <button 
            onClick={() => setPartnerType('toast')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              partnerType === 'toast' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Toast View
          </button>
          <button 
            onClick={() => setPartnerType('qbo')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              partnerType === 'qbo' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            QBO View
          </button>
        </div>
      </div>

      {/* Primary Sub-Tabs Navigation */}
      <div className="border-b border-slate-200 flex flex-wrap gap-1 bg-slate-50 px-4 pt-3">
        <button 
          onClick={() => setActivePortalTab('overview')}
          className={`px-4 py-2.5 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activePortalTab === 'overview' ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Overview Analytics</span>
        </button>

        <button 
          onClick={() => setActivePortalTab('smbs')}
          className={`px-4 py-2.5 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activePortalTab === 'smbs' ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>SMB Subtenant Directory</span>
        </button>

        <button 
          onClick={() => setActivePortalTab('revenue')}
          className={`px-4 py-2.5 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activePortalTab === 'revenue' ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Yield & Revenue Tracking</span>
        </button>

        <button 
          onClick={() => setActivePortalTab('api')}
          className={`px-4 py-2.5 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activePortalTab === 'api' ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>API & Custom Webhooks</span>
        </button>

        <button 
          onClick={() => setActivePortalTab('support')}
          className={`px-4 py-2.5 text-xs font-sans font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activePortalTab === 'support' ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Interactive Support & Docs</span>
        </button>
      </div>

      {/* Main Content Pane */}
      <div className="p-6 md:p-8 min-h-[500px]">
        
        {/* ==================== TAB: OVERVIEW ==================== */}
        {activePortalTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Real-time SMB Metrics & Portal Overviews */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">SMBs Integrated</span>
                  <span className="block font-sans text-2xl font-black text-slate-900 mt-1">
                    {partner.integrationsCount.toLocaleString()}
                  </span>
                </div>
                <div className="text-[10px] text-indigo-650 font-sans mt-2 font-mono uppercase tracking-wide">
                  Active in Platform Partition
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Monthly Revenue Share</span>
                  <span className="block font-sans text-2xl font-black text-slate-900 mt-1">
                    ${partner.monthlyRev.toLocaleString()}
                  </span>
                </div>
                <div className="text-[10px] text-emerald-600 font-sans mt-2 flex items-center gap-1 font-mono uppercase">
                  <span>● Net Accrual basis</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">YTD Cumulative Yield</span>
                  <span className="block font-sans text-2xl font-black text-slate-900 mt-1">
                    ${partner.ytdRev.toLocaleString()}
                  </span>
                </div>
                <div className="text-[10px] text-indigo-600 font-sans mt-2 font-mono uppercase tracking-wide">
                  Double-entry cleared
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">API Core Uptime</span>
                  <span className="block font-sans text-2xl font-black text-slate-900 mt-1 font-mono text-emerald-600">
                    {partner.uptime}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-sans mt-2 font-mono uppercase tracking-wide">
                  Envoy Gateway Stats
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <span className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">Avg Integration Time</span>
                  <span className="block font-sans text-2xl font-black text-indigo-900 mt-1 font-mono">
                    {partner.avgIntegrationTime} Days
                  </span>
                </div>
                <div className="text-[10px] text-indigo-600 font-sans mt-2 font-mono uppercase tracking-wide">
                  mTLS setup to disburse
                </div>
              </div>

            </div>

            {/* Platform Health, Latency & SMB Insights row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Group: Real-Time Platform Health */}
              <div className="lg:col-span-4 bg-white p-5 border border-slate-200 rounded-2xl space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 font-mono flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    <span>Real-time Gateway Status</span>
                  </h3>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>

                <div className="space-y-3 font-sans text-xs">
                  <div className="flex justify-between p-2.5 rounded bg-slate-50">
                    <span className="text-slate-500 font-medium font-sans">API Error Rate</span>
                    <span className="font-mono font-bold text-emerald-500">{partner.errorRate}%</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50">
                    <span className="text-slate-500 font-medium font-sans">99th Percentile Latency</span>
                    <span className="font-mono font-bold text-indigo-600">{partner.latency}ms p99</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50">
                    <span className="text-slate-500 font-medium font-sans">Daily Active API Calls</span>
                    <span className="font-mono font-bold text-slate-900">4,120,559 Requests</span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded bg-slate-50">
                    <span className="text-slate-500 font-medium font-sans">Active SSL mTLS Tunneling</span>
                    <span className="font-mono font-bold text-emerald-600">PASSED (TLS 1.3)</span>
                  </div>
                </div>

                {/* Micro Uptime Indicator Graphic */}
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-mono block">Uptime Mesh (Last 30 Days)</span>
                  <div className="flex gap-1 h-3">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`flex-1 rounded-sm ${i === 22 ? 'bg-amber-400' : 'bg-emerald-500'}`} 
                        title={`Day -${30 - i}: ${i === 22 ? '99.94% (Vite deploy sync)' : '100% Uptime'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Middle Group: SMB Insights */}
              <div className="lg:col-span-8 bg-white p-5 border border-slate-200 rounded-2xl space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-800 font-mono flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    <span>Subtenant SMB Insights Panel</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Top Industries Mix */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Industry Split Distribution</span>
                    <div className="space-y-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between font-medium">
                          <span>SaaS & Tech Platforms</span>
                          <span className="font-mono font-bold">42%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
                          <div className="bg-indigo-600 h-full" style={{ width: '42%' }}></div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between font-medium">
                          <span>Retailers & eCommerce</span>
                          <span className="font-mono font-bold">28%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
                          <div className="bg-indigo-600 h-full" style={{ width: '28%' }}></div>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between font-medium">
                          <span>Food & Restaurant Services</span>
                          <span className="font-mono font-bold">18%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1 rounded overflow-hidden">
                          <div className="bg-indigo-600 h-full" style={{ width: '18%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Portfolio Risk and Default metrics */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3 justify-between flex flex-col">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Underwriting Risk Overview</span>
                      <div className="grid grid-cols-2 gap-2 text-center py-1">
                        <div className="border-r border-slate-200">
                          <span className="text-[9px] uppercase font-mono text-slate-400 block">Avg Loan Size</span>
                          <span className="text-sm font-black font-sans text-slate-800">${partner.avgLoanSize.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase font-mono text-slate-400 block">Net Default Rate</span>
                          <span className="text-sm font-black font-sans text-red-500">{partner.defaultRate}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[9px] p-2 bg-indigo-50 border border-indigo-100 text-indigo-800 font-sans leading-normal rounded">
                      🛡️ <span className="font-bold">FinCore Risk Mitigation Rule:</span> Default rates are buffered with real-time merchant payouts escrow compartments.
                    </div>
                  </div>

                </div>

                {/* Projected Pipeline graph card mockup */}
                <div className="bg-slate-900 text-white p-4 rounded-xl space-y-3 border border-slate-850">
                  <div className="flex justify-between items-center text-[10px] font-mono uppercase text-slate-400">
                    <span>Year 1 - Year 5 Portfolio Projected Revenue Share Split Forecast</span>
                    <span className="text-teal-400 font-bold">EXPONENTIAL SCALING</span>
                  </div>

                  {/* Simple ASCII Visual Column Split Bar Chart */}
                  <div className="grid grid-cols-5 gap-3 pt-2 items-end h-20 text-center font-mono">
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 h-4 rounded-t relative">
                        <div className="absolute inset-0 bg-indigo-500 h-full w-full rounded-t" style={{ height: '30%' }}></div>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1">Y1: $480k</span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 h-10 rounded-t relative">
                        <div className="absolute inset-0 bg-indigo-500 h-full w-full rounded-t" style={{ height: '55%' }}></div>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1 font-bold">Y2: $1.2M</span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 h-14 rounded-t relative">
                        <div className="absolute inset-0 bg-indigo-500 h-full w-full rounded-t" style={{ height: '70%' }}></div>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1 font-bold">Y3: $2.4M</span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 h-16 rounded-t relative">
                        <div className="absolute inset-0 bg-indigo-500 h-full w-full rounded-t" style={{ height: '85%' }}></div>
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1">Y4: $4.1M</span>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 h-20 rounded-t relative animate-pulse">
                        <div className="absolute inset-0 bg-teal-400 h-full w-full rounded-t" style={{ height: '100%' }}></div>
                      </div>
                      <span className="text-[9px] text-teal-400 font-bold block mt-1">Y5: $7.2M</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB: SMBS DIRECTORY ==================== */}
        {activePortalTab === 'smbs' && (
          <div className="space-y-6">
            
            {/* Filter Rails */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col lg:flex-row gap-4 items-center justify-between">
              
              <div className="w-full lg:w-1/3 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Query subtenant SMB by legal name or identifier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white pl-9 pr-4 py-2 border border-slate-200 text-xs rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto">
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-lg text-xs text-slate-600">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={industryFilter} 
                    onChange={(e) => setIndustryFilter(e.target.value)}
                    className="focus:outline-none bg-transparent"
                  >
                    <option value="all">All Industries</option>
                    <option value="Retail">Retail</option>
                    <option value="SaaS">SaaS / Software</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Services">Services</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-lg text-xs text-slate-600">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={productFilter} 
                    onChange={(e) => setProductFilter(e.target.value)}
                    className="focus:outline-none bg-transparent"
                  >
                    <option value="all">All Products</option>
                    <option value="Term Loan">Amortized Term Loan</option>
                    <option value="Revenue Based">Revenue Based</option>
                    <option value="Cash Advance">Cash Advance</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-white border border-slate-200 p-1.5 rounded-lg text-xs text-slate-600">
                  <ShieldUpIcon className="w-3.5 h-3.5 text-slate-400" />
                  <select 
                    value={tierFilter} 
                    onChange={(e) => setTierFilter(e.target.value)}
                    className="focus:outline-none bg-transparent"
                  >
                    <option value="all">All Credit Tiers</option>
                    <option value="Tier 1">Tier 1 (Superior)</option>
                    <option value="Tier 2">Tier 2 (Balanced)</option>
                    <option value="Tier 3">Tier 3 (Alternative)</option>
                  </select>
                </div>

                <button 
                  onClick={exportToCSV}
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-semibold text-xs px-4.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer shadow-sm transition-colors self-stretch lg:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export database to CSV</span>
                </button>
              </div>

            </div>

            {/* List Table of SMB Subtenants */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 font-bold text-[10.5px] uppercase text-slate-500 font-mono">
                    <tr>
                      <th className="p-4">Subtenant Name / ID</th>
                      <th className="p-4">Industry Sector</th>
                      <th className="p-4">Selected Fin-Product</th>
                      <th className="p-4 text-center">CreditIQ Tier</th>
                      <th className="p-4 text-right">Avg Loan Cleared</th>
                      <th className="p-4 text-right font-mono text-indigo-700">Adoption Rate</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-center">Ledger Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 leading-normal text-slate-755">
                    {filteredSMBs.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 text-xs">
                          No matching subtenants indexed under the filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredSMBs.map((smb) => (
                        <tr 
                          key={smb.id}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="p-4 font-sans font-semibold text-slate-900">
                            <div>
                              <span>{smb.name}</span>
                              <span className="block text-[9.5px] font-mono text-slate-400 font-normal mt-0.5">{smb.id}</span>
                            </div>
                          </td>
                          <td className="p-4 font-sans text-slate-600">{smb.industry}</td>
                          <td className="p-4">
                            <span className="bg-slate-100 text-slate-705 px-2 py-0.5 rounded text-[10.5px] font-medium leading-none font-sans">
                              {smb.product}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10.5px] font-mono font-bold ${
                              smb.creditTier === 'Tier 1' ? 'bg-emerald-50 text-emerald-700' :
                              smb.creditTier === 'Tier 2' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                              {smb.creditTier} ({smb.score})
                            </span>
                          </td>
                          <td className="p-4 text-right font-mono font-bold text-slate-905">
                            ${smb.avgLoanSize.toLocaleString()}
                          </td>
                          <td className="p-4 text-right font-mono text-indigo-700 font-bold">
                            {smb.adoptionRatePct}%
                          </td>
                          <td className="p-4 text-center">
                            <span className={`h-2 w-2 rounded-full inline-block ${
                              smb.status === 'active' ? 'bg-emerald-500' :
                              smb.status === 'pending' ? 'bg-amber-400' : 'bg-red-500'
                            }`} title={smb.status} />
                          </td>
                          <td className="p-4 text-center">
                            <button 
                              onClick={() => setSelectedSMB(smb)}
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-850 hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Inspect Profile</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Subtenant Profile Detailed Modal / Drawer (if selected) */}
            <AnimatePresence>
              {selectedSMB && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl max-w-2xl w-full border border-slate-250 p-6 md:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto"
                  >
                    <button 
                      onClick={() => setSelectedSMB(null)}
                      className="absolute right-4 top-4 text-slate-400 hover:text-slate-650 cursor-pointer text-sm font-bold bg-slate-50 p-1.5 rounded-full"
                    >
                      ✕
                    </button>

                    <div className="border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold font-mono">
                          SMB DETAILED LEDGER
                        </span>
                        <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      </div>
                      <h3 className="text-lg font-bold font-sans text-slate-900 mt-2">{selectedSMB.name}</h3>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">Partition ID: partition_{partnerType}_sub_{selectedSMB.id}</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 text-center">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Underwritten Approved Margin</span>
                        <span className="text-sm font-black font-sans text-slate-900">${selectedSMB.avgLoanSize.toLocaleString()}</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 text-center">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Continuous KYB Status</span>
                        <span className="text-sm font-bold font-mono text-emerald-600">APPROVED</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 text-center">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Stated CreditIQ Score</span>
                        <span className="text-sm font-black font-mono text-indigo-600">{selectedSMB.score} / 850</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 text-center">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 block font-mono">Default Probability</span>
                        <span className="text-sm font-black font-mono text-indigo-900">{selectedSMB.defaultRatePct}%</span>
                      </div>
                    </div>

                    {/* Interactive Double Entry Ledger Simulator output for profiles */}
                    <div className="space-y-3">
                      <span className="block text-[10px] font-black uppercase text-slate-500 font-mono tracking-widest">
                        Subtenant Double-Entry Postings (ClickHouse Ledger Sync)
                      </span>
                      
                      <div className="bg-slate-950 text-slate-300 rounded-xl p-4 border border-slate-850 font-mono text-[10px] leading-relaxed max-h-[160px] overflow-y-auto space-y-1.5 divide-y divide-slate-900">
                        <div className="pt-1 flex justify-between text-indigo-400">
                          <span>[2026-05-26 10:21:05 UTC]</span>
                          <span className="font-bold">POST PRINCIPAL CREDIT: DEBIT (+${selectedSMB.monthlyRevenue.toLocaleString()}) UNDER CA_SEC_9921_SHOP</span>
                        </div>
                        <div className="pt-1.5 flex justify-between text-slate-400">
                          <span>[2026-05-25 09:12:44 UTC]</span>
                          <span>DEPRECIATION AMORTIZATION RECONCILED: CREDIT (-$450.00) UNDER LEDGER_REF_333</span>
                        </div>
                        <div className="pt-1.5 flex justify-between text-slate-400">
                          <span>[2026-05-24 14:18:21 UTC]</span>
                          <span>mTLS PACKET CLEARED ENVOY EDGE NODE #121: 200 OK</span>
                        </div>
                        <div className="pt-1.5 flex justify-between text-emerald-400">
                          <span>[2026-05-18 10:00:00 UTC]</span>
                          <span className="font-bold">REVENUE EXTRAPOLATION STRESSED CASE CALIBRATED: +14.2% DEPOSITED</span>
                        </div>
                      </div>
                    </div>

                    {/* Legal Checkboxes accept status */}
                    <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl flex gap-3 items-start text-[11px] text-indigo-805">
                      <Shield className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold font-sans block">Dynamic Telemetry Certified Profile</span>
                        <p className="leading-relaxed mt-0.5 text-indigo-700">
                          This subtenant account possesses absolute segment isolation and holds a SEC-M91 certified audit trail. All transactions are securely bounded to isolated PostgreSQL shards.
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button 
                        onClick={() => setSelectedSMB(null)}
                        className="bg-slate-900 text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer hover:bg-slate-800"
                      >
                        Dismiss Overlay Checks
                      </button>
                    </div>

                  </motion.div>
                </div>
              )}
            </AnimatePresence>

          </div>
        )}

        {/* ==================== TAB: REVENUE & YIELD ==================== */}
        {activePortalTab === 'revenue' && (
          <div className="space-y-6 animate-fade-in-up">
            
            {/* Visual multi-chart splits */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Box 1: Monthly Breakdown Visual Graph */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 space-y-4">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">12-Month Partner Yield Breakdown</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Continuous visual tracking representation of partner revenue accrued over standard portfolios</p>
                </div>

                {/* Simulated Splendid SVG Line Chart */}
                <div className="relative pt-4 h-48 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-3 flex flex-col justify-between">
                  <div className="flex justify-between text-[9px] font-mono text-slate-400 border-b border-slate-800 pb-1.5 uppercase">
                    <span>Active portfolio accruals</span>
                    <span className="text-indigo-400 font-bold">+28.5% YoY INCREASE</span>
                  </div>

                  {/* SVG line canvas layout */}
                  <div className="flex-1 relative cursor-pointer group">
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {/* Grid Lines */}
                      <line x1="0" y1="25" x2="100" y2="25" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3,3" />
                      <line x1="0" y1="75" x2="100" y2="75" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3,3" />

                      {/* Line Path */}
                      <path 
                        d="M 0 85 C 15 80, 25 65, 40 55 C 55 45, 75 25, 100 10" 
                        fill="none" 
                        stroke="url(#revGrad)" 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                      />

                      {/* Gradients definitions */}
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="1" x2="1" y2="0">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                      </defs>
                    </svg>

                    {/* Interactive dots overlay */}
                    <div className="absolute left-[38%] top-[50%] -translate-x-1/2 -translate-y-1/2 group-hover:scale-125 transition-transform">
                      <div className="h-3 w-3 bg-indigo-500 border-2 border-white rounded-full shadow-lg"></div>
                    </div>
                    <div className="absolute left-[98%] top-[5%] -translate-x-1/2 -translate-y-1/2">
                      <div className="h-3 w-3 bg-emerald-500 border-2 border-white rounded-full shadow-lg animate-ping"></div>
                    </div>
                  </div>

                  {/* Months labels */}
                  <div className="flex justify-between text-[8px] font-mono text-slate-500 pt-2 border-t border-slate-800">
                    <span>JUN 25</span>
                    <span>AUG 25</span>
                    <span>OCT 25</span>
                    <span>DEC 25</span>
                    <span>FEB 26</span>
                    <span>MAY 26 (ACTIVE)</span>
                  </div>
                </div>

              </div>

              {/* Box 2: Product split mix donut */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 space-y-4">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Commercial Product Revenue Mix</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Revenue breakdown split between Core Credit, Deposits Hub, and Cash Flow Forecasting</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center h-48">
                  {/* Left Column: Color blocks indicators */}
                  <div className="space-y-3 text-xs leading-normal">
                    <div className="p-2 bg-slate-50 border-l-4 border-indigo-500 rounded space-y-0.5">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>1. Credit IQ Scopes</span>
                        <span>60%</span>
                      </div>
                      <span className="text-[9.5px] text-slate-400 block font-normal">Revenues generated via interest margins & underwriting yields.</span>
                    </div>

                    <div className="p-2 bg-slate-50 border-l-4 border-emerald-500 rounded space-y-0.5">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>2. FDIC Deposits Hub</span>
                        <span>25%</span>
                      </div>
                      <span className="text-[9.5px] text-slate-400 block font-normal">Accruals of interest on transaction routing fees.</span>
                    </div>

                    <div className="p-2 bg-slate-50 border-l-4 border-amber-500 rounded space-y-0.5">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>3. CashSight SLA</span>
                        <span>15%</span>
                      </div>
                      <span className="text-[9.5px] text-slate-400 block font-normal">Predictive forecasting subscription license limits.</span>
                    </div>
                  </div>

                  {/* Right Column: Visual Donut Canvas Grid */}
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800 h-full">
                    <div className="relative flex items-center justify-center">
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2d3748" strokeWidth="3" />
                        
                        {/* Segment 1: Credit 60% */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366f1" strokeWidth="3.5" strokeDasharray="60 40" strokeDashoffset="100" />
                        {/* Segment 2: FDIC Deposits 25% */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3.5" strokeDasharray="25 75" strokeDashoffset="40" />
                        {/* Segment 3: CashSight 15% */}
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="15 85" strokeDashoffset="15" />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-white text-xs font-black font-mono">$182K</span>
                        <span className="text-[7.5px] block uppercase text-slate-400 mt-0.5">May Accruals</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>

            {/* Visual Cohort Lifetime Value (LTV) graphs */}
            <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
              <div>
                <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Cohort Lifetime Value Evolution curves</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Cohort trends indicating customer lifetime value expansion as subtenants utilize higher volume tiers</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="space-y-1">
                  <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide block font-mono">Shopify Retailer Cohort ('25)</span>
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                    <span className="text-emerald-400 text-xs font-bold leading-normal block font-mono">PREMIUM ACCELERATOR YIELD</span>
                    <p className="text-[10px] text-slate-350 leading-relaxed">
                      LTV reached $142,500 over 12 months with typical adoption rate of 8.4% of total subtenant transactional volume.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide block font-mono">Toast Resturants Cohort ('25)</span>
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                    <span className="text-indigo-400 text-xs font-bold leading-normal block font-mono font-mono">MID-MARKET HIGH FREQ</span>
                    <p className="text-[10px] text-slate-350 leading-relaxed">
                      Average customer lifetime value is $94,000. Underwriting features smaller loan margins with higher payment cycles.
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-wide block font-mono">QBO Freelancers Cohort ('26)</span>
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                    <span className="text-amber-400 text-xs font-bold leading-normal block font-mono">SAAS DYNAMIC SCALE TIER</span>
                    <p className="text-[10px] text-slate-350 leading-relaxed">
                      LTV trending towards $165,000 spurred heavily by intensive Double-entry integration adoption.
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB: API & WEBHOOKS ==================== */}
        {activePortalTab === 'api' && (
          <div className="space-y-6 animate-fade-in-up">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Box 1: API keys list & custom generation permissions */}
              <div className="lg:col-span-7 bg-white p-5 border border-slate-200 rounded-2xl space-y-5 flex flex-col justify-between">
                
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Credential Key Management</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Generate, query, or revoke secure TLS authenticated REST tokens</p>
                  </div>

                  <div className="space-y-2.5">
                    {apiKeys.map((key) => (
                      <div 
                        key={key.id}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                          key.status === 'active' ? 'bg-slate-50 border-slate-200' : 'bg-red-50/40 border-red-100 opacity-60'
                        }`}
                      >
                        <div className="space-y-1 font-mono">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold font-mono text-slate-700 bg-white px-2 py-0.5 border border-slate-200 rounded text-[10px]">
                              {key.token.slice(0, 15)}...
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              key.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                            }`}>
                              {key.status.toUpperCase()}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1 text-[9.5px]">
                            {key.permissions.map(perm => (
                              <span key={perm} className="text-slate-400 font-normal">#{perm}</span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleCopyText(key.token)}
                            className="bg-white hover:bg-slate-100 text-slate-700 text-[10.5px] px-2 py-1 rounded border border-slate-200 font-sans font-semibold cursor-pointer"
                          >
                            Copy Secret
                          </button>
                          
                          {key.status === 'active' && (
                            <button 
                              onClick={() => revokeApiKey(key.id)}
                              className="bg-transparent hover:bg-red-100 text-red-650 text-[10.5px] px-2 py-1 rounded cursor-pointer font-sans font-bold"
                            >
                              Revoke Key
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Configuration box for new Key creation */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase font-mono tracking-widest block">Create New credential Secret</span>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.keys(newKeyPermissions).map((scope) => (
                      <label key={scope} className="flex items-center gap-2 cursor-pointer p-1">
                        <input 
                          type="checkbox" 
                          checked={newKeyPermissions[scope]} 
                          onChange={(e) => setNewKeyPermissions({
                            ...newKeyPermissions,
                            [scope]: e.target.checked
                          })}
                          className="rounded text-indigo-650 border-slate-300 pointer-events-auto h-3.5 w-3.5 accent-indigo-600"
                        />
                        <span className="font-mono text-[10px]">{scope}</span>
                      </label>
                    ))}
                  </div>

                  <button 
                    onClick={generateApiKey}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Generate API Tokens</span>
                  </button>
                </div>

              </div>

              {/* Box 2: Rate Limits & Webhook Destination Setting */}
              <div className="lg:col-span-5 bg-white p-5 border border-slate-200 rounded-2xl space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">API Rate Limits & Custom Webhooks</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Configure webhook targets and set regional API throttling margins</p>
                </div>

                {/* Adjustable Rate Limits Sliders */}
                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-150">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700">API Gateway Rate Throttle</span>
                    <span className="font-mono text-indigo-700 font-black">{rateLimitValue} Req/Min</span>
                  </div>
                  
                  <input 
                    type="range"
                    min="500"
                    max="10000"
                    step="250"
                    value={rateLimitValue}
                    onChange={(e) => setRateLimitValue(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 h-1 rounded"
                  />
                  <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                    <span>500 Standard</span>
                    <span>5,000 Burst</span>
                    <span>10,000 Enterprise</span>
                  </div>
                </div>

                {/* Webhook URL Input configuration */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">Webhook Receiver Destination Endpoint URL</span>
                  <div className="relative">
                    <input 
                      type="text"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg text-slate-850 font-mono pr-8 focus:outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-emerald-500"></span>
                  </div>

                  {/* Webhook Events Trigger Box */}
                  <div className="pt-2">
                    <span className="text-[9.5px] text-slate-400 font-mono block mb-1">Trigger Webhook Simulations:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button 
                        onClick={() => fireWebhookSimulation('decision')}
                        className="bg-slate-900 text-white font-semibold text-[9.5px] py-1.5 rounded cursor-pointer hover:bg-slate-800"
                      >
                        Approved SMB
                      </button>
                      <button 
                        onClick={() => fireWebhookSimulation('disbursed')}
                        className="bg-slate-900 text-white font-semibold text-[9.5px] py-1.5 rounded cursor-pointer hover:bg-slate-800"
                      >
                        Disbursed Funds
                      </button>
                      <button 
                        onClick={() => fireWebhookSimulation('alert')}
                        className="bg-slate-900 text-white font-semibold text-[9.5px] py-1.5 rounded cursor-pointer hover:bg-slate-811 hover:bg-red-900"
                      >
                        Risk Alert
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Simulated Live Webhook payloads Stream Logs */}
            <div className="bg-slate-950 text-white rounded-2xl border border-slate-850 p-5 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center text-[10px] uppercase tracking-wider font-mono">
                <span className="text-slate-400">Streamed Real-Time Webhook Deliveries & API Error Logs Feed</span>
                <span className="text-emerald-400 font-bold font-mono">PORT 443 SECURED</span>
              </div>

              <div className="font-mono text-[10px] space-y-3 max-h-[220px] overflow-y-auto leading-normal">
                {webhookEventsList.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-900 rounded border border-slate-850 space-y-1.5">
                    <div className="flex justify-between flex-wrap text-slate-400">
                      <span className="text-emerald-400 font-bold">✓ {log.type}</span>
                      <div className="flex items-center gap-3">
                        <span className="bg-slate-950 text-indigo-300 font-mono px-1 rounded">{log.id}</span>
                        <span className={log.status === '200_OK' ? 'text-emerald-400' : 'text-red-400'}>{log.status}</span>
                        <span>{log.timestamp}</span>
                      </div>
                    </div>
                    <pre className="text-[9px] text-indigo-200 overflow-x-auto bg-slate-1000 p-2 rounded whitespace-pre select-all max-h-[100px]">
                      {log.payload}
                    </pre>
                  </div>
                ))}

                {/* Additional Error log mockup list to fulfill 'error logs constraint' */}
                <div className="p-3 bg-slate-900 rounded border border-red-950/40 space-y-1 flex justify-between items-start text-red-200">
                  <div className="space-y-1">
                    <span className="text-red-400 font-bold">✗ [400 BAD_REQUEST] INVALID_SUBTENANT_METADATA_FORMAT</span>
                    <p className="text-[9.5px] text-slate-400 mt-1">Payload contains illegal 'legal_name_context' parameters under segment isolation Shop_33a.</p>
                  </div>
                  <span className="font-mono text-slate-500 font-normal">Just now</span>
                </div>

                <div className="p-3 bg-slate-900 rounded border border-slate-850 space-y-1 flex justify-between items-start text-red-200">
                  <div className="space-y-1">
                    <span className="text-red-400 font-bold">✗ [401 UNAUTHORIZED] EXPIRED_PARTNER_BEARER_TOKEN</span>
                    <p className="text-[9.5px] text-slate-400 mt-1">Incoming packet terminated at Envoy edge router because the shared secret token matched revoked secret reference key-1.</p>
                  </div>
                  <span className="font-mono text-slate-500 font-normal">23 minutes ago</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB: SUPPORT & DOCS ==================== */}
        {activePortalTab === 'support' && (
          <div className="space-y-6">
            
            {/* Segmented Control Picker for Support Sub-views */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start max-w-md" id="partner-docs-subtabs">
              <button 
                onClick={() => setSupportSubTab('sandbox')}
                className={`flex-1 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  supportSubTab === 'sandbox' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                id="tab-sandbox-playable"
              >
                Sandbox Playground & Chat
              </button>
              <button 
                onClick={() => setSupportSubTab('database_metrics')}
                className={`flex-1 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  supportSubTab === 'database_metrics' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                id="tab-db-blueprints"
              >
                DB Blueprints & Target Metrics
              </button>
            </div>

            {supportSubTab === 'sandbox' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch" id="support-active-sandbox-view">
                
                {/* Left Column: API Playground SDK and quick code blocks docs */}
                <div className="lg:col-span-7 bg-white p-5 border border-slate-200 rounded-2xl space-y-5 flex flex-col justify-between" id="docs-playable-panel">
                  
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Sandbox API Playground</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Instantly evaluate live endpoints against localized schemas with custom mock boundaries</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                      <div className="space-y-2">
                        <label className="font-bold text-slate-500 block">Simulate Credit Principal Amount</label>
                        <input 
                          type="number" 
                          min="5000" 
                          max="250000" 
                          step="5000"
                          value={playgroundAmount} 
                          onChange={(e) => setPlaygroundAmount(parseInt(e.target.value) || 50000)}
                          className="w-full bg-white border border-slate-200 rounded p-2 font-mono text-[11px]"
                          id="play-amount"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="font-bold text-slate-500 block">Amortization Period (Months)</label>
                        <select 
                          value={playgroundTerm} 
                          onChange={(e) => setPlaygroundTerm(parseInt(e.target.value))}
                          className="w-full bg-white border border-slate-200 rounded p-2"
                          id="play-term-picker"
                        >
                          <option value="6">6 Months (Rapid-Pay)</option>
                          <option value="12">12 Months (Standard Portfolio)</option>
                          <option value="24">24 Months (Enterprise Extended)</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      onClick={runPlaygroundRequest}
                      disabled={isPlaying}
                      className="w-full bg-indigo-600 hover:bg-indigo-750 disabled:bg-indigo-200 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      id="run-play-btn"
                    >
                      {isPlaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Querying REST Service Node...' : 'Run Endpoint Playback Request'}</span>
                    </button>
                  </div>

                  {/* API Sandbox Output Terminal */}
                  {playgroundResult && (
                    <div className="bg-slate-950 text-indigo-300 rounded-xl p-4 border border-slate-850 font-mono text-[9px] max-h-[180px] overflow-auto whitespace-pre leading-relaxed relative" id="sandbox-response-box">
                      <span className="block text-[8px] uppercase tracking-wider text-slate-500 border-b border-slate-900 pb-1.5 mb-2 font-mono">Sandbox JSON Payload Response:</span>
                      {playgroundResult}
                    </div>
                  )}

                  {/* Styled Documentation Center Blocks for standard queries */}
                  <div className="pt-2 border-t border-slate-250">
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono mb-2">SDK Quick Integration Code Snip (.js)</span>
                    <pre className="p-3 bg-slate-900 text-slate-350 font-mono text-[10px] rounded-lg border border-slate-850 overflow-x-auto leading-relaxed whitespace-pre">
{`import { FinCoreSDK } from '@fincore/embedded-sdk';

const sdk = new FinCoreSDK({
  apiKey: "fc_live_pk_shopify_9921bc8201a74d28",
  mtlsServerCert: process.env.FINCORE_MTLS_CERT
});

// Sync and push daily merchant ledger transaction payouts
const ledgerEntry = await sdk.ledger.postTransaction({
  amount_usd: 12500.50,
  ledger_compartment: "acc_primary_escrow"
});`}
                    </pre>
                  </div>

                </div>

                {/* Right Column: Live Chat Interface */}
                <div className="lg:col-span-5 bg-white p-5 border border-slate-200 rounded-2xl flex flex-col justify-between h-[450px]" id="docs-live-chat">
                  
                  <div className="border-b border-slate-100 pb-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-extrabold text-slate-800 uppercase block font-mono text-[10.5px]">Live Core Engineer Chat</span>
                      <span className="text-[10px] text-slate-400 leading-none">Amanda (Lead Cloud Integrator)</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>

                  <div className="flex-1 overflow-y-auto py-4 space-y-3">
                    {chatMessages.map(msg => (
                      <div 
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] ${
                          msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed ${
                          msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-900 rounded-tl-none'
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[8px] text-slate-400 mt-1 font-mono">{msg.timestamp}</span>
                      </div>
                    ))}

                    {isTyping && (
                      <div className="flex space-x-1.5 items-center bg-slate-50 p-2.5 rounded-lg border border-slate-150 inline-block text-slate-400 font-mono text-[9px] w-40">
                        <div className="h-1.5 w-1.5 bg-indigo-550 rounded-full animate-bounce"></div>
                        <div className="h-1.5 w-1.5 bg-indigo-550 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="h-1.5 w-1.5 bg-indigo-550 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        <span className="pl-1">Amanda is typing...</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-150 flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Ask engineers about scopes or partitions etc" 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1 bg-slate-50 border border-slate-205 py-2 px-3 text-xs rounded-lg focus:outline-none focus:border-indigo-500"
                      id="msg-input"
                    />
                    <button 
                      onClick={handleSendMessage}
                      className="bg-indigo-600 hover:bg-indigo-755 text-white p-2 rounded-lg cursor-pointer flex items-center justify-center transition-colors shadow-sm"
                      id="msg-send-btn"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="support-active-blueprints-view">
                
                {/* Left Column: SQL Database Specs Schema Map */}
                <div className="lg:col-span-7 bg-white p-5 border border-slate-200 rounded-2xl space-y-6" id="db-blueprints-left-col">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Relational Data Model Blueprints</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Underlying PostgreSQL table models defined across the decentralized FinCore cluster.</p>
                  </div>

                  <div className="space-y-5">
                    
                    {/* Schema 1: partner_integrations */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden" id="table-card-partner-integrations">
                      <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="font-mono text-xs font-bold text-slate-800">partner_integrations</span>
                        <span className="text-[9px] bg-slate-900 text-indigo-300 px-1.5 py-0.5 rounded font-mono font-bold">PRIMARY KEY: id</span>
                      </div>
                      <div className="p-3">
                        <table className="w-full text-left font-mono text-[10.5px] text-slate-650 leading-relaxed">
                          <thead>
                            <tr className="text-slate-400 font-normal border-b border-slate-200 pb-1 text-[9.5px]">
                              <th className="pb-1 w-5/12">Column Name</th>
                              <th className="pb-1 w-4/12">Data Type</th>
                              <th className="pb-1 text-right">Properties</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150">
                            {[
                              { name: 'id', type: 'UUID', props: 'PRIMARY KEY' },
                              { name: 'partner_name', type: 'VARCHAR', props: 'Shopify, Toast, etc' },
                              { name: 'api_key_id', type: 'VARCHAR', props: 'UNIQUE REST identifier' },
                              { name: 'webhook_url', type: 'VARCHAR', props: 'Webhook post target' },
                              { name: 'revenue_share_percentage', type: 'DECIMAL(4,2)', props: 'E.g. 25.00' },
                              { name: 'status', type: 'VARCHAR', props: 'active, suspended, inactive' },
                              { name: 'created_at', type: 'TIMESTAMP', props: 'Cluster ingestion time' },
                              { name: 'updated_at', type: 'TIMESTAMP', props: 'Audit state tick' }
                            ].map((col) => (
                              <tr key={col.name}>
                                <td className="py-1.5 font-bold text-slate-850">{col.name}</td>
                                <td className="py-1.5 text-indigo-700">{col.type}</td>
                                <td className="py-1.5 text-right text-slate-400">{col.props}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Schema 2: api_calls */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden" id="table-card-api-calls">
                      <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="font-mono text-xs font-bold text-slate-800">api_calls</span>
                        <span className="text-[9px] bg-slate-900 text-teal-300 px-1.5 py-0.5 rounded font-mono font-bold">FK: partner_id</span>
                      </div>
                      <div className="p-3">
                        <table className="w-full text-left font-mono text-[10.5px] text-slate-650 leading-relaxed">
                          <thead>
                            <tr className="text-slate-400 font-normal border-b border-slate-200 pb-1 text-[9.5px]">
                              <th className="pb-1 w-5/12">Column Name</th>
                              <th className="pb-1 w-4/12">Data Type</th>
                              <th className="pb-1 text-right">Properties</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150">
                            {[
                              { name: 'id', type: 'UUID', props: 'PRIMARY KEY' },
                              { name: 'partner_id', type: 'UUID', props: 'REFERENCES partner_integrations(id)' },
                              { name: 'endpoint', type: 'VARCHAR', props: 'Target API route path' },
                              { name: 'method', type: 'VARCHAR', props: 'REST: GET, POST etc' },
                              { name: 'status_code', type: 'INT', props: 'E.g. 200, 401, 500' },
                              { name: 'latency_ms', type: 'INT', props: 'Latency telemetry' },
                              { name: 'created_at', type: 'TIMESTAMP', props: 'Packet arrival time' }
                            ].map((col) => (
                              <tr key={col.name}>
                                <td className="py-1.5 font-bold text-slate-850">{col.name}</td>
                                <td className="py-1.5 text-indigo-700">{col.type}</td>
                                <td className="py-1.5 text-right text-slate-400">{col.props}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Schema 3: partner_revenue */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden" id="table-card-partner-revenue">
                      <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                        <span className="font-mono text-xs font-bold text-slate-800">partner_revenue</span>
                        <span className="text-[9px] bg-slate-900 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">FK: partner_id</span>
                      </div>
                      <div className="p-3">
                        <table className="w-full text-left font-mono text-[10.5px] text-slate-650 leading-relaxed">
                          <thead>
                            <tr className="text-slate-400 font-normal border-b border-slate-200 pb-1 text-[9.5px]">
                              <th className="pb-1 w-5/12">Column Name</th>
                              <th className="pb-1 w-4/12">Data Type</th>
                              <th className="pb-1 text-right">Properties</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150">
                            {[
                              { name: 'id', type: 'UUID', props: 'PRIMARY KEY' },
                              { name: 'partner_id', type: 'UUID', props: 'REFERENCES partner_integrations(id)' },
                              { name: 'billing_period', type: 'DATE', props: 'Accounting period boundary' },
                              { name: 'total_revenue', type: 'DECIMAL(18,2)', props: 'Overall subtenant size volume' },
                              { name: 'partner_share', type: 'DECIMAL(18,2)', props: 'Payout share post split calculation' },
                              { name: 'transaction_count', type: 'INT', props: 'Count volume index' },
                              { name: 'created_at', type: 'TIMESTAMP', props: 'Ledger sync generation time' }
                            ].map((col) => (
                              <tr key={col.name}>
                                <td className="py-1.5 font-bold text-slate-850">{col.name}</td>
                                <td className="py-1.5 text-indigo-700">{col.type}</td>
                                <td className="py-1.5 text-right text-slate-400">{col.props}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* SQL DDL Code Snippet and copying */}
                    <div className="space-y-2 pt-2 border-t border-slate-200" id="raw-sql-blueprints">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Raw PostreSQL DDL Schemas Code Block</span>
                        <button 
                          onClick={() => handleCopyText(`CREATE TABLE partner_integrations (
  id UUID PRIMARY KEY,
  partner_name VARCHAR,
  api_key_id VARCHAR UNIQUE,
  webhook_url VARCHAR,
  revenue_share_percentage DECIMAL(4,2),
  status VARCHAR, -- active, suspended, inactive
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE api_calls (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  endpoint VARCHAR,
  method VARCHAR,
  status_code INT,
  latency_ms INT,
  created_at TIMESTAMP
);

CREATE TABLE partner_revenue (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  billing_period DATE,
  total_revenue DECIMAL(18,2),
  partner_share DECIMAL(18,2),
  transaction_count INT,
  created_at TIMESTAMP
);`)}
                          className="text-[10px] font-extrabold text-indigo-650 hover:text-indigo-850 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy Raw SQL Blueprints</span>
                        </button>
                      </div>
                      <pre className="p-3 bg-slate-900 text-slate-350 font-mono text-[9px] rounded-lg border border-slate-850 overflow-x-auto leading-relaxed max-h-[160px] whitespace-pre">
{`CREATE TABLE partner_integrations (
  id UUID PRIMARY KEY,
  partner_name VARCHAR,
  api_key_id VARCHAR UNIQUE,
  webhook_url VARCHAR,
  revenue_share_percentage DECIMAL(4,2),
  status VARCHAR, -- active, suspended, inactive
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE api_calls (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  endpoint VARCHAR,
  method VARCHAR,
  status_code INT,
  latency_ms INT,
  created_at TIMESTAMP
);

CREATE TABLE partner_revenue (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  billing_period DATE,
  total_revenue DECIMAL(18,2),
  partner_share DECIMAL(18,2),
  transaction_count INT,
  created_at TIMESTAMP
);`}
                      </pre>
                    </div>

                  </div>
                </div>

                {/* Right Column: FinCore Target Success SLAs Performance tracker */}
                <div className="lg:col-span-5 bg-white p-5 border border-slate-200 rounded-2xl space-y-6" id="db-metrics-right-col">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">FinCore Partner Success Metrices</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Global operational SLA thresholds tracked over Year 1 to Year 3 target horizons.</p>
                  </div>

                  <div className="space-y-4">
                    
                    {/* Metric 1 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-integration-time">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">Integration Time Frame</span>
                        <span className="text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-1.5 py-0.5 rounded">
                          PASSED SLA
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Target Interval</span>
                          <span className="text-slate-805 font-bold">&lt; 3.0 Days</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Current Benchmark</span>
                          <span className="text-indigo-650 font-black">{partner.avgIntegrationTime} Days Avg</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Interval benchmarked from the immediate generation of client REST API tokens through to the first verified transaction event.
                      </p>
                    </div>

                    {/* Metric 2 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-partner-adoption">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">Partner Network Adoption</span>
                        <span className="text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-1.5 py-0.5 rounded">
                          ON TRACK
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Year 3 Threshold</span>
                          <span className="text-slate-805 font-bold">200+ Partners</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Active Registries</span>
                          <span className="text-indigo-650 font-black">161 Integrated</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Continuous partner scaling shows robust developer traction, targeting Year 3 compliance limits.
                      </p>
                    </div>

                    {/* Metric 3 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-partner-revenue">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">Partner Shared Yield Flow</span>
                        <span className="text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-1.5 py-0.5 rounded">
                          ACCELERATING
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Year 3 Split Target</span>
                          <span className="text-slate-805 font-bold">30.0% of FinCore (Y3)</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Target Revenue</span>
                          <span className="text-indigo-650 font-black">$204M of $680M</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Yield splits generated via partner-embedded loans will constitute a highly resilient recurring stream.
                      </p>
                    </div>

                    {/* Metric 4 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-api-uptime">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">REST Gateway Availability</span>
                        <span className="text-[9px] font-mono font-bold bg-teal-50 text-teal-800 border border-teal-100 px-1.5 py-0.5 rounded">
                          HIGH COMPLIANCE
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Uptime Target SLA</span>
                          <span className="text-slate-805 font-bold">99.99%</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Measured Average</span>
                          <span className="text-indigo-650 font-black">{partner.uptime} Avg</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Monitored via high availability node routing meshes and continuous TLS handshake checks.
                      </p>
                    </div>

                    {/* Metric 5 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-api-latency">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">99th Percentile Gate Latency</span>
                        <span className="text-[9px] font-mono font-bold bg-teal-50 text-teal-800 border border-teal-100 px-1.5 py-0.5 rounded">
                          OPTIMIZED
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Target Interval SLA</span>
                          <span className="text-slate-805 font-bold">p99 &lt; 200ms</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Actual Peak</span>
                          <span className="text-indigo-650 font-black">{partner.latency}ms p99</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Ensured by continuous distributed caches and localized sharding architectures.
                      </p>
                    </div>

                    {/* Metric 6 */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2" id="metric-partner-nps">
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-extrabold text-slate-900 font-sans">Net Promoter Satisfaction Score</span>
                        <span className="text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-1.5 py-0.5 rounded">
                          PREMIUM TIER
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pb-1.5 border-b border-slate-200/60 font-mono text-xs">
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">NPS Target Threshold</span>
                          <span className="text-slate-805 font-bold">&gt; 80 NPS</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase text-slate-400 font-bold block">Surveyed Average</span>
                          <span className="text-indigo-650 font-black">NPS 86 Surveyed</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 font-sans leading-normal">
                        Based directly on quarterly questionnaires sent securely to registered engineering architects.
                      </p>
                    </div>

                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}

// Custom Micro Sub-icons
function ShieldUpIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
      <path d="M12 17V9" />
      <path d="m9 12 3-3 3 3" />
    </svg>
  );
}
