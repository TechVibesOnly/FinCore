import { Microservice, DataFlow, DatabaseTable, ApiContract, RiskItem, DeploymentConfig } from '../types';

export const MICROSERVICES: Microservice[] = [
  {
    id: 'envoy-gateway',
    name: 'Envoy Edge Gateway',
    category: 'gateway',
    responsibility: 'Translates external HTTPS traffic into internal gRPC calls, handles rate limiting, geo-routing, TLS termination, and request authentication validation.',
    techStack: ['Envoy Proxy', 'WebAssembly (WASM)', 'C++'],
    tpsLimit: 12000,
    p99Latency: '4ms',
    dependencies: ['auth-service', 'account-service'],
    scalingTrigger: 'CPU Utilization > 65% or Connection Count > 20,000',
    replicaCount: { min: 4, max: 24 }
  },
  {
    id: 'auth-service',
    name: 'Auth & IAM Service',
    category: 'api',
    responsibility: 'Executes zero-trust mTLS authorization, validates token credentials, hosts OAuth2.0 token issuance, and maintains physical domain isolation per tenant.',
    techStack: ['Opa (Open Policy Agent)', 'Go', 'Redis'],
    tpsLimit: 8000,
    p99Latency: '12ms',
    dependencies: [],
    scalingTrigger: 'Request Rate > 4,000 req/sec',
    replicaCount: { min: 3, max: 12 }
  },
  {
    id: 'ledger-engine',
    name: 'Double-Entry Ledger Engine',
    category: 'core',
    responsibility: 'Processes and guarantees mathematical correctness of accounting, absolute transaction correctness, zero-data-loss double-entry ledgers, and jurisdiction-mapped postings.',
    techStack: ['Java', 'Spring Boot', 'CockroachDB', 'Raft Protocol'],
    tpsLimit: 10000,
    p99Latency: '28ms',
    dependencies: ['auth-service', 'kafka-broker'],
    scalingTrigger: 'Storage Engine I/O Limit or Active Transactions > 5,000 concurrent',
    replicaCount: { min: 8, max: 32 }
  },
  {
    id: 'credit-engine',
    name: 'Dynamic credit scoring & lending decision service',
    category: 'core',
    responsibility: 'Aggregated client risk scoring, processing machine learning-based credit evaluations within a 4-minute absolute SLA, and verifying jurisdiction liquidity bounds.',
    techStack: ['Python', 'FastAPI', 'PyTorch', 'Redis'],
    tpsLimit: 2500,
    p99Latency: '420ms',
    dependencies: ['ledger-engine', 'risk-evaluator'],
    scalingTrigger: 'Score Queue Depth > 100 events',
    replicaCount: { min: 2, max: 10 }
  },
  {
    id: 'forecasting-service',
    name: 'Cash Flow Forecasting Engine',
    category: 'core',
    responsibility: 'Executes distributed real-time Cash Flow ML projections, ingesting bank feeds & ledger records to write predictions with a 94% SLA.',
    techStack: ['Python', 'XGBoost', 'Ray Cluster', 'DuckDB'],
    tpsLimit: 1500,
    p99Latency: '850ms',
    dependencies: ['ledger-engine', 'kafka-broker'],
    scalingTrigger: 'Forecasting Session Count > 300 active/min',
    replicaCount: { min: 2, max: 16 }
  },
  {
    id: 'embedded-partner',
    name: 'Embedded Finance Orchestrator',
    category: 'api',
    responsibility: 'Exposes secure APIs for external financial partners and white-label tenants to issue accounts, trigger credit lines, and register merchant processors.',
    techStack: ['Go', 'GraphQL Mesh', 'gRPC'],
    tpsLimit: 5000,
    p99Latency: '15ms',
    dependencies: ['envoy-gateway', 'ledger-engine', 'auth-service'],
    scalingTrigger: 'Partner SLA threshold alerts or Network bytes/sec > 500MB',
    replicaCount: { min: 3, max: 15 }
  },
  {
    id: 'kafka-broker',
    name: 'Kafka Message Bus',
    category: 'data',
    responsibility: 'Brokers system-wide event streams, strictly ordered transaction logs, real-time message buffering, and telemetry distribution.',
    techStack: ['Apache Kafka', 'Strimzi K8s Operator', 'Zookeeper-less (KRaft)'],
    tpsLimit: 25000,
    p99Latency: '3ms',
    dependencies: [],
    scalingTrigger: 'Broker Network Saturated or Disk Utilization > 70%',
    replicaCount: { min: 3, max: 9 }
  },
  {
    id: 'risk-evaluator',
    name: 'Real-time Fraud & Anomaly Evaluator',
    category: 'core',
    responsibility: 'Evaluates transaction payloads within a 50ms constraint using online streaming feature evaluation tables to intercept double-spends and credential compromise.',
    techStack: ['Scala', 'Apache Flink', 'Aerospike'],
    tpsLimit: 15000,
    p99Latency: '18ms',
    dependencies: ['kafka-broker'],
    scalingTrigger: 'Flink Event Queue Backpressure > 12ms',
    replicaCount: { min: 4, max: 16 }
  }
];

