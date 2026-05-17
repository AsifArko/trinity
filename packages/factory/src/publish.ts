import type { Agent, AgentSpec, TrinityState } from "@trinity/shared";

export interface PublishAgentResult {
  ok: boolean;
  agent?: Agent;
  error?: string;
}

export function publishAgent(
  state: TrinityState,
  agentId: string,
): { result: PublishAgentResult; nextState: TrinityState } {
  const agent = state.agents.find((a) => a.id === agentId);
  if (!agent) {
    return {
      result: { ok: false, error: "Agent not found" },
      nextState: state,
    };
  }

  const spec = state.agentSpecs.find(
    (s) => s.id === `spec_${agentId}` || s.slug === agent.slug,
  );
  if (!spec) {
    return {
      result: { ok: false, error: "Agent spec not found. Recreate via Forge." },
      nextState: state,
    };
  }

  const listingIndex = state.listings.findIndex((l) => l.agentId === agentId);
  if (listingIndex < 0) {
    return {
      result: { ok: false, error: "Marketplace listing not found" },
      nextState: state,
    };
  }

  const now = new Date().toISOString();
  const updatedAgent: Agent = {
    ...agent,
    status: "listed",
    healthScore: Math.max(agent.healthScore, 95),
    updatedAt: now,
  };

  const listings = [...state.listings];
  listings[listingIndex] = {
    ...listings[listingIndex],
    published: true,
  };

  const pipeline = state.pipeline.filter((p) => p.id !== `pipe_${agentId}`);

  const agents = state.agents.map((a) =>
    a.id === agentId ? updatedAgent : a,
  );

  const nextState: TrinityState = {
    ...state,
    agents,
    listings,
    pipeline,
    orchestrator: {
      ...state.orchestrator,
      activeBuilds: Math.max(0, state.orchestrator.activeBuilds - 1),
    },
  };

  return {
    result: { ok: true, agent: updatedAgent },
    nextState,
  };
}

export function findAgentSpec(
  state: TrinityState,
  agentId: string,
): AgentSpec | undefined {
  return state.agentSpecs.find(
    (s) => s.id === `spec_${agentId}` || s.id.endsWith(agentId),
  );
}
