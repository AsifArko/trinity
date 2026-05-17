import { formatUsd } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface BudgetMeterProps {
  remainingUsd: number;
  capUsd: number;
}

export function BudgetMeter({ remainingUsd, capUsd }: BudgetMeterProps) {
  const used = Math.max(0, capUsd - remainingUsd);
  const usedPct = capUsd > 0 ? Math.min(100, (used / capUsd) * 100) : 0;
  const low = usedPct > 75;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-ink">Autonomy budget</p>
          <p className="mt-1 text-xs text-ink-muted">
            Caps AI spend for planner, factory, and chat inference this month
          </p>
        </div>
        <p className="tabular-nums text-right text-sm font-semibold text-ink">
          {formatUsd(remainingUsd)}
          <span className="block text-xs font-normal text-ink-muted">
            of {formatUsd(capUsd)} left
          </span>
        </p>
      </div>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-canvas-subtle">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            low
              ? "bg-gradient-to-r from-warning to-danger"
              : "bg-gradient-to-r from-success to-accent",
          )}
          style={{ width: `${usedPct}%` }}
        />
      </div>
      <p className="mt-3 text-xs text-ink-muted">
        {usedPct.toFixed(0)}% used · Kill switch stops all AI if you hit the cap
      </p>
    </div>
  );
}