export const DATA_FLOWS: DataFlow[] = [
  {
    id: 'onboarding',
    title: 'SMB KYB/KYC & Verification Protocol',
    description: 'Walks through user registration, business entity (KYB) checks, regulatory compliance screens, and automated portal provisioning.',
    steps: [
      { step: 1, from: 'SMB Client App', to: 'Envoy Edge Gateway', action: 'POST /api/v1/onboard', protocol: 'HTTPS', payload: '{ "company_id": "us-tax-88219", "owner_ssn_hash": "a8fbc..." }' },
      { step: 2, from: 'Envoy Edge Gateway', to: 'Auth & IAM Service', action: 'Inject JWT context & validate request signature', protocol: 'gRPC', payload: 'Claims: { client_ip: "18.2.3.9", scopes: ["onboarding:write"] }' },
      { step: 3, from: 'Envoy Edge Gateway', to: 'Embedded Finance Orchestrator', action: 'Proxy onboarding intent', protocol: 'gRPC', payload: '{ tenant_id: "smb_us_91", company_no: "88219" }' },
      { step: 4, from: 'Embedded Finance Orchestrator', to: 'Fraud & Anomaly Evaluator', action: 'Check PEP, Sanction, and AML registers (automated async trigger)', protocol: 'gRPC', payload: '{ company_name: "FinTech Corp", jurisdiction: "US" }' },
      { step: 5, from: 'Fraud & Anomaly Evaluator', to: 'Kafka Message Bus', action: 'Publish KYC_VERIFICATION_PENDING event for trace log', protocol: 'Kafka', payload: 'Topic: "compliance.onboarding", Partition: "US_EAST"' },
      { step: 6, from: 'Embedded Finance Orchestrator', to: 'SMB Client App', action: 'Return 202 Accepted with poll token', protocol: 'HTTPS', payload: '{ "status": "processing", "estimation_seconds": 120 }' }
    ]
  },
  {
    id: 'transaction',
    title: 'Atomic Double-Entry Transaction Ledger Flow',
    description: 'Guarantees absolute zero-data-loss postings across global database shards with isolated multi-tenant records.',
    steps: [
      { step: 1, from: 'SMB Client App', to: 'Envoy Edge Gateway', action: 'POST /api/v1/ledger/post-transaction', protocol: 'HTTPS', payload: '{ "idempotency_key": "idemp-09311", "amount": 25000.00, "currency": "USD", "source_acc": "ACC-911", "dest_acc": "ACC-504" }' },
      { step: 2, from: 'Envoy Edge Gateway', to: 'Auth & IAM Service', action: 'Verify active JWT authentication and scope presence', protocol: 'gRPC', payload: '{ token: "h928c...", required_scope: "ledger:write" }' },
      { step: 3, from: 'Envoy Edge Gateway', to: 'Double-Entry Ledger Engine', action: 'Execute transactional balance pre-flight check', protocol: 'gRPC', payload: '{ accounts: ["ACC-911", "ACC-504"], amount: 25000 }' },
      { step: 4, from: 'Double-Entry Ledger Engine', to: 'Real-time Fraud & Anomaly Evaluator', action: 'Evaluate transaction velocity and velocity patterns', protocol: 'gRPC', payload: '{ src: "ACC-911", velocity_30d: 875000 }' },
      { step: 5, from: 'Double-Entry Ledger Engine', to: 'Kafka Message Bus', action: 'Commit ledger record & publish TRANSACTION_POSTED event', protocol: 'Kafka', payload: '{ tx_id: "tx-883921", status: "committed", posted_at: "2026-05-25T09:14:16Z" }' },
      { step: 6, from: 'Double-Entry Ledger Engine', to: 'Envoy Edge Gateway', action: 'Return 201 Created confirmation payload', protocol: 'gRPC', payload: '{ "tx_id": "tx-883921", "balance_source": 10500.00 }' }
    ]
  },
  {
    id: 'credit-scoring',
    title: '4-Minute ML-Driven Credit Decision Flow',
    description: 'Aggregates banking accounts, evaluates automated cash flow metrics, initiates deep neural networks, and outputs credit pricing options.',
    steps: [
      { step: 1, from: 'SMB Client App', to: 'Envoy Edge Gateway', action: 'POST /api/v1/lending/apply-credit', protocol: 'HTTPS', payload: '{ "credit_target": 150000.00, "term_months": 12 }' },
      { step: 2, from: 'Envoy Edge Gateway', to: 'Dynamic credit scoring & lending decision service', action: 'Proxy application state', protocol: 'gRPC', payload: '{ user_id: "usr-491", amount: 150000 }' },
      { step: 3, from: 'Dynamic credit scoring & lending decision service', to: 'Double-Entry Ledger Engine', action: 'Fetch 12 months historical consolidated transactions', protocol: 'gRPC', payload: '{ user_id: "usr-491", period: "12m" }' },
      { step: 4, from: 'Dynamic credit scoring & lending decision service', to: 'Real-time Fraud & Anomaly Evaluator', action: 'Assess cross-institution compliance and defaults tracker', protocol: 'gRPC', payload: '{ tax_id: "us-tax-88219" }' },
      { step: 5, from: 'Dynamic credit scoring & lending decision service', to: 'Kafka Message Bus', action: 'Kafka broadcast event: ML_MODEL_EVALUATED_STATE', protocol: 'Kafka', payload: 'Topic: "risk.scoring", ScoreVector: { debt_to_income: 0.18, volatility: "low", risk_class: "AA" }' },
      { step: 6, from: 'Dynamic credit scoring & lending decision service', to: 'Envoy Edge Gateway', action: 'Return credit approval card with loan terms', protocol: 'gRPC', payload: '{ "approved": true, "max_amount": 175000.00, "interest_apr": 0.054 }' }
    ]
  },
  {
    id: 'forecasting',
    title: 'Real-Time Cash Flow ML Prediction Loop',
    description: 'Continuous ingest pipeline capturing physical cash patterns, calculating rolling aggregate forecasts, and writing interactive multi-scenario plans.',
    steps: [
      { step: 1, from: 'SMB Client App', to: 'Envoy Edge Gateway', action: 'GET /api/v1/analytics/cash-flow-forecast', protocol: 'HTTPS', payload: '{ "scenarios": ["conservative", "optimistic"], "horizon": "90d" }' },
      { step: 2, from: 'Envoy Edge Gateway', to: 'Cash Flow Forecasting Engine', action: 'Trigger model recalculation session based on delta cache', protocol: 'gRPC', payload: '{ user_id: "usr-491", horizon: 90 }' },
      { step: 3, from: 'Cash Flow Forecasting Engine', to: 'Kafka Message Bus', action: 'Query streaming real-time transactional offset queues', protocol: 'Kafka', payload: 'Retrieve transactional streams since last DB batch sync' },
      { step: 4, from: 'Cash Flow Forecasting Engine', to: 'Double-Entry Ledger Engine', action: 'Fetch physical cash reserves state matrix', protocol: 'gRPC', payload: '{ user_id: "usr-491" }' },
      { step: 5, from: 'Cash Flow Forecasting Engine', to: 'Envoy Edge Gateway', action: 'Push resulting predictive cash vector', protocol: 'gRPC', payload: '{ "forecast_days": 90, "series": [...], "model_confidence": 0.945 }' }
    ]
  },
  {
    id: 'embedded-api',
    title: 'Embedded Finance Whitelabel Partner Protocol',
    description: 'Demonstrates physical multi-tenant data boundaries, token extraction, context isolation, and secure external developer access with sub-15ms response latency.',
    steps: [
      { step: 1, from: 'Partner Application', to: 'Envoy Edge Gateway', action: 'POST /api/v1/partners/accounts/create', protocol: 'HTTPS', payload: 'Headers: { "Authorization": "Bearer partner_sk_9a...", "Idempotency-Key": "partner-uuid-441" }' },
      { step: 2, from: 'Envoy Edge Gateway', to: 'Auth & IAM Service', action: 'Extract partner credentials & authenticate tenant scope sandbox', protocol: 'gRPC', payload: '{ apiKeyHash: "cb81x9281...", domain: "partner-embedded-domain" }' },
      { step: 3, from: 'Envoy Edge Gateway', to: 'Embedded Finance Orchestrator', action: 'Route account generation payload', protocol: 'gRPC', payload: '{ tenant_id: "partner-corp-01", currency: "USD", initial_cap: 50000 }' },
      { step: 4, from: 'Embedded Finance Orchestrator', to: 'Double-Entry Ledger Engine', action: 'Instantiate dedicated ledger partition', protocol: 'gRPC', payload: '{ tenant_id: "partner-corp-01", account_type: "merchant_main" }' },
      { step: 5, from: 'Embedded Finance Orchestrator', to: 'Envoy Edge Gateway', action: 'Return JSON API account structure', protocol: 'gRPC', payload: '{ "partner_account_id": "acc_part_881a2", "routing": "121000248", "account_number": "488319902" }' }
    ]
  }
];

