"use client";

import Link from "next/link";
import type { Agent } from "@trinity/shared";
import { cn, formatPercent, formatUsd } from "@/lib/utils";

const statusStyles: Record<
  Agent["status"],
  { bg: string; text: string; dot: string }
> = {
  draft: { bg: "bg-canvas-subtle", text: "text-ink-muted", dot: "bg-ink-faint" },
  building: { bg: "bg-warning-soft", text: "text-warning", dot: "bg-warning" },
  testing: { bg: "bg-warning-soft", text: "text-warning", dot: "bg-warning" },
  deployed: { bg: "bg-accent-soft", text: "text-accent-dark", dot: "bg-accent" },
  listed: { bg: "bg-success-soft", text: "text-success", dot: "bg-success" },
  paused: { bg: "bg-danger-soft", text: "text-danger", dot: "bg-danger" },
  retired: { bg: "bg-canvas-subtle", text: "text-ink-faint", dot: "bg-ink-faint" },
};

interface AgentTableProps {
  agents: Agent[];
}

export function AgentTable({ agents }: AgentTableProps) {
  return (
    <div className="surface-card overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-canvas-subtle/50">
            <th className="label-caps px-6 py-4 text-left">Agent</th>
            <th className="label-caps px-6 py-4 text-left">Status</th>
            <th className="label-caps px-6 py-4 text-left">Revenue</th>
            <th className="label-caps px-6 py-4 text-left">Margin</th>
            <th className="label-caps px-6 py-4 text-left">Health</th>
            <th className="px-6 py-4" />
          </tr>
        </thead>
        <tbody>
          {agents.map((agent) => {
            const st = statusStyles[agent.status];
            return (
              <tr
                key={agent.id}
                className="border-b border-border/80 transition-colors last:border-0 hover:bg-canvas-subtle/40"
              >
                <td className="px-6 py-4">
                  <Link
                    href={`/fleet/${agent.id}`}
                    className="font-medium text-ink transition-colors hover:text-accent-dark"
                  >
                    {agent.name}
                  </Link>
                  <p className="mt-0.5 tabular-nums text-xs text-ink-faint">
                    {agent.slug}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize",
                      st.bg,
                      st.text,
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                    {agent.status}
                  </span>
                </td>
                <td className="px-6 py-4 tabular-nums font-medium text-ink">
                  {formatUsd(agent.revenueUsd)}
                </td>
                <td className="px-6 py-4 tabular-nums font-medium text-accent-dark">
                  {agent.marginPercent > 0
                    ? formatPercent(agent.marginPercent)
                    : "—"}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas-subtle">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-success/80 to-accent"
                        style={{ width: `${agent.healthScore}%` }}
                      />
                    </div>
                    <span className="w-8 tabular-nums text-xs font-medium text-ink-muted">
                      {agent.healthScore}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link
                    href={`/fleet/${agent.id}`}
                    className="text-xs font-semibold text-accent hover:text-accent-dark"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
