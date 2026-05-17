import type { TrinityState } from "@trinity/shared";

export function isKillSwitchActive(
  state?: Pick<TrinityState, "settings">,
): boolean {
  if (state?.settings?.killSwitch) return true;
  return process.env.TRINITY_KILL_SWITCH === "true";
}

export function assertOperational(state?: Pick<TrinityState, "settings">): void {
  if (isKillSwitchActive(state)) {
    throw new Error("Kill switch is active. All Trinity operations are halted.");
  }
}

export function isBudgetExhausted(state: TrinityState): boolean {
  return state.ledger.budgetRemainingUsd <= 0;
}

export function assertBudget(state: TrinityState): void {
  if (isBudgetExhausted(state)) {
    throw new Error("Monthly budget cap reached. Autonomy paused until next cycle.");
  }
}

export function canRunAutonomy(state: TrinityState): boolean {
  return (
    state.settings.autonomyEnabled &&
    !isKillSwitchActive(state) &&
    !isBudgetExhausted(state)
  );
}
