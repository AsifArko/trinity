import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/shell/header";
import { AgentChat } from "@/components/agents/agent-chat";
import { PublishButton } from "@/components/agents/publish-button";
import { getTrinityState } from "@/lib/store";
import { formatUsd } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

export default async function FleetAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const state = await getTrinityState();
  const agent = state.agents.find((a) => a.id === id);

  if (!agent) notFound();

  const listing = state.listings.find((l) => l.agentId === id);
  const canPublish = agent.status !== "listed" && !listing?.published;

  return (
    <div className="flex min-h-screen flex-col">
      <Header title={agent.name} subtitle={`/${agent.slug} · ${agent.status}`} />
      <div className="space-y-6 p-8">
        <Link
          href="/fleet"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-accent-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to fleet
        </Link>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-1">
            <div className="surface-card p-6">
              <p className="label-caps">Metrics</p>
              <p className="mt-3 tabular-nums text-3xl font-medium text-ink">
                {formatUsd(agent.revenueUsd)}
              </p>
              <p className="text-sm text-ink-muted">revenue</p>
              <p className="mt-5 text-sm text-ink-secondary">
                Health{" "}
                <span className="font-semibold text-ink">{agent.healthScore}</span>
                {" · "}v{agent.version}
              </p>
            </div>
            {canPublish ? (
              <PublishButton agentId={agent.id} />
            ) : (
              <p className="surface-inset rounded-xl px-4 py-3 text-sm font-medium text-success">
                Live on marketplace
                {listing ? ` · ${formatUsd(listing.priceUsd)}/mo` : ""}
              </p>
            )}
          </div>
          <div className="xl:col-span-2">
            <AgentChat agentId={agent.id} agentName={agent.name} />
          </div>
        </div>
      </div>
    </div>
  );
}
