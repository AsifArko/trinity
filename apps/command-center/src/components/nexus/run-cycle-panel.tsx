"use client";

import { useState } from "react";
import { Play, RefreshCw } from "lucide-react";
import type { OrchestratorRunResult } from "@trinity/shared";
import { cn } from "@/lib/utils";

export function RunCyclePanel() {
  const [loading, setLoading] = useState(false);
  const [lastRun, setLastRun] = useState<OrchestratorRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runCycle() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orchestrator/run", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Run failed");
      setLastRun(data.lastRun);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Run failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="surface-card p-6 lg:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="label-caps">Planner</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            Run one autonomy cycle — Claude when configured, otherwise demo.
          </p>
        </div>
        <button
          type="button"
          onClick={runCycle}
          disabled={loading}
          className="btn-primary shrink-0"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {loading ? "Running…" : "Run cycle"}
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {lastRun ? (
        <div className="mt-6 space-y-4 border-t border-border pt-6">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                lastRun.mode === "claude"
                  ? "bg-success-soft text-success"
                  : "bg-warning-soft text-warning",
              )}
            >
              {lastRun.mode}
            </span>
            <span className="text-xs text-ink-muted">Phase: {lastRun.phase}</span>
          </div>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {lastRun.summary}
          </p>
          <p className="text-sm font-medium text-accent-dark">
            {lastRun.recommendedAction}
          </p>
          <ul className="space-y-2">
            {lastRun.opportunities.map((o) => (
              <li
                key={o.id}
                className="surface-inset rounded-xl px-4 py-3.5"
              >
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-ink">{o.title}</span>
                  <span className="tabular-nums text-xs font-medium text-accent">
                    {o.score}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {o.problem}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
