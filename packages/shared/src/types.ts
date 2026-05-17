export type AutonomyPhase =
  | "observe"
  | "prioritize"
  | "design"
  | "build"
  | "evaluate"
  | "deploy"
  | "list"
  | "sell"
  | "operate"
  | "learn";

export type AgentStatus =
  | "draft"
  | "building"
  | "testing"
  | "deployed"
  | "listed"
  | "paused"
  | "retired";

export type AgentTemplateType =
  | "chat"
  | "workflow"
  | "tool"
  | "api"
  | "scheduled"
  | "crew";

export interface Agent {
  id: string;
  name: string;
  slug: string;
  description: string;
  templateType: AgentTemplateType;
  status: AgentStatus;
  version: string;
  revenueUsd: number;
  costUsd: number;
  marginPercent: number;
  activeUsers: number;
  healthScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrchestratorStatus {
  phase: AutonomyPhase;
  isRunning: boolean;
  lastRunAt: string;
  nextRunAt: string;
  runsToday: number;
  revenuePerHourUsd: number;
  activeBuilds: number;
}

export interface FactoryPipelineItem {
  id: string;
  name: string;
  stage: "spec" | "generate" | "test" | "redteam" | "package" | "publish";
  progress: number;
  startedAt: string;
}

export interface LedgerSummary {
  revenueMtdUsd: number;
  costMtdUsd: number;
  marginMtdUsd: number;
  marginPercent: number;
  budgetRemainingUsd: number;
  budgetCapUsd: number;
}

export interface PolicyViolation {
  id: string;
  severity: "low" | "medium" | "high" | "critical";
  category: string;
  message: string;
  agentId?: string;
  createdAt: string;
  resolved: boolean;
}

export interface ExceptionItem {
  id: string;
  type: "policy" | "payment" | "legal" | "technical";
  title: string;
  description: string;
  createdAt: string;
  confidence: number;
}

export interface PolicyEvaluationInput {
  name: string;
  description: string;
  category?: string;
  capabilities?: string[];
}

export interface PolicyEvaluationResult {
  allowed: boolean;
  violations: string[];
  warnings: string[];
  confidence: number;
}

export interface AgentSpec {
  id: string;
  name: string;
  slug: string;
  description: string;
  templateType: AgentTemplateType;
  systemPrompt: string;
  suggestedPriceUsd: number;
  targetIcp: string;
  createdAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  problem: string;
  icp: string;
  willingnessToPayUsd: number;
  complexityScore: number;
  riskScore: number;
  score: number;
}

export interface OrchestratorRunResult {
  runId: string;
  phase: AutonomyPhase;
  mode: "claude" | "demo";
  summary: string;
  opportunities: Opportunity[];
  recommendedAction: string;
  completedAt: string;
}

export interface MarketplaceListing {
  id: string;
  agentId: string;
  name: string;
  slug: string;
  description: string;
  priceUsd: number;
  billing: "monthly" | "one_time" | "usage";
  published: boolean;
  featured: boolean;
  stripePriceId?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Subscription {
  id: string;
  listingId: string;
  agentId: string;
  customerEmail: string;
  stripeSessionId?: string;
  stripeSubscriptionId?: string;
  status: "active" | "canceled" | "demo";
  createdAt: string;
}

export interface TrinitySettings {
  killSwitch: boolean;
  autonomyEnabled: boolean;
}

export interface TrinityState {
  orchestrator: OrchestratorStatus;
  agents: Agent[];
  agentSpecs: AgentSpec[];
  pipeline: FactoryPipelineItem[];
  ledger: LedgerSummary;
  violations: PolicyViolation[];
  exceptions: ExceptionItem[];
  listings: MarketplaceListing[];
  subscriptions: Subscription[];
  settings: TrinitySettings;
  lastRun?: OrchestratorRunResult;
}
