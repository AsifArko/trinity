import Link from "next/link";
import type { Agent } from "@trinity/shared";
import { formatPercent, formatUsd } from "@/lib/utils";
import { cn } from "@/lib/utils";

const statusLabel: Record<Agent["status"], string> = {
  draft: "Draft",
  building: "Building",
  testing: "Testing",
  deployed: "Deployed",
  listed: "Listed",
  paused: "Paused",
  retired: "Retired",
};

interface LedgerTableProps {
  agents: Agent[];
}

export function LedgerTable({ agents }: LedgerTableProps) {
  const totals = agents.reduce(
    (acc, a) => ({
      revenue: acc.revenue + a.revenueUsd,
      cost: acc.cost + a.costUsd,
    }),
    { revenue: 0, cost: 0 },
  );
  const netTotal = totals.revenue - totals.cost;
  const marginTotal =
    totals.revenue > 0 ? (netTotal / totals.revenue) * 100 : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
      <div className="border-b border-border px-6 py-5">
        <h2 className="text-sm font-semibold text-ink">Per-agent unit economics</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Subscription revenue minus inference and infrastructure cost per agent
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-canvas-subtle/60">
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Agent
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Status
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Revenue
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Cost
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Net
              </th>
              <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Margin
              </th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => {
              const net = agent.revenueUsd - agent.costUsd;
              const margin =
                agent.revenueUsd > 0
                  ? (net / agent.revenueUsd) * 100
                  : agent.marginPercent;

              return (
                <tr
                  key={agent.id}
                  className="border-b border-border/80 transition-colors hover:bg-canvas-subtle/30"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/fleet/${agent.id}`}
                      className="font-medium text-ink hover:text-accent-dark"
                    >
                      {agent.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-faint">/{agent.slug}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
                        agent.status === "listed"
                          ? "bg-success-soft text-success"
                          : "bg-canvas-subtle text-ink-muted",
                      )}
                    >
                      {statusLabel[agent.status]}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums font-medium text-ink">
                    {formatUsd(agent.revenueUsd)}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums text-ink-secondary">
                    {formatUsd(agent.costUsd)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-4 text-right tabular-nums font-semibold",
                      net >= 0 ? "text-success" : "text-danger",
                    )}
                  >
                    {formatUsd(net)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 max-w-[100px] overflow-hidden rounded-full bg-canvas-subtle">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            margin >= 60
                              ? "bg-success"
                              : margin >= 30
                                ? "bg-accent"
                                : "bg-warning",
                          )}
                          style={{
                            width: `${Math.min(100, Math.max(0, margin))}%`,
                          }}
                        />
                      </div>
                      <span className="w-12 tabular-nums text-xs font-medium text-ink-secondary">
                        {formatPercent(margin)}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-canvas-subtle/50 font-medium">
              <td className="px-6 py-4 text-ink" colSpan={2}>
                Fleet total
              </td>
              <td className="px-4 py-4 text-right tabular-nums text-ink">
                {formatUsd(totals.revenue)}
              </td>
              <td className="px-4 py-4 text-right tabular-nums text-ink-secondary">
                {formatUsd(totals.cost)}
              </td>
              <td className="px-4 py-4 text-right tabular-nums text-success">
                {formatUsd(netTotal)}
              </td>
              <td className="px-6 py-4 tabular-nums text-xs text-ink-muted">
                {formatPercent(marginTotal)} blended
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
