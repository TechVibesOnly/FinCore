import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  Plus, 
  Send, 
  Search, 
  TrendingUp, 
  AlertTriangle, 
  ShieldAlert, 
  UserCheck, 
  CreditCard, 
  Layers, 
  DollarSign, 
  Clock, 
  Briefcase, 
  ChevronRight, 
  CheckCircle2, 
  RotateCw, 
  Play, 
  Sparkle,
  Sliders,
  Globe,
  MapPin,
  Calendar,
  Lock,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AccountCard } from './modules/banking/AccountCard';

// Custom interfaces for FDIC Module
interface Account {
  id: string;
  name: string;
  entityName: string;
  type: 'business' | 'sub' | 'tax_reserve' | 'payroll';
  currency: string;
  balanceAvailable: number;
  balancePending: number;
  iban: string;
  accountNumber: string;
  routingNumber?: string;
  status: 'active' | 'suspended' | 'closed';
  fdicCoverageAmount: number; // Max $250k
  created_at: string;
  costCenter: string;
}

interface Transfer {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  fromAccountName: string;
  toAccountName: string;
  amount: number;
  currency: string;
  method: 'ach' | 'wire' | 'sepa' | 'pix' | 'spei' | 'local_scheme' | 'internal_sweep';
  status: 'pending' | 'settled' | 'failed' | 'reversed';
  settlementDate: string;
  reference: string;
  created_at: string;
}

interface WebCard {
  id: string;
  truncatedNumber: string;
  holderName: string;
  status: 'active' | 'paused';
  limitAmount: number;
  spentAmount: number;
  mccRestrictions: string[];
  geofencing: string[];
  isVirtual: boolean;
  color: string;
}

interface LedgerAuditLog {
  id: string;
  timestamp: string;
  action: string;
  ip: string;
  status: 'SUCCESS' | 'WARNING' | 'ALERT';
  entity: string;
}

// Initial Simulated Accounts (FinCore Treasury Platform)
const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'acc-primary',
    name: 'Primary Corporate Operating',
    entityName: 'FinCore Systems Inc.',
    type: 'business',
    currency: 'USD',
    balanceAvailable: 1250450.22,
    balancePending: 45000.00,
    iban: 'US89BANK120034567890',
    accountNumber: '990234567',
    routingNumber: '121000248',
    status: 'active',
    fdicCoverageAmount: 250000.00,
    created_at: '2026-01-10T08:00:00Z',
    costCenter: 'CC-HQ-OPS'
  },
  {
    id: 'acc-tax',
    name: 'Automated Tax Allocation Segregated',
    entityName: 'FinCore Systems Inc.',
    type: 'tax_reserve',
    currency: 'USD',
    balanceAvailable: 345000.00,
    balancePending: 0,
    iban: 'US89BANK120034567111',
    accountNumber: '990238491',
    routingNumber: '121000248',
    status: 'active',
    fdicCoverageAmount: 250000.00,
    created_at: '2026-01-12T09:00:00Z',
    costCenter: 'CC-TAX-US'
  },
  {
    id: 'acc-payroll',
    name: 'Stripe Connect Salary Settle',
    entityName: 'FinCore Systems Inc.',
    type: 'payroll',
    currency: 'USD',
    balanceAvailable: 180320.00,
    balancePending: 25000.00,
    iban: 'US89BANK120034567222',
    accountNumber: '990239556',
    routingNumber: '121000248',
    status: 'active',
    fdicCoverageAmount: 250000.00,
    created_at: '2026-01-15T08:30:00Z',
    costCenter: 'CC-HR-GLOBAL'
  },
  {
    id: 'acc-emea',
    name: 'EMEA Regional Expansion Sweep',
    entityName: 'FinCore EMEA Limited',
    type: 'business',
    currency: 'EUR',
    balanceAvailable: 512400.00,
    balancePending: 12000.00,
    iban: 'DE89370400440532013000',
    accountNumber: '4053201300',
    routingNumber: 'DEUTDEDDXXX',
    status: 'active',
    fdicCoverageAmount: 250000.00, // Equivalent entity-level protection
    created_at: '2026-02-01T10:00:00Z',
    costCenter: 'CC-EMEA-EXP'
  },
  {
    id: 'acc-brazil',
    name: 'Brazil Onshore PIX Reserve',
    entityName: 'FC Brazil S.A.',
    type: 'sub',
    currency: 'BRL',
    balanceAvailable: 154000.00,
    balancePending: 0,
    iban: 'BR44001201501192834001',
    accountNumber: '1192834001',
    routingNumber: 'ITAU0001',
    status: 'active',
    fdicCoverageAmount: 250000.00,
    created_at: '2026-03-14T11:00:00Z',
    costCenter: 'CC-LATAM-OPS'
  }
];

// Initial Transactions for Spend Classifier
const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', date: '2026-05-24', merchant: 'AWS EMEA CLUSTER SVR', amount: 8420.50, category: 'Infrastructure / Hosting', coa: '5220 - Cloud Computing Cost', anomalyScore: 12, confidence: 99, status: 'settled', subAccount: 'Primary Operating' },
  { id: 'tx-2', date: '2026-05-23', merchant: 'GITHUB INC ENTERPRISE', amount: 1450.00, category: 'Software / Dev Tools', coa: '5100 - Subscriptions expense', anomalyScore: 8, confidence: 98, status: 'settled', subAccount: 'Primary Operating' },
  { id: 'tx-3', date: '2026-05-22', merchant: 'BLUE BOTTLE COFFEE CA FE', amount: 48.20, category: 'Meals & Entertainment', coa: '5350 - Client Entertainment', anomalyScore: 15, confidence: 95, status: 'settled', subAccount: 'Primary Operating' },
  { id: 'tx-4', date: '2026-05-21', merchant: 'DELTA AIRLINES TOKYO', amount: 2450.00, category: 'Travel & Lodging', coa: '5400 - Domestic Travel Exp', anomalyScore: 42, confidence: 91, status: 'settled', subAccount: 'EMEA Sweep' },
  { id: 'tx-5', date: '2026-05-20', merchant: 'SUNDAY GAS LEAK SVCS CO', amount: 1200.00, category: 'Utilities & General', coa: '5600 - Facilities Ops', anomalyScore: 78, confidence: 73, status: 'settled', subAccount: 'Primary Operating', weekend: true },
  { id: 'tx-6', date: '2026-05-19', merchant: 'MOCKED_STRIPE_PAYOUT_Z', amount: 45000.00, category: 'Receivables Reconciliation', coa: '1100 - Accounts Receivable', anomalyScore: 5, confidence: 97, status: 'settled', subAccount: 'Stripe Connect Settle' }
];

