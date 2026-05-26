import React from 'react';
import { 
  ShieldAlert, 
  Lock, 
  Eye, 
  Server, 
  CheckCircle, 
  FileCheck, 
  History, 
  Radio 
} from 'lucide-react';

export default function SecurityCompliance() {
  const securityRules = [
    {
      id: 'encryption',
      title: 'End-to-End Encryption Strategy',
      icon: Lock,
      control: 'TLS 1.3 / AES-256-GCM',
      description: 'Zero data travels unencrypted. Browser API requests terminate at Envoy edge using strict TLS 1.3. Internal packet routing between microservices enforces mutual TLS (mTLS) with cryptographically ephemeral SPIRE keys. DB stores are wrapped in physical AES-256-GCM envelope hashes.'
    },
    {
      id: 'zero-trust',
      title: 'Zero-Trust mTLS Network Routing',
      icon: Radio,
      control: 'Istio & SPIRE Ephemeral Certs',
      description: 'Service-to-service communication is fundamentally unauthorized by default. Identity verification is assigned explicitly via Open Policy Agent (OPA) sidecars reading localized JWT claims. Service keys expire and rotate automatically every 60 minutes.'
    },
    {
      id: 'secrets',
      title: 'KMS Secrets Rotation Management',
      icon: Server,
      control: 'HashiCorp Vault & AWS KMS',
      description: 'Application containers boot with zero plaintext keys or environment secrets. Database credentials are generated on-demand with 12-hour automated expirations. Envelope decryption keys are hardware-isolated inside Cloud HSM standard FIPS 140-2 Level 3 bounds.'
    }
  ];

  const complianceStandards = [
    {
      id: 'pci',
      title: 'PCI DSS Level 1 Isolated Vaulting',
      checkpoint: 'Strict System Isolation',
      desc: 'Primary accounts and cardholder PAN records are restricted exclusively inside a decoupled tokenization vault within private subnets with no direct API gateway access. Card tokens exchange globally via standard asymmetric ephemeral signatures.'
    },
    {
      id: 'soc2',
      title: 'Continuous Automated SOC 2 Type II Bounds',
      checkpoint: 'Vanta continuous tracking api',
      desc: 'All container modifications and developer code pushes require cryptographically signed human-approvals. Automated configuration scanners audit K8s manifests, IAM guidelines, and container vulnerability state reports continuously.'
    },
    {
      id: 'audit',
      title: 'Immutable, Write-Once Ledger Audit Logs',
      checkpoint: 'AWS QLDB / Oracle Immutable Tables',
      desc: 'Standard administrator roles cannot modify historical auditing transactions. High-value database states or privilege adjustments write sequentially to an immutable write-once ledger, supported by cryptographic block hashes.'
    },
    {
      id: 'residency',
      title: 'Multi-Country Regulatory Reporting pipeline',
      checkpoint: 'AML / BaFin / SEC / FCA auto-feed',
      desc: 'Decoupled analytics reporting pods aggregate ledger changes daily, writing sanitized transaction files to localized secure FTP targets per regulatory locale requirements (US SEC, UK FCA, German BaFin) based on transaction jurisdiction tags.'
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="security-compliance-panel">
      
      {/* Security Architecture Column */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100 mb-5">
            <div className="p-2 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-lg">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold font-sans text-slate-900 leading-tight">Advanced Security Architecture (Section 6)</h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">Physical and cryptographic controls securing the transaction envelope.</p>
            </div>
          </div>

          <div className="space-y-4">
            {securityRules.map((sec) => {
              const Icon = sec.icon;
              return (
                <div key={sec.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 font-sans">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2.5">
                      <Icon className="w-4 h-4 text-indigo-600" />
                      <span className="font-semibold text-slate-800 text-sm">{sec.title}</span>
                    </div>
                    <span className="text-[10px] font-mono font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
                      {sec.control}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1.5 border-t border-slate-200/50">
                    {sec.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {// Regulatory & Auditing Column
      }
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-100 mb-5">
            <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-lg">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold font-sans text-slate-900 leading-tight">Compliance & Regulatory Layer (Section 10)</h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">Automated compliance tracking systems validating localized regulations.</p>
            </div>
          </div>

          <div className="space-y-4">
            {complianceStandards.map((comp) => {
              return (
                <div key={comp.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 font-sans">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-slate-800 text-sm flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>{comp.title}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {comp.checkpoint}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1.5 border-t border-slate-200/50">
                    {comp.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
