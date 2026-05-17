import type {
  Agent,
  ExceptionItem,
  FactoryPipelineItem,
  LedgerSummary,
  PolicyViolation,
} from "@trinity/shared";
import { createOrchestratorStatus } from "@trinity/orchestrator";

export const orchestratorStatus = createOrchestratorStatus();

export const agents: Agent[] = [
  {
    id: "agt_01",
    name: "Shopify Returns Assistant",
    slug: "shopify-returns",
    description: "Automates RMA workflows and customer refund communications.",
    templateType: "chat",
    status: "listed",
    version: "1.4.2",
    revenueUsd: 4280,
    costUsd: 890,
    marginPercent: 79.2,
    activeUsers: 34,
    healthScore: 98,
    createdAt: "2026-04-02T10:00:00Z",
    updatedAt: "2026-05-17T06:12:00Z",
  },
  {
    id: "agt_02",
    name: "Listing Copy Studio",
    slug: "listing-copy",
    description: "Real estate listings with compliance checklist generation.",
    templateType: "workflow",
    status: "deployed",
    version: "0.9.1",
    revenueUsd: 1120,
    costUsd: 410,
    marginPercent: 63.4,
    activeUsers: 12,
    healthScore: 91,
    createdAt: "2026-04-18T14:00:00Z",
    updatedAt: "2026-05-16T22:40:00Z",
  },
  {
    id: "agt_03",
    name: "Community Pulse",
    slug: "community-pulse",
    description: "Schedules announcements and summarizes engagement for org admins.",
    templateType: "scheduled",
    status: "building",
    version: "0.3.0",
    revenueUsd: 0,
    costUsd: 124,
    marginPercent: 0,
    activeUsers: 0,
    healthScore: 72,
    createdAt: "2026-05-14T08:00:00Z",
    updatedAt: "2026-05-17T05:55:00Z",
  },
];

export const pipeline: FactoryPipelineItem[] = [
  {
    id: "pipe_01",
    name: "Invoice Reconciliation Bot",
    stage: "test",
    progress: 68,
    startedAt: "2026-05-17T04:00:00Z",
  },
  {
    id: "pipe_agt_03",
    name: "Community Pulse",
    stage: "generate",
    progress: 42,
    startedAt: "2026-05-17T05:30:00Z",
  },
];

export const ledger: LedgerSummary = {
  revenueMtdUsd: 12480,
  costMtdUsd: 3180,
  marginMtdUsd: 9300,
  marginPercent: 74.5,
  budgetRemainingUsd: 4820,
  budgetCapUsd: 8000,
};

export const violations: PolicyViolation[] = [
  {
    id: "pol_01",
    severity: "medium",
    category: "regulated-domain",
    message: "Medical disclaimer required for health-related agent spec.",
    agentId: "agt_04",
    createdAt: "2026-05-16T11:00:00Z",
    resolved: false,
  },
];

export const exceptions: ExceptionItem[] = [
  {
    id: "exc_01",
    type: "policy",
    title: "Ambiguous financial advice scope",
    description:
      "Spec for 'Portfolio Whisper' scored 0.62 confidence. Recommend deny or require disclaimer mode.",
    createdAt: "2026-05-17T03:20:00Z",
    confidence: 0.62,
  },
];
