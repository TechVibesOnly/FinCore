export type ActiveTab = 
  | 'overview'
  | 'partner'
  | 'vis3d'
  | 'banking'
  | 'credit'
  | 'cashsight'
  | 'embedded'
  | 'services'
  | 'flows'
  | 'database'
  | 'api'
  | 'infrastructure'
  | 'simulator'
  | 'security'
  | 'compliance'
  | 'risks';

export interface Microservice {
  id: string;
  name: string;
  category: 'core' | 'data' | 'api' | 'gateway';
  responsibility: string;
  techStack: string[];
  tpsLimit: number;
  p99Latency: string;
  dependencies: string[];
  scalingTrigger: string;
  replicaCount: { min: number; max: number };
}

export interface RouteStep {
  step: number;
  from: string;
  to: string;
  action: string;
  protocol: 'gRPC' | 'REST' | 'Kafka' | 'HTTPS' | 'TCP';
  payload: string;
}

export interface DataFlow {
  id: string;
  title: string;
  description: string;
  steps: RouteStep[];
}

export interface TableColumn {
  name: string;
  type: string;
  constraints?: string;
  description: string;
}

export interface DatabaseTable {
  id: string;
  name: string;
  engine: 'PostgreSQL' | 'Redis' | 'Elasticsearch' | 'ClickHouse';
  description: string;
  partitionKey: string;
  shardingStrategy: string;
  columns: TableColumn[];
  indexes: string[];
}

export interface ApiContract {
  id: string;
  title: string;
  type: 'REST' | 'GraphQL' | 'WebSocket';
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  headers: Record<string, string>;
  requestPayload?: string;
  responsePayload: string;
  rateLimit: string;
}

export interface DeploymentConfig {
  fileName: string;
  language: string;
  content: string;
}

export interface RiskItem {
  id: string;
  title: string;
  category: 'System' | 'Data Consistency' | 'Regulatory' | 'Operational';
  severity: 'Critical' | 'High' | 'Medium';
  probability: 'High' | 'Medium' | 'Low';
  impactDescription: string;
  mitigationStrategy: string;
}