export const DATABASE_TABLES: DatabaseTable[] = [
  {
    id: 'ledger-transactions',
    name: 'ledger_transactions (OLTP Partitioned)',
    engine: 'PostgreSQL',
    description: 'Central chronological double-entry record, distributed geographically. Uses sharding on jurisdiction code to satisfy local data residency rules.',
    partitionKey: 'jurisdiction_code (Range/List Partition: EU, US, APAC, GB)',
    shardingStrategy: 'Hash sharding on (tenant_id, account_id)',
    columns: [
      { name: 'transaction_id', type: 'UUID', constraints: 'PRIMARY KEY, DEFAULT gen_random_uuid()', description: 'Unique, highly uncorrelated global transaction reference.' },
      { name: 'tenant_id', type: 'VARCHAR(64)', constraints: 'NOT NULL', description: 'Logical tenant namespace key enforcing partition bounds.' },
      { name: 'source_account_id', type: 'VARCHAR(64)', constraints: 'NOT NULL', description: 'Double-entry cash originator identifier.' },
      { name: 'destination_account_id', type: 'VARCHAR(64)', constraints: 'NOT NULL', description: 'Double-entry cash recipient identifier.' },
      { name: 'amount', type: 'NUMERIC(24, 4)', constraints: 'NOT NULL, CHECK (amount > 0)', description: 'Transaction amount capturing sub-penny precision.' },
      { name: 'currency_code', type: 'CHAR(3)', constraints: 'NOT NULL', description: 'Standard ISO currency designation.' },
      { name: 'jurisdiction_code', type: 'VARCHAR(8)', constraints: 'NOT NULL', description: 'Used as physical range partition key (e.g. "US", "DE").' },
      { name: 'idempotency_key', type: 'VARCHAR(128)', constraints: 'UNIQUE, NOT NULL', description: 'Enforces strictly exact single execution constraints.' },
      { name: 'metadata', type: 'JSONB', constraints: 'DEFAULT \'{}\'::jsonb', description: 'JSON structure reserved for partner/whitelabel context indexes.' },
      { name: 'posted_at', type: 'TIMESTAMP WITH TIME ZONE', constraints: 'NOT NULL, DEFAULT clock_timestamp()', description: 'Physical database clock timing anchor.' }
    ],
    indexes: [
      'create unique idx_tx_idempotency on ledger_transactions(tenant_id, idempotency_key);',
      'create index idx_tx_source_account on ledger_transactions(source_account_id, posted_at desc) where source_account_id is not null;',
      'create index idx_tx_jurisdiction_date on ledger_transactions(jurisdiction_code, posted_at desc);'
    ]
  },
  {
    id: 'lending-book',
    name: 'lending_portfolio_states',
    engine: 'PostgreSQL',
    description: 'Tracks credit limits, active amortization matrices, scoring runs, interest rate allocations, and regulatory flags.',
    partitionKey: 'jurisdiction_code',
    shardingStrategy: 'Hash sharding on (customer_id)',
    columns: [
      { name: 'contract_id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Reference ID tied to physical credit funding terms.' },
      { name: 'customer_id', type: 'VARCHAR(64)', constraints: 'NOT NULL', description: 'Traces client ownership namespace.' },
      { name: 'approved_limit', type: 'NUMERIC(24,4)', constraints: 'NOT NULL', description: 'Max credit allowance available to borrow.' },
      { name: 'current_balance', type: 'NUMERIC(24,4)', constraints: 'NOT NULL, DEFAULT 0.00', description: 'Outstanding principal balance.' },
      { name: 'interest_apr', type: 'NUMERIC(6,4)', constraints: 'NOT NULL', description: 'Applied compounding annualized rate.' },
      { name: 'amortization_table', type: 'JSONB', constraints: 'NOT NULL', description: 'Structure mapping schedule, principal parts, interest, and payments due.' },
      { name: 'credit_rating_v5', type: 'SMALLINT', constraints: 'NOT NULL', description: 'Model computed integer grading boundary (e.g. 1-100).' },
      { name: 'jurisdiction_code', type: 'VARCHAR(8)', constraints: 'NOT NULL', description: 'Used as physical range partition key.' }
    ],
    indexes: [
      'create index idx_lending_customer on lending_portfolio_states(customer_id);',
      'create index idx_lending_risk_profile on lending_portfolio_states(credit_rating_v5, current_balance desc);'
    ]
  },
  {
    id: 'cache-ledger',
    name: 'warm_ledger_balances',
    engine: 'Redis',
    description: 'Warm cache holding current balances per active account ID, updating atomically with sub-1ms read times to power velocity checks.',
    partitionKey: 'Redis Cluster Hash Slot mapping based on {account_id}',
    shardingStrategy: 'Consistent Hashing with virtual cluster nodes',
    columns: [
      { name: 'key: balance:{account_id}', type: 'STRING (Hash Map)', description: 'Redis Hash Map holding warm balance details.' },
      { name: 'field: current_amount', type: 'NUMERIC', description: 'Fast balance cache.' },
      { name: 'field: pending_holds', type: 'NUMERIC', description: 'Active reserved or pre-authorized hold amounts.' },
      { name: 'field: updated_at', type: 'EPOCH_MS', description: 'Last cache synchronization timestamp.' },
      { name: 'field: fence_token', type: 'INT64', description: 'Monotonically increasing token to bypass stale writes.' }
    ],
    indexes: [
      'Redis cluster automated key distribution using CRC16 slot calculations.'
    ]
  },
  {
    id: 'search-analytics',
    name: 'transaction_search_index',
    engine: 'Elasticsearch',
    description: 'Inverted document store powering real-time dashboards, filtering, auditing, and anomaly analytics for end-users and embedded portals.',
    partitionKey: 'tenant_id',
    shardingStrategy: 'Route values specified matching "routing=tenant_id_value"',
    columns: [
      { name: '_id', type: 'Text (Keyword)', description: 'Matches ledger_transaction transaction_id.' },
      { name: 'tenant_id', type: 'Keyword', description: 'Direct search filter boundary routing value.' },
      { name: 'merchant_descriptor', type: 'Text (Analyzed / Standard)', description: 'Full business string parsed for matching search strings.' },
      { name: 'geo_location', type: 'Geo_point', description: 'Coordinate points supporting physical payment distance evaluations.' },
      { name: 'category_vector', type: 'Dense_vector (size: 128)', description: 'Embedding vector supporting automated semantic search classification.' }
    ],
    indexes: [
      'Elasticsearch standard mapping index with analysis analyzers and dynamic templates.'
    ]
  }
];

