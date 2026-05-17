import type { Agent, LedgerSummary, OrchestratorStatus, TrinityState } from "./types";

export function computeLedgerFromAgents(
  agents: Agent[],
  budgetCapUsd: number,
  inferenceSpendUsd = 0,
): LedgerSummary {
  const revenueMtdUsd = agents.reduce((s, a) => s + a.revenueUsd, 0);
  const costMtdUsd =
    agents.reduce((s, a) => s + a.costUsd, 0) + inferenceSpendUsd;
  const marginMtdUsd = revenueMtdUsd - costMtdUsd;
  const marginPercent =
    revenueMtdUsd > 0 ? (marginMtdUsd / revenueMtdUsd) * 100 : 0;
  const spent = costMtdUsd;
  const budgetRemainingUsd = Math.max(0, budgetCapUsd - spent);

  return {
    revenueMtdUsd,
    costMtdUsd,
    marginMtdUsd,
    marginPercent,
    budgetRemainingUsd,
    budgetCapUsd,
  };
}

export function computeOrchestratorMetrics(
  state: TrinityState,
): OrchestratorStatus {
  const listed = state.agents.filter((a) => a.status === "listed").length;
  const totalRevenue = state.agents.reduce((s, a) => s + a.revenueUsd, 0);
  const revenuePerHourUsd =
    totalRevenue > 0 ? Math.round((totalRevenue / 720) * 100) / 100 : 0;

  return {
    ...state.orchestrator,
    activeBuilds: state.pipeline.length,
    revenuePerHourUsd,
    isRunning: state.orchestrator.isRunning && listed >= 0,
  };
}

export function hydrateStateMetrics(state: TrinityState): TrinityState {
  const budgetCap = state.ledger.budgetCapUsd || 8000;
  const ledger = computeLedgerFromAgents(state.agents, budgetCap);
  const orchestrator = computeOrchestratorMetrics({
    ...state,
    ledger,
  });

  return { ...state, ledger, orchestrator };
}
