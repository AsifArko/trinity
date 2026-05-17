import type { AutonomyPhase } from "@trinity/shared";

export const PHASES: AutonomyPhase[] = [
  "observe",
  "prioritize",
  "design",
  "build",
  "evaluate",
  "deploy",
  "list",
  "sell",
  "operate",
  "learn",
];

export function getNextPhase(current: AutonomyPhase): AutonomyPhase {
  const index = PHASES.indexOf(current);
  return PHASES[(index + 1) % PHASES.length];
}