export const API_CONTRACTS: ApiContract[] = [
  {
    id: 'ledger-post',
    title: 'Post Transaction (REST Gateway API)',
    type: 'REST',
    method: 'POST',
    path: '/api/v1/ledger/transactions',
    headers: {
      'Content-Type': 'application/json',
      'X-Idempotency-Key': 'uuid-v4-client-generated-key',
      'Authorization': 'Bearer fc-sk_live_9281c...'
    },
    requestPayload: `{
  "source_account_id": "acc_fincore_11892",
  "destination_account_id": "acc_fincore_55291",
  "amount": 10500.25,
  "currency": "USD",
  "jurisdiction_code": "US",
  "metadata": {
    "merchant_category": "Logistics",
    "vendor_ref": "VND-441-A"
  }
}`,
    responsePayload: `{
  "transaction_id": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
  "posted_at": "2026-05-25T09:14:16Z",
  "status": "COMMITTED",
  "idempotency_matched": false,
  "ledger_balances": {
    "source_account_id": "acc_fincore_11892",
    "source_available": 142095.40,
    "destination_account_id": "acc_fincore_55291",
    "destination_available": 55291.00
  }
}`,
    rateLimit: 'Starter (100 req/min) | Growth (1000 req/min) | Enterprise (5000 req/min)'
  },
  {
    id: 'aml-check',
    title: 'Scoring Evaluation API (GraphQL Matrix)',
    type: 'GraphQL',
    path: '/api/v1/graphql',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer fc-sk_partner_8811x...'
    },
    requestPayload: `query GetCreditRating($customerId: ID!, $riskModel: RiskModelVersion!) {
  tenantSandbox(id: "tenant-9112") {
    customer(id: $customerId) {
      businessName
      kybStatus
      creditRating(model: $riskModel) {
        ratingScore
        riskTier
        decisionVerdict
        maxLendingExposure
        recommendingAPR
      }
    }
  }
}`,
    responsePayload: `{
  "data": {
    "tenantSandbox": {
      "customer": {
        "businessName": "Express Logistics LLC",
        "kybStatus": "PASSED_VERIFICATION",
        "creditRating": {
          "ratingScore": 88,
          "riskTier": "A_LOW_RISK",
          "decisionVerdict": "APPROVED_AUTOMATED",
          "maxLendingExposure": 250000.00,
          "recommendingAPR": 0.0525
        }
      }
    }
  }
}`,
    rateLimit: 'GraphQL Node Limit: 100 deep queries/min'
  },
  {
    id: 'ws-forecast',
    title: 'Cash Flow Live Predict Feed (WebSocket Engine)',
    type: 'WebSocket',
    path: 'wss://stream.fincore.io/v1/analytics/realtime-forecast',
    headers: {
      'Sec-WebSocket-Protocol': 'fincore-stream-v1',
      'Authorization': 'Bearer fc-ws_token_8829a...'
    },
    requestPayload: `{
  "action": "subscribe_forecast",
  "dataset": "active_ledger",
  "aggregation": "daily",
  "scenarios": ["base", "high_default_rate"]
}`,
    responsePayload: `{
  "event": "forecast_updated",
  "tenant_id": "tenant-9112",
  "sequence": 99281,
  "confidence_index": 0.9482,
  "projection_intervals": [
    { "date": "2026-06-01", "cash_inflow": 45000, "cash_outflow": 12000, "predicted_balance": 142095 },
    { "date": "2026-06-02", "cash_inflow": 8000, "cash_outflow": 15000, "predicted_balance": 135095 }
  ],
  "anomaly_alerts": [
    { "severity": "MEDIUM", "code": "DEP_DROP", "message": "Expected recurring invoice ID-911 delayed past standard grace period" }
  ]
}`,
    rateLimit: 'WebSocket Connection Limit: Max 1 persistent session per authenticated client token'
  }
];

