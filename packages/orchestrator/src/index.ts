import type { AutonomyPhase, OrchestratorStatus } from "@trinity/shared";
import { getNextPhase } from "./phases";

export { getNextPhase, PHASES } from "./phases";
export { runAutonomyCycle, isKillSwitchActive, advancePhase } from "./run-cycle";

export function createOrchestratorStatus(
  overrides: Partial<OrchestratorStatus> = {},
): OrchestratorStatus {
  const now = new Date();
  return {
    phase: "operate",
    isRunning: true,
    lastRunAt: new Date(now.getTime() - 12 * 60 * 1000).toISOString(),
    nextRunAt: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
    runsToday: 0,
    revenuePerHourUsd: 0,
    activeBuilds: 0,
    ...overrides,
  };
}

export const AUTONOMY_PHASE_LABELS: Record<AutonomyPhase, string> = {
  observe: "Observe",
  prioritize: "Prioritize",
  design: "Design",
  build: "Build",
  evaluate: "Evaluate",
  deploy: "Deploy",
  list: "List",
  sell: "Sell",
  operate: "Operate",
  learn: "Learn",
};
