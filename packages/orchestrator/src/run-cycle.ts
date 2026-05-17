import { planCycle } from "@trinity/ai";
import { assertOperational } from "@trinity/guard";
import type {
  AutonomyPhase,
  OrchestratorRunResult,
  OrchestratorStatus,
  TrinityState,
} from "@trinity/shared";
import { getNextPhase } from "./phases";

export { isKillSwitchActive } from "@trinity/guard";

export async function runAutonomyCycle(
  state: TrinityState,
): Promise<{
  status: OrchestratorStatus;
  result: OrchestratorRunResult;
}> {
  assertOperational(state);

  const phase = state.orchestrator.phase;
  const fleetSummary =
    state.agents.length === 0
      ? "No agents in fleet yet."
      : state.agents
          .map(
            (a) =>
              `${a.name} (${a.status}, $${a.revenueUsd} revenue, health ${a.healthScore})`,
          )
          .join("; ");

  const plan = await planCycle({
    phase,
    fleetSummary,
    budgetRemainingUsd: state.ledger.budgetRemainingUsd,
  });

  const nextPhase = getNextPhase(phase);
  const now = new Date();

  const result: OrchestratorRunResult = {
    runId: `run_${now.getTime()}`,
    phase,
    mode: plan.mode,
    summary: plan.summary,
    opportunities: plan.opportunities,
    recommendedAction: plan.recommendedAction,
    completedAt: now.toISOString(),
  };

  const status: OrchestratorStatus = {
    ...state.orchestrator,
    phase: nextPhase,
    isRunning: true,
    lastRunAt: now.toISOString(),
    nextRunAt: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
    runsToday: state.orchestrator.runsToday + 1,
  };

  return { status, result };
}

export function advancePhase(current: AutonomyPhase): AutonomyPhase {
  return getNextPhase(current);
}