export const DEPLOYMENT_CONFIGS: DeploymentConfig[] = [
  {
    fileName: 'fincore-deployment-hpa.yaml',
    language: 'yaml',
    content: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: double-entry-ledger
  namespace: fincore-core
  labels:
    app: ledger-engine
    tier: financial-ledger
spec:
  replicas: 8
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 0
  selector:
    matchLabels:
      app: ledger-engine
  template:
    metadata:
      labels:
        app: ledger-engine
    spec:
      containers:
      - name: ledger-container
        image: gcr.io/fincore-production/ledger-engine:v5.2.4
        ports:
        - containerPort: 9090
          name: grpc-api
        resources:
          limits:
            cpu: "4"
            memory: 8Gi
          requests:
            cpu: "2"
            memory: 4Gi
        readinessProbe:
          grpc:
            port: 9090
          initialDelaySeconds: 15
          periodSeconds: 10
        livenessProbe:
          grpc:
            port: 9090
          initialDelaySeconds: 20
          periodSeconds: 10
        securityContext:
          readOnlyRootFilesystem: true
          runAsNonRoot: true
          runAsUser: 10001
          allowPrivilegeEscalation: false
          capabilities:
            drop:
            - ALL
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: double-entry-ledger-hpa
  namespace: fincore-core
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: double-entry-ledger
  minReplicas: 8
  maxReplicas: 32
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 65
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
      - type: Percent
        value: 50
        periodSeconds: 15
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 10
        periodSeconds: 60`
  },
  {
    fileName: 'fincore-terraform-shards.tf',
    language: 'hcl',
    content: `# Terraform module defining Global HA multi-region SQL deployments with Sharding bounds
provider "google" {
  project = "fincore-production-network"
  region  = "us-east4"
}

module "sharded_postgresql" {
  source  = "terraform-google-modules/sql-db/google//modules/postgresql"
  version = "15.0.0"

  for_each = {
    us-part   = { region = "us-east4",  tier = "db-custom-32-131072" }
    eu-part   = { region = "europe-west3", tier = "db-custom-32-131072" }
    apac-part = { region = "asia-southeast1", tier = "db-custom-16-65536" }
    gb-part   = { region = "europe-west2", tier = "db-custom-16-65536" }
  }

  name             = "fincore-oltp-\${each.key}"
  database_version = "POSTGRES_15"
  project_id       = "fincore-production-network"
  region           = each.value.region
  tier             = each.value.tier

  ip_configuration = {
    ipv4_enabled        = false
    private_network     = "projects/fincore/global/networks/vpc-finance-prod"
    ssl_mode            = "TRUSTED_AND_ALLOWED_CERTIFICATES"
    require_ssl         = true
  }

  backup_configuration = {
    enabled                        = true
    start_time                     = "03:00"
    location                       = each.value.region
    point_in_time_recovery_enabled = true
    transaction_log_retention_days = 7
  }

  database_flags = [
    { name = "rds.force_ssl", value = "on" },
    { name = "shared_buffers", value = "32768" },
    { name = "max_connections", value = "1000" }
  ]
}`
  },
  {
    fileName: 'fincore-envoy-mtls.yaml',
    language: 'yaml',
    content: `# Security Gateway mTLS and rate limit configuration (Zero Trust Architecture)
static_resources:
  listeners:
  - name: ingress_edge_3000
    address:
      socket_address:
        address: 0.0.0.0
        port_value: 3000
    filter_chains:
    - filters:
      - name: envoy.filters.network.http_connection_manager
        typed_config:
          "@type": type.googleapis.com/envoy.extensions.filters.network.http_connection_manager.v3.HttpConnectionManager
          stat_prefix: ingress_http
          route_config:
            name: local_route
            virtual_hosts:
            - name: api_platform
              domains: ["api.fincore.io", "v-api.partner.fincore.io"]
              routes:
              - match:
                  prefix: "/api/v1/ledger"
                route:
                  cluster: ledger_cluster
                  timeout: 0.25s
                  rate_limits:
                  - actions: [{request_headers: {header_name: "X-Tenant-ID", descriptor_key: "tenant"}}]
          http_filters:
          - name: envoy.filters.http.jwt_authn
            typed_config:
              "@type": type.googleapis.com/envoy.extensions.filters.http.jwt_authn.v3.JwtAuthentication
              providers:
                fincore_provider:
                  issuer: https://auth.fincore.io
                  audiences: ["api.fincore.io"]
                  remote_jwks:
                    http_uri:
                      uri: https://auth.fincore.io/.well-known/jwks.json
                      cluster: jwks_cluster
                      timeout: 1s
                    cache_duration: 300s
          - name: envoy.filters.http.router
            typed_config:
              "@type": type.googleapis.com/envoy.extensions.filters.http.router.v3.Router
      transport_socket:
        name: envoy.transport_sockets.tls
        typed_config:
          "@type": type.googleapis.com/envoy.extensions.tls.v3.DownstreamTlsContext
          common_tls_context:
            tls_certificates:
            - certificate_chain: {filename: "/etc/envoy/certs/server.crt"}
              private_key: {filename: "/etc/envoy/certs/server.key"}
            validation_context:
              trusted_ca: {filename: "/etc/envoy/certs/ca.crt"}
              require_client_certificate: true`
  }
];

export const RISK_ITEMS: RiskItem[] = [
  {
    id: 'double-spend',
    title: 'Atomic Double-Spend on Distributed Ledger Shards',
    category: 'Data Consistency',
    severity: 'Critical',
    probability: 'Low',
    impactDescription: 'Sub-millisecond concurrent transfers in low-latency environments can trigger duplicate book settlements if optimistic locks are bypassed.',
    mitigationStrategy: 'Enforce mathematical double-entry state isolation. Mutually lock the record utilizing strict PostgreSQL SELECT FOR UPDATE or CockroachDB serializable transaction guarantees combined with explicit downstream Redis distributed fences (Redlock).'
  },
  {
    id: 'regulatory-residency',
    title: 'GDPR / Local Jurisdiction Data Residency Violations',
    category: 'Regulatory',
    severity: 'High',
    probability: 'Medium',
    impactDescription: 'Global expansion can accidentally replicate cross-border financial logs (such as German merchant names leaking into US replication layers), invoking massive compliance fines under local regulations.',
    mitigationStrategy: 'Implement automated, localized row-level database partitioning (geographical row-level sharding). The physical CockroachDB node selection blocks replication configurations from extending outside their localized geography.'
  },
  {
    id: 'ml-credit-drift',
    title: 'Adversarial Shift and Drift in ML Credit Decisions',
    category: 'System',
    severity: 'High',
    probability: 'Medium',
    impactDescription: 'Sudden unexpected cash flow anomalies / macro recessions cause false evaluations, raising defaults on $11B lending loops or blocking credit for deserving SMBs.',
    mitigationStrategy: 'Continuously host shadow scoring algorithms. Run daily statistical monitoring of model inputs (KS test) and enforce human review of decisions exceeding a $250,000 threshold or which fall in a boundary low-certainty band.'
  },
  {
    id: 'partner-tenant-leak',
    title: 'Multi-Tenant Key Accidental Access Leak',
    category: 'Operational',
    severity: 'Critical',
    probability: 'Low',
    impactDescription: 'Accidental leakage of root developer credentials allows unauthorized white-label database access, spilling personal information across competitors.',
    mitigationStrategy: 'Enforce hardware-enforced KMS envelope decryption. Every ledger table enforces database-level dynamic encryption where key scopes are wrapped inside the customer HSM token. No administrative database access reads pure values directly.'
  }
];
