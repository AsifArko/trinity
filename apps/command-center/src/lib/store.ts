import type { TrinityState } from "@trinity/shared";
import { hydrateStateMetrics } from "@trinity/shared";
import { isMongoConfigured, loadTrinityState, saveTrinityState } from "@trinity/db";
import { createOrchestratorStatus } from "@trinity/orchestrator";
import {
  agents as seedAgents,
  exceptions as seedExceptions,
  ledger as seedLedger,
  pipeline as seedPipeline,
  violations as seedViolations,
} from "./mock-data";
import { seedAgentSpecs } from "./seed-specs";

const seedListings = [
  {
    id: "lst_01",
    agentId: "agt_01",
    name: "Shopify Returns Assistant",
    slug: "shopify-returns",
    description:
      "Automates RMA workflows and customer refund communications.",
    priceUsd: 49,
    billing: "monthly" as const,
    published: true,
    featured: true,
  },
  {
    id: "lst_02",
    agentId: "agt_02",
    name: "Listing Copy Studio",
    slug: "listing-copy",
    description: "Real estate listings with compliance checklist generation.",
    priceUsd: 29,
    billing: "monthly" as const,
    published: true,
    featured: false,
  },
];

function createDefaultState(): TrinityState {
  return {
    orchestrator: createOrchestratorStatus(),
    agents: [...seedAgents],
    pipeline: [...seedPipeline],
    ledger: { ...seedLedger },
    violations: [...seedViolations],
    exceptions: [...seedExceptions],
    listings: seedListings,
    agentSpecs: [...seedAgentSpecs],
    subscriptions: [],
    settings: {
      killSwitch: false,
      autonomyEnabled: true,
    },
  };
}

let memoryState: TrinityState = createDefaultState();

export function getStorageMode(): "mongodb" | "memory" {
  return isMongoConfigured() ? "mongodb" : "memory";
}

export async function getTrinityState(): Promise<TrinityState> {
  const raw = isMongoConfigured()
    ? await loadTrinityState(createDefaultState())
    : structuredClone(memoryState);
  return hydrateStateMetrics(raw);
}

export async function setTrinityState(next: TrinityState): Promise<TrinityState> {
  const cloned = structuredClone(next);
  if (isMongoConfigured()) {
    await saveTrinityState(cloned);
    return cloned;
  }
  memoryState = cloned;
  return structuredClone(memoryState);
}

export async function patchTrinityState(
  patch: Partial<TrinityState>,
): Promise<TrinityState> {
  const current = await getTrinityState();
  return setTrinityState({ ...current, ...patch });
}
