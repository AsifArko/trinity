import { Header } from "@/components/shell/header";
import { AgentTable } from "@/components/fleet/agent-table";
import { getTrinityState } from "@/lib/store";

export default async function FleetPage() {
  const { agents } = await getTrinityState();

  return (
    <div className="flex min-h-screen flex-col">
      <Header title="Fleet" subtitle="All agents — health, revenue, versions" />
      <div className="p-8">
        <AgentTable agents={agents} />
      </div>
    </div>
  );
}