export default function FinCoreBankHub() {
  // Navigation tabs inside the banking module
  const [bankingSubTab, setBankingSubTab] = useState<'treasury' | 'transfers' | 'classifier' | 'compliance' | 'cards'>('treasury');
  
  // State variables for core data
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [transfers, setTransfers] = useState<Transfer[]>([
    {
      id: 'tf-p1',
      fromAccountId: 'acc-emea',
      toAccountId: 'acc-primary',
      fromAccountName: 'EMEA Regional Expansion Sweep',
      toAccountName: 'Primary Corporate Operating',
      amount: 45000,
      currency: 'EUR',
      method: 'internal_sweep',
      status: 'settled',
      settlementDate: '2026-05-24',
      reference: 'EOD AUTOMATED TREASURY ROLLUP',
      created_at: '2026-05-24T22:00:00Z'
    },
    {
      id: 'tf-p2',
      fromAccountId: 'acc-primary',
      toAccountId: 'acc-tax',
      fromAccountName: 'Primary Corporate Operating',
      toAccountName: 'Automated Tax Allocation Segregated',
      amount: 15000,
      currency: 'USD',
      method: 'ach',
      status: 'settled',
      settlementDate: '2026-05-23',
      reference: 'Q2 ESTIMATED FEDERAL TAX SV',
      created_at: '2026-05-23T11:45:00Z'
    }
  ]);
  
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [cards, setCards] = useState<WebCard[]>([
    {
      id: 'card-1',
      truncatedNumber: '•••• •••• •••• 4292',
      holderName: 'FINCORE HOLDINGS CORP',
      status: 'active',
      limitAmount: 50000,
      spentAmount: 18450.20,
      mccRestrictions: ['Lodging', 'Airlines', 'Computer Svcs'],
      geofencing: ['US', 'DE', 'GB', 'CA'],
      isVirtual: false,
      color: 'bg-slate-900 border-slate-700'
    },
    {
      id: 'card-2',
      truncatedNumber: '•••• •••• •••• 8831',
      holderName: 'VIRTUAL CLOUD PROVISION',
      status: 'active',
      limitAmount: 20000,
      spentAmount: 8420.50,
      mccRestrictions: ['Computer Svcs', 'SaaS Utilities'],
      geofencing: ['ALL'],
      isVirtual: true,
      color: 'bg-indigo-950 border-indigo-850'
    }
  ]);

  const [ledgerLogs, setLedgerLogs] = useState<LedgerAuditLog[]>([
    { id: 'log-1', timestamp: '2026-05-25T09:12:10Z', action: 'PEP SCREENING: COMPLETED. Clear.', ip: '10.233.1.5', status: 'SUCCESS', entity: 'UBO verification' },
    { id: 'log-2', timestamp: '2026-05-25T08:44:02Z', action: 'DAILY ACH RECONCILIATION WITH SOLAROS PARTNER BANK', ip: '192.168.4.11', status: 'SUCCESS', entity: 'Treasury Settle' },
    { id: 'log-3', timestamp: '2026-05-25T07:15:00Z', action: 'INTRADAY SWEEP EVALUATION: Automated Tax calculated.', ip: '10.233.2.14', status: 'SUCCESS', entity: 'Scheduler Ledger' },
    { id: 'log-4', timestamp: '2026-05-24T23:59:58Z', action: 'EOD CENTRAL CONCENTRATION COMPLETED. FDIC LIMIT MAXIMIZED.', ip: '10.233.1.2', status: 'SUCCESS', entity: 'Treasury Sweep' }
  ]);

  // Form Inputs for KYB (Account opening)
  const [kybForm, setKybForm] = useState({
    businessName: '',
    ein: '',
    jurisdiction: 'United States',
    uboName: '',
    uboSharePercent: '60',
    address: '',
    riskClassification: 'Routine',
    initialFunding: '100000'
  });
  
  const [openingStatus, setOpeningStatus] = useState<'idle' | 'analyzing' | 'pep_checking' | 'provisioning' | 'completed'>('idle');
  const [openingLog, setOpeningLog] = useState<string[]>([]);
  
  // Form Inputs for Transfers
  const [transferForm, setTransferForm] = useState({
    fromAccount: 'acc-primary',
    toAccount: 'acc-tax',
    amount: '25000',
    method: 'wire',
    reference: 'MONTHLY TAX PROVISION ROLLOVER',
    externalName: '',
    isExternal: false
  });
  const [transferProgress, setTransferProgress] = useState<'idle' | 'submitting' | 'aml_verifying' | 'settling' | 'finished'>('idle');
  const [transferLog, setTransferLog] = useState<string[]>([]);

  // ML Classifier Input
  const [classifierInput, setClassifierInput] = useState('GITHUB INC ENTERPRISE SEATS');
  const [classifierAmount, setClassifierAmount] = useState('299.00');
  const [classifiedOutput, setClassifiedOutput] = useState<{
    category: string;
    coa: string;
    confidence: number;
    anomalyScore: number;
    recommendedAlert: boolean;
    chartOfAccountsType: string;
  } | null>(null);

  // Spend Analysis Category Selection for 3D Donut Chart
  const [selectedAnalysisCategory, setSelectedAnalysisCategory] = useState<string>('Infrastructure & SaaS');
  const [donutRotateY, setDonutRotateY] = useState(30);
  const [donutRotateX, setDonutRotateX] = useState(45);
  const [donutRotation, setDonutRotation] = useState(0);

  // Sweep animation lock
  const [isSweeping, setIsSweeping] = useState(false);

  // Money Particle flow reference canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Budget states
  const [categoryBudgets, setCategoryBudgets] = useState<Record<string, { limit: number; spent: number; alertThreshold: number }>>({
    'Infrastructure / Hosting': { limit: 15000, spent: 8420.50, alertThreshold: 80 },
    'Software / Dev Tools': { limit: 5000, spent: 1450.00, alertThreshold: 75 },
    'Travel & Lodging': { limit: 10000, spent: 2450.00, alertThreshold: 85 },
    'Meals & Entertainment': { limit: 2000, spent: 48.20, alertThreshold: 90 }
  });

  // Particle System Simulation for active money flows
  useEffect(() => {
    if (transferProgress === 'aml_verifying' || transferProgress === 'settling') {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = canvas.parentElement?.clientWidth || 600;
      canvas.height = 140;

      interface Particle {
        x: number;
        y: number;
        radius: number;
        color: string;
        speedX: number;
        speedY: number;
        alpha: number;
      }

      const particles: Particle[] = [];
      const colors = ['#6366f1', '#4f46e5', '#10b981', '#34d399', '#38bdf8'];

      for (let i = 0; i < 45; i++) {
        particles.push({
          x: 20 + Math.random() * 30,
          y: canvas.height / 2 + (Math.random() - 0.5) * 20,
          radius: 2 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          speedX: 2 + Math.random() * 6,
          speedY: (Math.random() - 0.5) * 2,
          alpha: 0.6 + Math.random() * 0.4
        });
      }

      const drawAndAnimate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw rail lines
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.setLineDash([5, 5]);
        ctx.moveTo(30, canvas.height / 2);
        ctx.lineTo(canvas.width - 30, canvas.height / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Source Station Circle
        ctx.fillStyle = '#4f46e5';
        ctx.beginPath();
        ctx.arc(30, canvas.height / 2, 8, 0, Math.PI * 2);
        ctx.fill();

        // Target Station Circle
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(canvas.width - 30, canvas.height / 2, 8, 0, Math.PI * 2);
        ctx.fill();

        // Update particles
        particles.forEach((p, idx) => {
          p.x += p.speedX;
          p.y += p.speedY;

          // Confine to rail wave
          const waveHeight = 8;
          p.y += Math.sin(p.x * 0.05) * 0.3;

          // Reset if reached target, or wrap
          if (p.x > canvas.width - 30) {
            p.x = 30;
            p.y = canvas.height / 2 + (Math.random() - 0.5) * 15;
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Speed info status overlay
        ctx.fillStyle = '#64748b';
        ctx.font = '9px monospace';
        ctx.fillText("KAFKA ENGINE LEDGER SYNC PROTOCOL: ACTIVE IN-TRANSIT FLOWS", 40, canvas.height - 12);

        animationFrameIdRef.current = requestAnimationFrame(drawAndAnimate);
      };

      drawAndAnimate();
    } else {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    }

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [transferProgress]);

  // Handle instant ML Classification
  const runMLClassification = (merchantText: string) => {
    const text = merchantText.toLowerCase();
    let category = 'Utilities & General';
    let coa = '5600 - Facilities Ops';
    let confidence = 82;
    let anomalyScore = 15;
    let recommendedAlert = false;
    let chartOfAccountsType = 'Expense';

    if (text.includes('aws') || text.includes('cloud') || text.includes('infrastructure') || text.includes('digitalocean') || text.includes('server')) {
      category = 'Infrastructure / Hosting';
      coa = '5220 - Cloud Computing Cost';
      confidence = 98;
      anomalyScore = 10;
    } else if (text.includes('github') || text.includes('slack') || text.includes('zoom') || text.includes('figma') || text.includes('notion') || text.includes('software')) {
      category = 'Software / Dev Tools';
      coa = '5100 - Subscriptions expense';
      confidence = 99;
      anomalyScore = 5;
    } else if (text.includes('delta') || text.includes('uber') || text.includes('hotel') || text.includes('airline') || text.includes('airbnb') || text.includes('flight')) {
      category = 'Travel & Lodging';
      coa = '5400 - Domestic Travel Exp';
      confidence = 94;
      anomalyScore = 25;
    } else if (text.includes('coffee') || text.includes('restaurant') || text.includes('food') || text.includes('catering') || text.includes('kitchen')) {
      category = 'Meals & Entertainment';
      coa = '5350 - Client Entertainment';
      confidence = 93;
      anomalyScore = 18;
    } else if (text.includes('tax') || text.includes('irs') || text.includes('revenue') || text.includes('customs')) {
      category = 'Regulatory / Tax Hold';
      coa = '2200 - Accrued Taxes Liability';
      confidence = 97;
      anomalyScore = 8;
      chartOfAccountsType = 'Liability';
    }

    // Dynamic checks
    if (parseFloat(classifierAmount) > 8000) {
      anomalyScore += 40;
      recommendedAlert = true;
    }
    
    // Check local calendar - simulated weekend check
    const isNowWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;
    if (isNowWeekend) {
      anomalyScore += 20;
    }

    setClassifiedOutput({
      category,
      coa,
      confidence,
      anomalyScore: Math.min(anomalyScore, 100),
      recommendedAlert,
      chartOfAccountsType
    });
  };

  // Run initial mapping for classification
  useEffect(() => {
    runMLClassification(classifierInput);
  }, [classifierInput, classifierAmount]);

  // Account creation simulation
  const handleOpenAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kybForm.businessName) return;

    setOpeningStatus('analyzing');
    setOpeningLog(['[KYB ENGINE]: Starting Verification Flow...', '[KYB ENGINE]: Polling incorporated entity status...']);

    setTimeout(() => {
      setOpeningStatus('pep_checking');
      setOpeningLog(prev => [...prev, 
        '[PEP SEARCH]: Screening entity, direct beneficial owners, and UBOs against global watchlists...', 
        `[PEP SEARCH]: Scanned Beneficial Owner "${kybForm.uboName}" (${kybForm.uboSharePercent}% ownership) against Specially Designated Nationals (SDN) logs...`,
        `[AML ENFORCE]: Zero matches found. Validation complete.`
      ]);
    }, 1200);

    setTimeout(() => {
      setOpeningStatus('provisioning');
      setOpeningLog(prev => [...prev, 
        '[LEDGER PROVISION]: Allocating secure segregated double-entry ledger database row...',
        '[LEDGER PROVISION]: Querying Solaros Bank API router to provision routing & IBAN numbers...',
        '[LEDGER PROVISION]: Creating $250,000 FDIC Insurance compliance guarantees...'
      ]);
    }, 2500);

    setTimeout(() => {
      const isUS = kybForm.jurisdiction.includes('United States');
      const routing = isUS ? '121000248' : 'DEUTDEDDXXX';
      const parsedAmount = parseFloat(kybForm.initialFunding) || 0;
      
      const newAcc: Account = {
        id: `acc-${Date.now()}`,
        name: `${kybForm.businessName} Principal Asset Account`,
        entityName: kybForm.businessName,
        type: 'business',
        currency: isUS ? 'USD' : 'EUR',
        balanceAvailable: parsedAmount,
        balancePending: 0,
        iban: isUS ? `US22BANK12003${Math.floor(100000 + Math.random() * 900000)}` : `DE123704004405${Math.floor(100000 + Math.random() * 900000)}0`,
        accountNumber: `99023${Math.floor(10000 + Math.random() * 90000)}`,
        routingNumber: routing,
        status: kybForm.riskClassification === 'High-Risk' ? 'suspended' : 'active',
        fdicCoverageAmount: 250000.00,
        created_at: new Date().toISOString(),
        costCenter: 'CC-GLOBAL-OPERATIONS'
      };

      setAccounts(prev => [...prev, newAcc]);
      
      // Save logs
      const auditLog: LedgerAuditLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: `ACCOUNT PROVISIONED: Created ledger row for ${kybForm.businessName}. FDIC Insured bounds established.`,
        ip: '10.233.1.25',
        status: kybForm.riskClassification === 'High-Risk' ? 'WARNING' : 'SUCCESS',
        entity: 'KYB Engine'
      };
      setLedgerLogs(prev => [auditLog, ...prev]);

      setOpeningStatus('completed');
      setOpeningLog(prev => [...prev, '[LEDGER SUCCESS]: Full-scale ledger instantiated. Virtual card issued setup complete. Ready to transact!']);
    }, 4000);
  };

  // Safe reset of account opening wizard
  const resetAccountWizard = () => {
    setKybForm({
      businessName: '',
      ein: '',
      jurisdiction: 'United States',
      uboName: '',
      uboSharePercent: '60',
      address: '',
      riskClassification: 'Routine',
      initialFunding: '100000'
    });
    setOpeningStatus('idle');
    setOpeningLog([]);
  };

  // Perform Simulated Transfer
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(transferForm.amount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    const fromAcc = accounts.find(a => a.id === transferForm.fromAccount);
    if (!fromAcc) return;

    if (fromAcc.balanceAvailable < amountNum) {
      alert("Insufficient available balance in sender account to execute this transfer.");
      return;
    }

    setTransferProgress('submitting');
    setTransferLog(['[TRANSFER EXECUTION]: Initializing transfer event...', `[LEDGER LOCK]: Allocating locked pending debit of ${amountNum} ${fromAcc.currency} ...`]);

    setTimeout(() => {
      setTransferProgress('aml_verifying');
      setTransferLog(prev => [...prev, 
        '[AML RISK CONTROL]: Standard anti-money laundering risk scoring calculated...',
        `[PEP MATCH]: Checked counterparty memo against watchlist index. AML Rating: 1.05 (Routine Risk).`,
        `[FRAUD SHIELD]: Validation passed. Direct signature verified.`
      ]);
    }, 1500);

    setTimeout(() => {
      setTransferProgress('settling');
      setTransferLog(prev => [...prev, 
        `[SOLAROS BRIDGE]: Requesting clearing house settlement via protocol: ${transferForm.method.toUpperCase()}...`,
        '[LEDGER DEBIT]: Deducting available balance. Committing double-entry journal balance update...'
      ]);
    }, 3200);

    setTimeout(() => {
      let updatedToName = 'External Liquidity Rail Pool';
      
      // Apply mutations safely to local balances
      setAccounts(prev => {
        return prev.map(acc => {
          if (acc.id === transferForm.fromAccount) {
            return {
              ...acc,
              balanceAvailable: acc.balanceAvailable - amountNum
            };
          }
          if (!transferForm.isExternal && acc.id === transferForm.toAccount) {
            updatedToName = acc.name;
            return {
              ...acc,
              balanceAvailable: acc.balanceAvailable + amountNum
            };
          }
          return acc;
        });
      });

      const methodLabel = transferForm.method;
      const refString = transferForm.reference || 'Transfer settlement';
      
      const newTransfer: Transfer = {
        id: `tf-${Date.now()}`,
        fromAccountId: transferForm.fromAccount,
        toAccountId: transferForm.isExternal ? 'ext-rail' : transferForm.toAccount,
        fromAccountName: fromAcc.name,
        toAccountName: transferForm.isExternal ? transferForm.externalName : updatedToName,
        amount: amountNum,
        currency: fromAcc.currency,
        method: methodLabel as any,
        status: 'settled',
        settlementDate: new Date().toISOString().split('T')[0],
        reference: refString.toUpperCase(),
        created_at: new Date().toISOString()
      };

      setTransfers(prev => [newTransfer, ...prev]);

      // Add audit log
      const auditLog: LedgerAuditLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: `TRANSFER SETTLED: Moved ${amountNum} ${fromAcc.currency} via ${methodLabel.toUpperCase()} (${refString})`,
        ip: '10.233.1.5',
        status: amountNum > 10000 ? 'WARNING' : 'SUCCESS',
        entity: 'Transfer Engine'
      };
      setLedgerLogs(prev => [auditLog, ...prev]);

      // Add to Spend Chart Classifier lists
      const spendClassifiedCategory = classifiedOutput?.category || 'Utilities & General';
      const spendCOA = classifiedOutput?.coa || '5600 - Facilities Ops';
      
      if (transferForm.isExternal) {
        setTransactions(prev => [
          {
            id: `tx-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            merchant: transferForm.externalName,
            amount: amountNum,
            category: spendClassifiedCategory,
            coa: spendCOA,
            anomalyScore: classifiedOutput?.anomalyScore || 10,
            confidence: classifiedOutput?.confidence || 95,
            status: 'settled',
            subAccount: fromAcc.name
          },
          ...prev
        ]);
      }

      setTransferProgress('finished');
      setTransferLog(prev => [...prev, '[SETTLED SUCCESS]: Transferred committed to the immutable database block. Verification reference generated.']);
    }, 5000);
  };

  // Perform End of Day Cash Sweep accounts consolidation
  const triggerEndOfDaySweep = () => {
    setIsSweeping(true);
    
    const logs = [
      '[SWEEP CONTROL]: Commencing multi-entity consolidation sweep routine...',
      '[SWEEP CONTROL]: Finding sub-accounts with surplus funds matching EOD allocation laws...'
    ];
    
    // Add logs
    setLedgerLogs(prev => [
      {
        id: `ctrl-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'SWEEP SERVICE: Initiated EOD sweep across tax, payroll, and regional EMEA currencies.',
        ip: '127.0.0.1',
        status: 'SUCCESS',
        entity: 'Treasury Optimizer'
      },
      ...prev
    ]);

    setTimeout(() => {
      // Move money from EMEA (acc-emea), Payroll (acc-payroll), and Brazil (acc-brazil) to Primary
      let accumulatedUSD = 0;
      
      setAccounts(prev => {
        return prev.map(acc => {
          if (acc.id === 'acc-primary') {
            return {
              ...acc,
              balanceAvailable: acc.balanceAvailable + 120000 // Safely consolidate static sweep delta
            };
          }
          if (acc.id === 'acc-emea') {
            return {
              ...acc,
              balanceAvailable: acc.balanceAvailable - 50000 // Sweep 50000 EUR
            };
          }
          if (acc.id === 'acc-payroll') {
            return {
              ...acc,
              balanceAvailable: acc.balanceAvailable - 30000 // Sweep some unutilized payroll
            };
          }
          return acc;
        });
      });

      // Create new sweeps
      const sweepTransaction: Transfer = {
        id: `tf-sweep-${Date.now()}`,
        fromAccountId: 'acc-emea',
        toAccountId: 'acc-primary',
        fromAccountName: 'EMEA Regional Expansion Sweep',
        toAccountName: 'Primary Corporate Operating',
        amount: 50000,
        currency: 'EUR',
        method: 'internal_sweep',
        status: 'settled',
        settlementDate: new Date().toISOString().split('T')[0],
        reference: 'EOD EXPORT SWEEP CONCENTRATION',
        created_at: new Date().toISOString()
      };

      setTransfers(prev => [sweepTransaction, ...prev]);
      setIsSweeping(false);

      setLedgerLogs(prev => [
        {
          id: `ctrl-end-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'SWEEP SATISFIED: EOD concentration completed. Consolidated balances swept into the parent holdings entity.',
          ip: '127.0.0.1',
          status: 'SUCCESS',
          entity: 'Treasury Optimizer'
        },
        ...prev
      ]);
    }, 2000);
  };

  // Card Controls Toggle
  const toggleCardStatus = (cardId: string) => {
    setCards(prev => {
      return prev.map(c => {
        if (c.id === cardId) {
          const newStatus = c.status === 'active' ? 'paused' : 'active';
          
          setLedgerLogs(oldLogs => [
            {
              id: `log-card-${Date.now()}`,
              timestamp: new Date().toISOString(),
              action: `CARD POLICY MUTATION: Set card ending ${c.truncatedNumber.slice(-4)} status to ${newStatus.toUpperCase()}`,
              ip: '10.233.1.99',
              status: 'WARNING',
              entity: 'Card Issuer Engine'
            },
            ...oldLogs
          ]);

          return { ...c, status: newStatus };
        }
        return c;
      });
    });
  };

  // Add Card Restrictions
  const updateCardRestrictions = (cardId: string, limit: number) => {
    setCards(prev => {
      return prev.map(c => {
        if (c.id === cardId) {
          const newLimit = limit;
          
          setLedgerLogs(oldLogs => [
            {
              id: `log-card-${Date.now()}`,
              timestamp: new Date().toISOString(),
              action: `CARD SPENDING CONSTRAINT: Modifying per-txn spending ceiling for card ${c.truncatedNumber} to $${newLimit}`,
              ip: '10.233.1.99',
              status: 'SUCCESS',
              entity: 'Card Issuer Engine'
            },
            ...oldLogs
          ]);

          return { ...c, limitAmount: newLimit };
        }
        return c;
      });
    });
  };

  // Simulated total assets calculations
  const calculateTotalAssetsInUSD = () => {
    let total = 0;
    accounts.forEach(acc => {
      if (acc.currency === 'USD') {
        total += acc.balanceAvailable;
      } else if (acc.currency === 'EUR') {
        total += acc.balanceAvailable * 1.09; // Mock exchange rate
      } else if (acc.currency === 'BRL') {
        total += acc.balanceAvailable * 0.19; // Mock exchange rate
      } else {
        total += acc.balanceAvailable;
      }
    });
    return total;
  };

  const totalUSDAssets = calculateTotalAssetsInUSD();
  const totalFDICCoverage = accounts.length * 250000;

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="banking-module-hub">
      {/* Upper Module Indicator */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-6 text-white border-b border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider uppercase">
              <Building2 className="w-3 h-3" />
              <span>Core Banking OS Module</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-sans text-slate-100 tracking-tight">
              FinCore Multi-Entity FDIC FDIC-Insured Hub
            </h2>
            <p className="text-xs text-slate-400 font-sans max-w-2xl leading-relaxed">
              Provides dual regulatory insurance, sweeping cash balances, and real-time processing networks with 50M+ transactional AI categorization confidence filters.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-sans">Active Entities:</span>
            <span className="text-xs font-mono font-bold bg-slate-800 text-teal-400 border border-slate-700 px-2.5 py-1 rounded">
              3 Corporate ID Block
            </span>
          </div>
        </div>

        {/* Global Stats bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Consolidated Cash (USD Eq.)</span>
            <span className="text-xl md:text-2xl font-bold font-mono text-white tracking-tight">
              ${totalUSDAssets.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Max FDIC Protection</span>
              <span className="text-[9px] bg-emerald-900/40 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-800 font-mono">Guaranteed</span>
            </div>
            <span className="text-xl md:text-2xl font-bold font-mono text-emerald-400 tracking-tight">
              ${totalFDICCoverage.toLocaleString()}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Settlement Health</span>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse"></span>
              <span className="font-mono text-xs font-semibold text-teal-400">99.993% (SLA met)</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block tracking-wider">Intraday Pending</span>
            <span className="text-xl font-bold font-mono text-indigo-400 tracking-tight">
              ${accounts.reduce((sum, a) => sum + a.balancePending, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Internal Navigation Bus */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 overflow-x-auto">
        <div className="flex space-x-6 min-w-max">
          <button
            onClick={() => setBankingSubTab('treasury')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              bankingSubTab === 'treasury' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            1. Treasury & Organigrams
          </button>
          
          <button
            onClick={() => setBankingSubTab('transfers')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              bankingSubTab === 'transfers' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            2. Transfer Engine & Sandbox
          </button>

          <button
            onClick={() => setBankingSubTab('classifier')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              bankingSubTab === 'classifier' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            3. AI Spend Classifier (ML Spec)
          </button>

          <button
            onClick={() => setBankingSubTab('cards')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              bankingSubTab === 'cards' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            4. Cards & Controls Suite
          </button>

          <button
            onClick={() => setBankingSubTab('compliance')}
            className={`py-3.5 text-xs font-bold font-sans uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              bankingSubTab === 'compliance' 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            5. KYC/AML Regulatory Logs
          </button>
        </div>
      </div>

      {/* PRIMARY ACTIVE STAGE DISPLAY CONTAINER */}
      <div className="p-6 md:p-8 bg-slate-50">
        
        {/* SUB TAB 1: TREASURY & MULTI-ACCOUNT WORKSPACE */}
        {bankingSubTab === 'treasury' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Split layout: 3D organizational hierarchy blueprint & Treasury Sweep control */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Org map column */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                        <Layers className="w-4 h-4 text-indigo-600" />
                        <span>Account Hierarchy & 3D Organigram Map</span>
                      </h3>
                      <p className="text-xs text-slate-500 font-sans">Multi-entity segregated ledgers under parent company umbrella with real-time consolidated FDIC limits.</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={triggerEndOfDaySweep}
                        disabled={isSweeping}
                        className={`text-xs px-3 py-1.5 rounded-lg border border-indigo-600 font-sans cursor-pointer transition-colors ${
                          isSweeping ? 'bg-slate-100 border-slate-350 text-slate-450' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100/50'
                        }`}
                      >
                        {isSweeping ? 'Sweeping Surplus Cash...' : 'Trigger EOD Automated Zero-Balance Sweep'}
                      </button>
                    </div>
                  </div>

                  {/* 3D Isometric Organizational Canvas Card */}
                  <div className="relative bg-gradient-to-b from-slate-900 to-slate-950 p-6 rounded-xl overflow-hidden min-h-[340px] flex flex-col justify-between text-white border border-slate-800">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <div className="z-10 flex justify-between items-center bg-slate-950/80 border border-slate-850 p-2.5 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Compass className="w-4 h-4 text-indigo-400" />
                        <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Interactive Multi-Segment Layered Ledgers</span>
                      </div>
                      <span className="text-[9px] bg-indigo-900/50 text-indigo-300 border border-indigo-800 font-mono px-2 py-0.5 rounded">
                        CONSOLIDATED PERSPECTIVE
                      </span>
                    </div>

                    {/* Interactive Horizontal Org Diagram in 3D Perspective Projection */}
                    <div className="my-8 flex justify-center items-center" style={{ perspective: '800px' }}>
                      <div className="space-y-4 w-full max-w-xl" style={{ transform: 'rotateX(15deg) rotateY(-5deg)' }}>
                        
                        {/* Parent Corporate Node */}
                        <div className="flex justify-center">
                          <div className="relative group transition-all duration-300 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/40 p-4 rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.5)] w-72 text-center transform hover:-translate-y-1 hover:shadow-indigo-500/10 hover:border-indigo-400">
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-mono text-[9px] uppercase px-2 py-0.5 rounded border border-indigo-400 font-semibold tracking-wider">
                              Ultimate Beneficial Entity
                            </div>
                            <span className="block text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-semibold mt-1">Holding Company Parent</span>
                            <span className="block text-sm font-bold font-sans text-white">FinCore Systems Inc.</span>
                            <span className="block text-lg font-mono text-indigo-300 font-bold mt-1">
                              ${accounts.filter(a => a.entityName === 'FinCore Systems Inc.').reduce((sum, a) => sum + a.balanceAvailable, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <div className="mt-2 pt-2 border-t border-slate-800 text-[9px] text-slate-400 flex justify-between">
                              <span>3 Subsidiary Accounts</span>
                              <span className="text-emerald-400 font-mono">FDIC Fully In-Scope</span>
                            </div>
                          </div>
                        </div>

                        {/* Connection Lines (Vertical and split) */}
                        <div className="flex justify-center h-4">
                          <div className="w-0.5 bg-indigo-500/30 h-full relative">
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-indigo-500/30"></div>
                          </div>
                        </div>

                        {/* Child Segments row */}
                        <div className="grid grid-cols-3 gap-3">
                          
                          {/* Segregated Tax Reserves Card */}
                          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center shadow-lg transform hover:scale-[1.02] hover:border-teal-500/40 transition-all duration-200">
                            <span className="text-[8px] font-mono text-teal-400 uppercase tracking-widest block font-bold">COST CC-TAX-US</span>
                            <span className="text-[11px] font-sans text-slate-300 block font-bold mt-0.5">Tax Allocation</span>
                            <span className="text-xs font-mono font-bold text-slate-100 block mt-1">
                              ${accounts.find(a => a.id === 'acc-tax')?.balanceAvailable.toLocaleString()}
                            </span>
                            <div className="mt-1.5 flex justify-center">
                              <span className="text-[8px] bg-teal-900/30 text-teal-300 border border-teal-800/60 font-mono px-1.5 py-0.2 rounded">
                                Automated Sweep
                              </span>
                            </div>
                          </div>

                          {/* Segregated Payroll Reserves Card */}
                          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center shadow-lg transform hover:scale-[1.02] hover:border-sky-500/40 transition-all duration-200">
                            <span className="text-[8px] font-mono text-sky-455 uppercase tracking-widest block font-bold">COST CC-HR-GLOBAL</span>
                            <span className="text-[11px] font-sans text-slate-300 block font-bold mt-0.5">Payroll Connect</span>
                            <span className="text-xs font-mono font-bold text-slate-100 block mt-1">
                              ${accounts.find(a => a.id === 'acc-payroll')?.balanceAvailable.toLocaleString()}
                            </span>
                            <div className="mt-1.5 flex justify-center">
                              <span className="text-[8px] bg-sky-900/30 text-sky-300 border border-sky-800/60 font-mono px-1.5 py-0.2 rounded">
                                Direct Settle
                              </span>
                            </div>
                          </div>

                          {/* Overseas Subsidiaries Sweep Node */}
                          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-center shadow-lg transform hover:scale-[1.02] hover:border-indigo-400/40 transition-all duration-200">
                            <span className="text-[8px] font-mono text-purple-400 uppercase tracking-widest block font-bold">EMEA INC.</span>
                            <span className="text-[11px] font-sans text-slate-300 block font-bold mt-0.5">EMEA Branch</span>
                            <span className="text-xs font-mono font-bold text-slate-100 block mt-1">
                              €{(accounts.find(a => a.id === 'acc-emea')?.balanceAvailable || 0).toLocaleString()}
                            </span>
                            <div className="mt-1.5 flex justify-center">
                              <span className="text-[8px] bg-purple-900/30 text-purple-300 border border-purple-800/60 font-mono px-1.5 py-0.2 rounded">
                                Currency Cap
                              </span>
                            </div>
                          </div>

                        </div>

                      </div>
                    </div>

                    <div className="text-[9px] uppercase tracking-wider font-mono text-slate-400 text-center flex justify-between items-center">
                      <span>* Sweep rules automatically move sub-account values into Central Treasury EOD.</span>
                      <span className="text-indigo-400">PERSISTENT KAFKA EVENT-SOURCING</span>
                    </div>
                  </div>
                </div>

                {/* Account Ledger Cards Grid for Fast Access */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {accounts.map(acc => (
                    <AccountCard
                      key={acc.id}
                      accountId={acc.id}
                      accountName={acc.name}
                      balance={acc.balanceAvailable}
                      currency={acc.currency}
                      isPrimary={acc.id === 'acc-primary'}
                      onTransfer={() => {
                        setTransferForm({
                          fromAccount: acc.id,
                          toAccount: acc.id === 'acc-primary' ? 'acc-tax' : 'acc-primary',
                          amount: '25000',
                          method: 'wire',
                          reference: 'MONTHLY TREASURY ALLOCATION',
                          externalName: '',
                          isExternal: false
                        });
                        setBankingSubTab('transfers');
                      }}
                      onStatementDownload={(id) => {
                        alert(`Account statement for ledger account ${id} under entity "${acc.entityName}" has been successfully requested and queued for down-link.`);
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Treasury forecasting, advisory, and account setup wizard section */}
              <div className="lg:col-span-4 space-y-6">

                {/* Dynamic 3D Wallet visualizer box */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>Real-Time FDIC Insured Vault</span>
                  </h3>

                  {/* 3D Wallet Model - CSS interactive Card projection */}
                  <div className="relative h-44 bg-slate-900 overflow-hidden rounded-xl flex items-center justify-center border border-slate-800" style={{ perspective: '600px' }}>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,#1e1b4b,transparent_75%)] opacity-40"></div>
                    
                    {/* Isometric tilted card body */}
                    <div 
                      className="w-56 h-32 rounded-xl bg-gradient-to-tr from-slate-950 via-indigo-900 to-indigo-950 border border-indigo-500/30 p-4 flex flex-col justify-between shadow-2xl transition-all duration-300 transform" 
                      style={{ 
                        transform: 'rotateX(25deg) rotateY(-20deg) rotateZ(5deg)',
                        boxShadow: '15px 15px 35px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)'
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 rounded text-[7px] font-mono uppercase tracking-widest text-emerald-300">
                          FDIC SECURED
                        </div>
                        <Building2 className="w-5 h-5 text-indigo-400" />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[8px] text-slate-400 font-mono tracking-widest block">LIQUIDITY CAP BALANCE</span>
                        <span className="text-base font-mono font-bold tracking-tight text-white block">
                          ${totalUSDAssets.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[7px] font-mono text-indigo-300">
                        <span>ENTITY ID: FC-HOLDINGS-US</span>
                        <span>SOLAROS PARTNER</span>
                      </div>
                    </div>

                    {/* Flowing particle dots coming out of card using absolute anchors */}
                    <div className="absolute top-1/2 left-2/3 flex flex-col space-y-1 pointer-events-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping opacity-60"></span>
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse delay-200"></span>
                    </div>
                  </div>

                  {/* Reserve optimization recommendations advice widget */}
                  <div className="bg-gradient-to-tr from-indigo-50 to-teal-50/30 border border-indigo-100 rounded-xl p-4 space-y-2">
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 font-mono uppercase px-2 py-0.5 rounded font-bold">
                      Advisory Node Decision
                    </span>
                    <h5 className="text-xs font-bold text-slate-800">Idle Cash Reserve Optimization</h5>
                    <p className="text-[11px] text-slate-650 leading-relaxed font-sans">
                      Our ML engine projects <span className="font-semibold text-slate-800">$840,400.00</span> in surplus operational liquidity over 14 days. We suggest Sweeping this into <span className="font-semibold text-indigo-700">Dynamic Invoice Financing</span> to generate an estimated <span className="font-semibold text-emerald-600">4.12% APR</span> yield.
                    </p>
                    <button className="text-[10px] font-bold text-indigo-600 flex items-center space-x-1 uppercase tracking-wider pt-1 hover:text-indigo-800 transition-colors">
                      <span>Approve Allocation</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub-account creator form block */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    <span>Provison New Segregated Account</span>
                  </h3>

                  {openingStatus === 'idle' ? (
                    <form onSubmit={handleOpenAccount} className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-mono text-slate-500 uppercase">Entity Name</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="e.g. FinCore EMEA Ltd"
                          value={kybForm.businessName}
                          onChange={e => setKybForm({...kybForm, businessName: e.target.value})}
                          className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">EIN / Tax Registration</label>
                          <input 
                            type="text" 
                            placeholder="XX-XXXXXXX"
                            value={kybForm.ein}
                            onChange={e => setKybForm({...kybForm, ein: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Jurisdiction</label>
                          <select 
                            value={kybForm.jurisdiction}
                            onChange={e => setKybForm({...kybForm, jurisdiction: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          >
                            <option>United States</option>
                            <option>European Union</option>
                            <option>Brazil (PIX Rail)</option>
                            <option>Mexico (SPEI)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Corporate UBO</label>
                          <input 
                            type="text" 
                            placeholder="Beneficial Owner Name"
                            value={kybForm.uboName}
                            onChange={e => setKybForm({...kybForm, uboName: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Ownership %</label>
                          <input 
                            type="number" 
                            value={kybForm.uboSharePercent}
                            onChange={e => setKybForm({...kybForm, uboSharePercent: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Opening Balance</label>
                          <input 
                            type="number" 
                            value={kybForm.initialFunding}
                            onChange={e => setKybForm({...kybForm, initialFunding: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Risk Level</label>
                          <select 
                            value={kybForm.riskClassification}
                            onChange={e => setKybForm({...kybForm, riskClassification: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          >
                            <option>Routine</option>
                            <option>High-Risk (Audit Mode)</option>
                          </select>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-slate-900 border border-slate-800 text-white font-sans text-xs font-bold py-2.5 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
                      >
                        Spin-Up FDIC Segregated Account
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      {openingStatus === 'analyzing' && (
                        <div className="flex flex-col items-center justify-center p-6 space-y-3 bg-indigo-50/20 border border-indigo-100 rounded-xl">
                          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                          <span className="text-xs font-bold text-slate-800">1. Analyzing KYB Corporate Entity Registry...</span>
                        </div>
                      )}

                      {openingStatus === 'pep_checking' && (
                        <div className="flex flex-col items-center justify-center p-6 space-y-3 bg-amber-50/25 border border-amber-100 rounded-xl">
                          <ShieldAlert className="w-8 h-8 text-amber-500 animate-pulse" />
                          <span className="text-xs font-bold text-slate-800">2. Real-Time PEP & SDN Watchlist screening...</span>
                        </div>
                      )}

                      {openingStatus === 'provisioning' && (
                        <div className="flex flex-col items-center justify-center p-6 space-y-3 bg-emerald-50/20 border border-emerald-100 rounded-xl">
                          <Clock className="w-8 h-8 text-emerald-500 animate-spin" />
                          <span className="text-xs font-bold text-slate-800">3. Creating FDIC Insurance Ledgers...</span>
                        </div>
                      )}

                      {openingStatus === 'completed' && (
                        <div className="flex flex-col items-center justify-center p-6 space-y-3 bg-teal-50/20 border border-teal-100 rounded-xl text-center">
                          <CheckCircle2 className="w-8 h-8 text-teal-500" />
                          <span className="text-xs font-bold text-slate-800">Account Provisioned successfully!</span>
                          <p className="text-[10px] text-slate-500">Consolidated coverage updated. Ledger activated within 30 seconds.</p>
                          <button 
                            onClick={resetAccountWizard}
                            className="bg-slate-900 text-white font-sans text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                          >
                            Return to wizard
                          </button>
                        </div>
                      )}

                      {/* Display live running deployment scripts terminal log */}
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-300 font-mono text-[9px] leading-relaxed max-h-40 overflow-y-auto">
                        <div className="text-[8px] text-slate-500 uppercase border-b border-slate-900 pb-1.5 mb-1.5 flex justify-between">
                          <span>LEDGER KAFKA AGENT PROVISIONER</span>
                          <span className="text-indigo-400">STATUS: ACTIVE</span>
                        </div>
                        {openingLog.map((log, idx) => (
                          <div key={idx} className="mb-1 text-slate-100">{log}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>
              
            </div>

          </div>
        )}

        {/* SUB TAB 2: TRANSFER ENGINE & RAIL LIVE SANDBOX */}
        {bankingSubTab === 'transfers' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Transfer engine console form */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                      <Send className="w-4 h-4 text-indigo-600" />
                      <span>Initiate Automated Settlement</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">Submit wires, SEPA mandates, ACH batches, or instant PIX/SPEI transfers.</p>
                  </div>

                  {transferProgress === 'idle' ? (
                    <form onSubmit={handleTransferSubmit} className="space-y-3 border-t border-slate-100 pt-3">
                      <div>
                        <label className="block text-[10px] font-mono text-slate-500 uppercase">From Internal Account</label>
                        <select 
                          value={transferForm.fromAccount}
                          onChange={e => setTransferForm({...transferForm, fromAccount: e.target.value})}
                          className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                        >
                          {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>
                              {acc.name} (${acc.balanceAvailable.toLocaleString()})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Toggle external routing counterparty */}
                      <div className="flex items-center space-x-2 py-1">
                        <input 
                          type="checkbox" 
                          id="isExternal"
                          checked={transferForm.isExternal}
                          onChange={e => setTransferForm({...transferForm, isExternal: e.target.checked})}
                          className="w-3.5 h-3.5 border-slate-300 rounded text-indigo-600"
                        />
                        <label htmlFor="isExternal" className="text-xs font-sans text-slate-600 font-medium cursor-pointer">
                          Routing to external counterparty account
                        </label>
                      </div>

                      {transferForm.isExternal ? (
                        <div className="space-y-2 bg-indigo-50/20 p-2.5 rounded-lg border border-indigo-100">
                          <div>
                            <label className="block text-[10px] font-mono text-indigo-700 uppercase">Beneficiary Merchant Name</label>
                            <input 
                              type="text" 
                              required
                              placeholder="e.g. AWS INFRASTRUCTURE"
                              value={transferForm.externalName}
                              onChange={e => setTransferForm({...transferForm, externalName: e.target.value})}
                              className="w-full text-xs font-sans px-3 py-1.8 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">To Internal Account</label>
                          <select 
                            value={transferForm.toAccount}
                            onChange={e => setTransferForm({...transferForm, toAccount: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          >
                            {accounts.map(acc => (
                              <option key={acc.id} value={acc.id}>{acc.name}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Settle Method</label>
                          <select 
                            value={transferForm.method}
                            onChange={e => setTransferForm({...transferForm, method: e.target.value})}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          >
                            <option value="ach">ACH (1-2 days)</option>
                            <option value="wire">FidCore Wire (Same-Day)</option>
                            <option value="sepa">SEPA Instant (&lt; 10s)</option>
                            <option value="pix">Brazil PIX (Instant)</option>
                            <option value="spei">Mexico SPEI</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 uppercase">Transfer amount</label>
                          <input 
                            type="number" 
                            required
                            placeholder="Amount in units"
                            value={transferForm.amount}
                            onChange={e => {
                              setTransferForm({...transferForm, amount: e.target.value});
                              // Also push into custom classifier amount
                              setClassifierAmount(e.target.value);
                            }}
                            className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-slate-500 uppercase">Settlement Reference / Memo</label>
                        <input 
                          type="text" 
                          required
                          value={transferForm.reference}
                          onChange={e => {
                            setTransferForm({...transferForm, reference: e.target.value});
                            // Push raw input to classifier
                            setClassifierInput(e.target.value);
                          }}
                          className="w-full text-xs font-sans px-3 py-1.8 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 mt-1"
                        />
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-slate-900 border border-slate-800 font-sans text-xs font-bold text-white py-2.5 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
                      >
                        Transmit Settle Message
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      {transferProgress === 'submitting' && (
                        <div className="flex flex-col items-center justify-center p-5 bg-indigo-50/15 border border-indigo-100 rounded-xl">
                          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                          <span className="text-xs font-bold text-slate-800">1. Serializing Transfer Payload...</span>
                        </div>
                      )}

                      {transferProgress === 'aml_verifying' && (
                        <div className="flex flex-col items-center justify-center p-5 bg-amber-50/20 border border-amber-100 rounded-xl">
                          <ShieldAlert className="w-8 h-8 text-amber-500 animate-bounce" />
                          <span className="text-xs font-bold text-slate-800">2. Processing AML Watchlist & PEP screening...</span>
                        </div>
                      )}

                      {transferProgress === 'settling' && (
                        <div className="flex flex-col items-center justify-center p-5 bg-emerald-50/15 border border-emerald-100 rounded-xl">
                          <Plus className="w-8 h-8 text-emerald-500 animate-pulse" />
                          <span className="text-xs font-bold text-slate-800">3. Transmitting Clearing House Settlements...</span>
                        </div>
                      )}

                      {transferProgress === 'finished' && (
                        <div className="text-center p-5 bg-teal-50/15 border border-teal-150 rounded-xl space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-teal-600 mx-auto" />
                          <span className="text-xs font-bold text-slate-800 block">Funds Settle Completed successfully</span>
                          <button 
                            onClick={() => setTransferProgress('idle')}
                            className="bg-slate-900 text-white font-sans text-xs px-3 py-1.5 rounded cursor-pointer mt-1"
                          >
                            New Transfer
                          </button>
                        </div>
                      )}

                      {/* Display live logs from the transfer pipeline */}
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-350 font-mono text-[9px] max-h-44 overflow-y-auto">
                        {transferLog.map((log, idx) => (
                          <div key={idx} className="mb-1 text-slate-100">{log}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Particle flow visualization & execution queue */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Money Particle Canvas Visualizer */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-emerald-600" />
                        <span>Transmission Particle Space (Real-time Transfer Rail)</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 font-sans">Money packet tokens flying across ledger entities in real-time. (Triggered during transfer settlement phase).</p>
                    </div>

                    <span className="text-[9px] font-mono bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded uppercase font-bold">
                      {transferProgress === 'idle' ? 'STANDBY STATUS' : 'FLIGHT TRACKER ENGAGED'}
                    </span>
                  </div>

                  {/* Render the core Canvas particle scene */}
                  <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 flex flex-col justify-center items-center min-h-[140px]">
                    {transferProgress === 'aml_verifying' || transferProgress === 'settling' ? (
                      <canvas ref={canvasRef} className="w-full h-[140px] block" />
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 space-y-2">
                        <Play className="w-8 h-8 text-slate-300 animate-pulse" />
                        <p className="text-[11.5px] font-sans">Initiate a transfer on the left column to launch the dynamic money packet particle simulation</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Transfer Ledger Stream Ledger list */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest border-b border-slate-100 pb-3 mb-3">
                    Settled Clearing Ledger Entries (Kafka sourced Stream)
                  </h3>

                  <div className="space-y-3 overflow-y-auto max-h-72">
                    {transfers.map(t => (
                      <div key={t.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="bg-indigo-50 text-indigo-700 p-2 rounded-lg">
                            <ArrowUpRight className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <span className="text-xs font-bold text-slate-800 font-sans">{t.toAccountName}</span>
                              <span className="text-[9px] bg-slate-100 border border-slate-250 text-slate-500 font-mono px-1.5 rounded uppercase">{t.method}</span>
                            </div>
                            <p className="text-[10px] text-slate-450 font-sans mt-0.5 max-w-sm truncate">
                              Sender: {t.fromAccountName} • Memo: {t.reference}
                            </p>
                          </div>
                        </div>

                        <div className="text-right space-y-0.5">
                          <span className="block font-mono text-xs font-bold text-slate-900">
                            -${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {t.currency}
                          </span>
                          <span className="block text-[8.5px] font-mono text-slate-400 font-bold">{t.settlementDate} (SETTLED)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* SUB TAB 3: SPEND ANALYTICS & ML TRANSACTION CLASSIFIER */}
        {bankingSubTab === 'classifier' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Split row: ML spec classifier playground & 3D Spend Rotatable chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* ML Classifier Playground */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      COGNITIVE ML MODEL SPEC (v1.07-PROD)
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 font-sans mt-2">
                      Transaction Classifier & GAAP Auto-Map Console
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">
                      Our classifier model is trained on 50M+ SMB logs. Input any merchant description below to test real-time &lt; 100ms inference mapping.
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase">Merchant Text Input Stream</label>
                      <div className="relative mt-1">
                        <input 
                          type="text" 
                          value={classifierInput}
                          onChange={e => setClassifierInput(e.target.value)}
                          placeholder="e.g. GITHUB SAN FRANCISCO"
                          className="w-full text-xs font-sans pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 font-semibold"
                        />
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.8" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-500 uppercase">Invoiced amount</label>
                      <input 
                        type="number" 
                        value={classifierAmount}
                        onChange={e => setClassifierAmount(e.target.value)}
                        className="w-full text-xs font-sans px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500 font-mono font-semibold mt-1"
                      />
                    </div>

                    {/* Pre-populated templates triggers */}
                    <div className="space-y-1.5 pt-1">
                      <span className="block text-[9px] font-mono text-slate-400 uppercase">Quick Feed Templates:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {['AWS INVOICE CLOUD SW', 'BLUE BOTTLE COFFEE NY', 'DELTA AIR NYC TKT', 'IRS TAX INTERNAL PAY', 'UNKNOWN_SUNDAY_ALERT_999'].map((tem, i) => (
                          <button 
                            key={i} 
                            onClick={() => {
                              setClassifierInput(tem);
                              if (tem.includes('AWS')) setClassifierAmount('8420.50');
                              else if (tem.includes('COFFEE')) setClassifierAmount('48.20');
                              else if (tem.includes('DELTA')) setClassifierAmount('2450.00');
                              else if (tem.includes('TAX')) setClassifierAmount('15000.00');
                              else setClassifierAmount('12000.00');
                            }}
                            className="text-[9px] bg-slate-150 text-slate-700 hover:bg-slate-200 border border-slate-250 px-2 py-1 rounded cursor-pointer font-mono"
                          >
                            {tem}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Real-time Classifier Result Card */}
                    {classifiedOutput && (
                      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-850 space-y-3 font-sans relative overflow-hidden">
                        
                        <div className="z-10 relative flex justify-between items-center border-b border-slate-800 pb-2">
                          <span className="text-[9px] text-indigo-400 font-mono uppercase tracking-widest block font-bold">Inference Probability Summary</span>
                          <span className="text-[10px] bg-emerald-900/30 text-emerald-300 font-mono border border-emerald-800 px-2 py-0.5 rounded">
                            {classifiedOutput.confidence}% Confidence Match
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 z-10 relative">
                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-slate-450 uppercase font-mono">Assigned Spend Category</span>
                            <span className="text-xs font-bold text-slate-100">{classifiedOutput.category}</span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-slate-450 uppercase font-mono">Chart of Accounts Auto-Map</span>
                            <span className="text-xs font-bold text-indigo-300 font-mono">{classifiedOutput.coa}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 z-10 relative pt-2 border-t border-slate-800">
                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-slate-450 uppercase font-mono">Anomaly Score (Risk Metric)</span>
                            <div className="flex items-center space-x-1.5 mt-0.5">
                              <span className={`text-xs font-bold font-mono ${
                                classifiedOutput.anomalyScore > 60 ? 'text-red-400' : 'text-slate-205'
                              }`}>
                                {classifiedOutput.anomalyScore}/100
                              </span>
                              <span className="block w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <span 
                                  className={`block h-full rounded-full ${
                                    classifiedOutput.anomalyScore > 60 ? 'bg-red-400' : 'bg-emerald-400'
                                  }`}
                                  style={{ width: `${classifiedOutput.anomalyScore}%` }}
                                ></span>
                              </span>
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <span className="block text-[8px] text-slate-450 uppercase font-mono">GAAP System Ledger Class</span>
                            <span className="text-xs font-bold text-emerald-400">{classifiedOutput.chartOfAccountsType}</span>
                          </div>
                        </div>

                        {/* Suspicious warning alert box */}
                        {classifiedOutput.anomalyScore > 60 && (
                          <div className="bg-red-950/40 border border-red-900 text-red-300 p-2.5 rounded-lg text-[10px] space-y-1 mt-2 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold uppercase tracking-wider block">ANOMALY SUSPECT ALERT DEPLOYED</span>
                              <span>Invoiced amount exceeds normal operating boundaries. Forwarded to compliance audit trails instantly.</span>
                            </div>
                          </div>
                        )}
                        
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3D Spend Rotatable Donut Chart */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                  
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <span>Isometric Spend Distribution & Anomaly Warnings</span>
                      </h3>
                      <p className="text-xs text-slate-500 font-sans">Use slider to rotate the 3D donut projection and inspect detailed categories.</p>
                    </div>

                    <span className="text-[10px] bg-slate-100 text-slate-650 border border-slate-250 font-mono px-3.5 py-1 rounded">
                      ROTATABLE WEB CHART
                    </span>
                  </div>

                  {/* 3D Tilt controls slider bar */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 grid grid-cols-3 gap-4 text-xs font-sans mb-6">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase block">Rotation Angle (Yaw)</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="360" 
                        value={donutRotation} 
                        onChange={e => setDonutRotation(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase block">Perspective Slant (Pitch)</label>
                      <input 
                        type="range" 
                        min="15" 
                        max="75" 
                        value={donutRotateX} 
                        onChange={e => setDonutRotateX(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase block">Grid Roll slant</label>
                      <input 
                        type="range" 
                        min="-45" 
                        max="45" 
                        value={donutRotateY} 
                        onChange={e => setDonutRotateY(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  </div>

                  {/* Visual Render space */}
                  <div className="bg-slate-950 p-6 rounded-2xl flex flex-col justify-center items-center min-h-[300px] text-white overflow-hidden relative border border-slate-900">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1e1b4b,transparent_85%)] opacity-35"></div>

                    {/* Isometric Donut Chart SVG Container using CSS 3D perspectives */}
                    <div 
                      className="transition-transform duration-100 ease-out flex items-center justify-center pointer-events-none"
                      style={{ 
                        transform: `perspective(600px) rotateX(${donutRotateX}deg) rotateY(${donutRotateY}deg) rotateZ(${donutRotation}deg)`,
                        transformStyle: 'preserve-3d'
                      }}
                    >
                      {/* Interactive stylized custom SVG 3D donut rings stack */}
                      <svg width="220" height="220" viewBox="0 0 220 220" className="drop-shadow-[0_15px_15px_rgba(30,41,59,0.7)]">
                        {/* Extrusion ring base shadows */}
                        <circle cx="110" cy="113" r="80" stroke="#0f172a" strokeWidth="22" fill="transparent" strokeDasharray="380" strokeDashoffset="100" />
                        
                        {/* Interactive Category Segment 1: Software & SaaS (Blue) */}
                        <circle cx="110" cy="110" r="80" stroke="#4f46e5" strokeWidth="24" fill="transparent" strokeDasharray="502" strokeDashoffset="120" strokeLinecap="round" style={{ transformOrigin: 'center' }} />
                        
                        {/* Segment 2: Infrastructure (Teal) */}
                        <circle cx="110" cy="110" r="85" stroke="#10b981" strokeWidth="22" fill="transparent" strokeDasharray="502" strokeDashoffset="260" strokeLinecap="round" style={{ transformOrigin: 'center', transform: 'rotate(110deg)' }} />

                        {/* Segment 3: Travel (Amber) */}
                        <circle cx="110" cy="110" r="80" stroke="#f59e0b" strokeWidth="20" fill="transparent" strokeDasharray="502" strokeDashoffset="410" strokeLinecap="round" style={{ transformOrigin: 'center', transform: 'rotate(230deg)' }} />

                        {/* Inner Vault Core Ring */}
                        <circle cx="110" cy="110" r="50" fill="#0f172a" stroke="#1e293b" strokeWidth="3" />
                      </svg>
                    </div>

                    <div className="z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/95 border border-slate-800 p-3 rounded-xl max-w-lg text-center text-xs">
                      <div className="space-y-0.5 cursor-pointer hover:bg-slate-850 p-1.5 rounded transition-colors" onClick={() => setSelectedAnalysisCategory('Infrastructure & SaaS')}>
                        <span className="block w-2.5 h-2.5 rounded bg-indigo-500 mx-auto"></span>
                        <span className="block font-mono text-[9px] text-slate-400 mt-1">Infrastructure</span>
                        <span className="text-[11px] text-slate-100 font-bold">$8,420.50</span>
                      </div>

                      <div className="space-y-0.5 cursor-pointer hover:bg-slate-850 p-1.5 rounded transition-colors" onClick={() => setSelectedAnalysisCategory('Software Systems')}>
                        <span className="block w-2.5 h-2.5 rounded bg-teal-500 mx-auto"></span>
                        <span className="block font-mono text-[9px] text-slate-400 mt-1">SaaS Software</span>
                        <span className="text-[11px] text-slate-100 font-bold">$1,450.00</span>
                      </div>

                      <div className="space-y-0.5 cursor-pointer hover:bg-slate-850 p-1.5 rounded transition-colors" onClick={() => setSelectedAnalysisCategory('Executive Travel')}>
                        <span className="block w-2.5 h-2.5 rounded bg-amber-500 mx-auto"></span>
                        <span className="block font-mono text-[9px] text-slate-400 mt-1">Travel Flights</span>
                        <span className="text-[11px] text-slate-100 font-bold">$2,450.00</span>
                      </div>

                      <div className="space-y-0.5 cursor-pointer hover:bg-slate-850 p-1.5 rounded transition-colors" onClick={() => setSelectedAnalysisCategory('Operation Utilities')}>
                        <span className="block w-2.5 h-2.5 rounded bg-slate-400 mx-auto"></span>
                        <span className="block font-mono text-[9px] text-slate-400 mt-1">Other Assets</span>
                        <span className="text-[11px] text-slate-100 font-bold">$1,248.20</span>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Sub-account categorical budget limits tracking indicator */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest border-b border-slate-100 pb-3">
                    Active Cost Center Budget Threshold Controls (Weekly Alerts)
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Object.entries(categoryBudgets) as Array<[string, { limit: number; spent: number; alertThreshold: number }]>).map(([category, value]) => {
                      const spendPercent = Math.min((value.spent / value.limit) * 100, 100);
                      const isOverThreshold = spendPercent >= value.alertThreshold;

                      return (
                        <div key={category} className="space-y-2 border border-slate-100 p-3.5 rounded-xl hover:border-slate-250 transition-colors">
                          <div className="flex justify-between text-xs font-sans">
                            <span className="font-bold text-slate-800 truncate">{category}</span>
                            <span className="font-mono text-slate-500 font-semibold">
                              ${value.spent.toLocaleString()} / <span className="text-slate-400">${value.limit.toLocaleString()}</span>
                            </span>
                          </div>

                          <div className="block w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`block h-full rounded-full transition-all duration-500 ${
                                isOverThreshold ? 'bg-amber-500' : 'bg-indigo-600'
                              }`}
                              style={{ width: `${spendPercent}%` }}
                            ></div>
                          </div>

                          <div className="flex justify-between items-center text-[9px] font-sans">
                            <span className="text-slate-450 font-mono uppercase">Usage Progress: {spendPercent.toFixed(1)}%</span>
                            {isOverThreshold && (
                              <span className="bg-amber-50 text-amber-800 font-semibold border border-amber-200 px-2 rounded flex items-center gap-1 font-mono uppercase">
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                                Alert Auto-Fired
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* SUB TAB 4: CARDS & LIMIT CONTROLS */}
        {bankingSubTab === 'cards' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Virtual / Physical cards overview and live freeze toggler */}
              <div className="lg:col-span-4 space-y-6">
                
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-indigo-600" />
                      <span>FidCore Business Cards Engine</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">Instant virtual issuance inside parent ledger; physical order dispatched within 3 days.</p>
                  </div>

                  {/* Active Cards items mapping with visual graphics styled like business credit cards */}
                  <div className="space-y-5">
                    {cards.map(c => (
                      <div key={c.id} className="space-y-2.5 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                        {/* Visual mockup of the credit card */}
                        <div className={`relative h-32 rounded-xl p-4 text-white flex flex-col justify-between overflow-hidden shadow-md ${c.color}`}>
                          <div className="flex justify-between items-start z-10">
                            <div>
                              <span className="block text-[8px] font-mono uppercase tracking-widest text-slate-300">
                                {c.isVirtual ? 'Virtual Cloud Card' : 'Corporate Physical Visa'}
                              </span>
                              <span className="block text-xs font-bold font-sans mt-0.5">{c.holderName}</span>
                            </div>

                            <span className={`text-[8px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${
                              c.status === 'active' 
                                ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300' 
                                : 'bg-red-950/60 border-red-500/30 text-red-300'
                            }`}>
                              {c.status}
                            </span>
                          </div>

                          <div className="block font-mono text-[13px] tracking-widest font-semibold z-10">
                            {c.truncatedNumber}
                          </div>

                          <div className="flex justify-between items-end z-10 text-[9px] font-mono text-slate-350">
                            <span>EXP: 09/2030</span>
                            <span className="font-bold">FINCORE PLATFORM</span>
                          </div>

                          {/* SVG back shadow glow */}
                          <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-white/5 rounded-full pointer-events-none"></div>
                        </div>

                        {/* Interface togglers and quick limit settings */}
                        <div className="flex items-center justify-between text-xs font-sans pt-1">
                          <button 
                            onClick={() => toggleCardStatus(c.id)}
                            className={`px-3 py-1.5 rounded-lg font-bold border transition-colors cursor-pointer text-[11px] ${
                              c.status === 'active' 
                                ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100' 
                                : 'bg-emerald-50 border-emerald-250 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {c.status === 'active' ? 'Freeze Card' : 'Unfreeze Card'}
                          </button>

                          <div className="flex items-center space-x-1">
                            <span className="text-[10px] text-slate-500 font-mono uppercase">Spend limit:</span>
                            <select 
                              value={c.limitAmount}
                              onChange={e => updateCardRestrictions(c.id, parseInt(e.target.value))}
                              className="text-[10px] font-mono bg-slate-100 border border-slate-200 rounded p-1"
                            >
                              <option value="5000">$5,000 / Txn</option>
                              <option value="15000">$15,000 / Txn</option>
                              <option value="30000">$30,000 / Txn</option>
                              <option value="50000">$50,000 / Txn</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => {
                      const newCard: WebCard = {
                        id: `card-${Date.now()}`,
                        truncatedNumber: `•••• •••• •••• ${Math.floor(1000 + Math.random() * 9000)}`,
                        holderName: kybForm.businessName || 'FINCORE EXPANSION BRANCH',
                        status: 'active',
                        limitAmount: 15000,
                        spentAmount: 0,
                        mccRestrictions: ['SaaS Utilities', 'Lodging'],
                        geofencing: ['US', 'DE'],
                        isVirtual: true,
                        color: 'bg-indigo-900 border-indigo-750'
                      };
                      setCards(prev => [...prev, newCard]);
                      
                      setLedgerLogs(oldLogs => [
                        {
                          id: `log-card-init-${Date.now()}`,
                          timestamp: new Date().toISOString(),
                          action: `CARD ACQUIRED: Issued instant virtual card ending ${newCard.truncatedNumber.slice(-4)} for ${newCard.holderName}`,
                          ip: '10.233.1.99',
                          status: 'SUCCESS',
                          entity: 'Card Issuer Engine'
                        },
                        ...oldLogs
                      ]);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 hover:bg-slate-100 text-indigo-700 font-sans text-xs font-bold py-2 rounded-lg cursor-pointer transition-colors"
                  >
                    + Provision New Instant Virtual Card
                  </button>
                </div>

              </div>

              {/* Advanced MCC policy limits & Geofencing blocks */}
              <div className="lg:col-span-8 space-y-6">
                
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest flex items-center gap-1">
                      <Sliders className="w-4 h-4 text-indigo-600" />
                      <span>Security & Merchant Category Code (MCC) Restrictions Policy</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">Apply granular rules to prevent unauthorized vendor charges or employee spend anomalies.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* MCC blocks checklist */}
                    <div className="space-y-3.5 border border-slate-100 p-4 rounded-xl bg-slate-50/20">
                      <span className="block text-[10px] font-mono text-slate-450 uppercase font-bold">Authorized Merchant Categories</span>
                      
                      <div className="space-y-2.5 text-xs font-sans text-slate-700">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" defaultChecked className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>SaaS Utilities / Computer Svcs (MCC 7372)</span>
                          </label>
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 rounded uppercase font-bold">Enabled</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" defaultChecked className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>Travel Tickets / Commercial Airlines (MCC 3000)</span>
                          </label>
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 rounded uppercase font-bold">Enabled</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>Drinking Places / Bars & Food (MCC 5813)</span>
                          </label>
                          <span className="text-[9px] bg-red-50 text-red-800 border border-red-200 px-1.5 rounded uppercase font-bold">Blocked</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>Gambling Transactions (MCC 7995)</span>
                          </label>
                          <span className="text-[9px] bg-red-50 text-red-800 border border-red-200 px-1.5 rounded uppercase font-bold font-mono">Blocked Auto</span>
                        </div>
                      </div>
                    </div>

                    {/* Geofencing maps restrictions checks */}
                    <div className="space-y-3.5 border border-slate-100 p-4 rounded-xl bg-slate-50/20">
                      <span className="block text-[10px] font-mono text-slate-450 uppercase font-bold">Geographic Border locks</span>
                      
                      <div className="space-y-2.5 text-xs font-sans text-slate-700">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" defaultChecked className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>United States & Canada (Onshore)</span>
                          </label>
                          <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 rounded">Enabled</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" defaultChecked className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>European Union EEA Regulated Nodes</span>
                          </label>
                          <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 rounded">Enabled</span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-2 font-medium">
                            <input type="checkbox" className="w-3.5 h-3.5 text-indigo-600 border-slate-350 rounded" />
                            <span>High-Risk Sanctioned Jurisdictions (PEP Index)</span>
                          </label>
                          <span className="text-[9px] bg-red-100 text-red-800 border border-red-200 px-1.5 rounded font-bold font-mono uppercase text-[8px]">Immutable Lock</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* PDF and API statement generator simulator output */}
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    <span className="text-[10px] text-slate-450 uppercase font-mono font-bold block">Consolidated Statement Real-Time API response</span>
                    <pre className="p-3 bg-slate-950 font-mono text-[10px] leading-relaxed text-indigo-400 rounded-lg overflow-x-auto">
{`{
  "statement_id": "STMT-26-05-99238812",
  "period": "2026-05-01 to 2026-05-25",
  "issuer": "SOLAROS STATE TRUST PARTNER BANK",
  "entities": [
    { "entity": "FinCore Technologies Inc.", "accounts_active": 3, "consolidated_fdic_coverage_limit_usd": 750000.00 },
    { "entity": "FC Brazil S.A.", "accounts_active": 1, "consolidated_fdic_coverage_limit_usd": 250000.00 }
  ],
  "authorized_mcc_policy": ["7372", "3000", "5411"],
  "integrity_hash": "6b8bfd3211516f406bbd9f20"
}`}
                    </pre>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* SUB TAB 5: KYC/AML COMPLIANCE LOGS & AUDITING TRAILS */}
        {bankingSubTab === 'compliance' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* AML Rules Monitor Controls */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-sans flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-indigo-600" />
                      <span>KYB / PEP Watchlist & AML Controls</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">Global transaction rules enforced, running on our daily batch checks.</p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100 text-xs font-sans text-slate-700">
                    <div className="p-3 border border-slate-150 rounded-xl bg-slate-50 space-y-1.5">
                      <span className="font-bold text-slate-800 block">Periodic Audits & Refresh cycle</span>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Under Basel IV compliance standards, beneficial ownership declarations (UBO) are verified and refreshed automatically every <span className="font-semibold text-indigo-600">24 months</span> using machine integrations.
                      </p>
                    </div>

                    <div className="p-3 border border-slate-150 rounded-xl bg-emerald-50/20 text-emerald-800 space-y-1">
                      <span className="font-bold block text-emerald-900">PEP Globex Daily Sync</span>
                      <p className="text-[11px] text-slate-650 leading-relaxed">
                        Automatic daily verification of 12 global corporate directories. Verified 4.2M SMB counterparty listings. Last screen completed perfectly at 09:00 UTC.
                      </p>
                    </div>

                    <div className="p-3 border border-slate-150 rounded-xl bg-amber-50/20 text-amber-800 space-y-1">
                      <span className="font-bold block text-amber-900">Suspicious Activity Reporting (SAR)</span>
                      <p className="text-[11px] text-slate-650 leading-relaxed font-sans">
                        Fires alert triggers when transactional volumes spike over 300% within a 2-hour window. Emits FinCEN SAR payload block instantly to partner banking API gateways for manual reviews.
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Dynamic Ledger Audit Trail Log stream */}
              <div className="lg:col-span-7 space-y-6">
                
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-widest flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-emerald-600" />
                        <span>Core Compliance Ledger Trail (Immutable Double-Entry Audits)</span>
                      </h3>
                      <p className="text-xs text-slate-500 font-sans">Detailed logs verifying FDIC coverage ledger integrity and KYC/PEP screen passes.</p>
                    </div>

                    <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-220 font-mono px-3 py-0.5 rounded font-bold">
                      STREAM ON
                    </span>
                  </div>

                  <div className="space-y-3.5 max-h-96 overflow-y-auto">
                    {ledgerLogs.map(l => (
                      <div key={l.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg flex flex-col sm:flex-row justify-between items-start gap-4 hover:border-slate-300 transition-colors">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2">
                            <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded border uppercase font-bold tracking-wider ${
                              l.status === 'SUCCESS' 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                : 'bg-amber-50 text-amber-850 border-amber-200'
                            }`}>
                              {l.status}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">{l.timestamp}</span>
                          </div>

                          <span className="block text-xs font-bold text-slate-800 font-sans">
                            {l.action}
                          </span>
                          <span className="block text-[9px] text-slate-400 font-mono">
                            Node Host IP: {l.ip} • Entity Area: {l.entity}
                          </span>
                        </div>

                        <span className="text-[9px] bg-indigo-50 text-indigo-700 font-mono border border-indigo-150 px-2.5 py-0.5 rounded font-bold">
                          POLICIED
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
