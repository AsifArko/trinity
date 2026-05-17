import { AutonomyLoop } from "@/components/nexus/autonomy-loop";
import { RunCyclePanel } from "@/components/nexus/run-cycle-panel";
import { AgentTable } from "@/components/fleet/agent-table";
import { Header } from "@/components/shell/header";
import { StatCard } from "@/components/ui/stat-card";
import { getTrinityState } from "@/lib/store";
import { AutonomyTicker } from "@/components/nexus/autonomy-ticker";
import { formatUsd } from "@/lib/utils";

export default async function NexusPage() {
  const { orchestrator, agents, ledger, pipeline } = await getTrinityState();
  const budgetPct = Math.min(
    100,
    (ledger.budgetRemainingUsd / ledger.budgetCapUsd) * 100,
  );

  return (
    <div className="flex min-h-screen flex-col">
      <AutonomyTicker />
      <Header
        title="Nexus"
        subtitle="Autonomous operations at a glance"
      />

      <div className="flex-1 space-y-8 p-8">
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Revenue / hour"
            value={formatUsd(orchestrator.revenuePerHourUsd)}
            hint="Live estimate across fleet"
            icon="trending"
            accent="accent"
            delay={0}
          />
          <StatCard
            label="MTD margin"
            value={formatUsd(ledger.marginMtdUsd)}
            hint={`${ledger.marginPercent.toFixed(1)}% gross margin`}
            icon="dollar"
            accent="success"
            delay={0.05}
          />
          <StatCard
            label="Active agents"
            value={String(agents.filter((a) => a.status === "listed").length)}
            hint={`${agents.length} total in fleet`}
            icon="layers"
            delay={0.1}
          />
          <StatCard
            label="Factory builds"
            value={String(orchestrator.activeBuilds)}
            hint={`${pipeline.length} in pipeline`}
            icon="zap"
            accent="accent"
            delay={0.15}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <AutonomyLoop status={orchestrator} />
          <RunCyclePanel />
        </section>

        <section className="surface-card p-6 lg:p-8">
          <p className="label-caps">Budget</p>
          <p className="mt-3 tabular-nums text-4xl font-medium tracking-tight text-ink">
            {formatUsd(ledger.budgetRemainingUsd)}
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            remaining of {formatUsd(ledger.budgetCapUsd)} monthly cap
          </p>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-canvas-subtle">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-muted via-accent to-success/70 transition-all duration-500"
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-medium text-ink">
            Fleet overview
          </h2>
          <AgentTable agents={agents} />
        </section>
      </div>
    </div>
  );
}
