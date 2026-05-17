import { Header } from "@/components/shell/header";
import { BudgetMeter } from "@/components/ledger/budget-meter";
import { LedgerTable } from "@/components/ledger/ledger-table";
import { WorkflowGuide } from "@/components/ui/workflow-guide";
import { StatCard } from "@/components/ui/stat-card";
import { getTrinityState } from "@/lib/store";
import { formatPercent, formatUsd } from "@/lib/utils";

export default async function LedgerPage() {
  const { agents, ledger } = await getTrinityState();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Ledger"
        subtitle="Revenue, AI costs, and margin — updated from fleet & subscriptions"
      />
      <div className="flex-1 space-y-8 p-8">
        <WorkflowGuide
          title="What Ledger tracks"
          subtitle="Every subscription payment adds revenue. Every Claude call adds cost. Margin is what you keep. Use this to see which agents are worth scaling."
          steps={[
            {
              title: "Revenue",
              description: "Stripe subscriptions and demo completions this month.",
            },
            {
              title: "Costs",
              description: "Inference + factory runs attributed per agent.",
            },
            {
              title: "Margin",
              description: "Revenue minus cost. Target healthy agents above 60%.",
            },
            {
              title: "Budget",
              description: "Autonomy stops spending when the monthly cap is hit.",
            },
          ]}
        />

        <section className="grid gap-5 md:grid-cols-3">
          <StatCard
            label="Revenue MTD"
            value={formatUsd(ledger.revenueMtdUsd)}
            hint="From active subscriptions"
            icon="dollar"
            accent="accent"
          />
          <StatCard
            label="Costs MTD"
            value={formatUsd(ledger.costMtdUsd)}
            hint="AI + infrastructure"
            icon="receipt"
          />
          <StatCard
            label="Net margin"
            value={formatPercent(ledger.marginPercent)}
            hint={`${formatUsd(ledger.marginMtdUsd)} profit MTD`}
            icon="piggy"
            accent="success"
          />
        </section>

        <BudgetMeter
          remainingUsd={ledger.budgetRemainingUsd}
          capUsd={ledger.budgetCapUsd}
        />

        <LedgerTable agents={agents} />
      </div>
    </div>
  );
}
