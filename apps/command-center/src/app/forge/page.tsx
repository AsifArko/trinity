import { Header } from "@/components/shell/header";
import { CreateAgentForm } from "@/components/forge/create-agent-form";
import { PipelinePanel } from "@/components/forge/pipeline-panel";
import { WorkflowGuide } from "@/components/ui/workflow-guide";
import { getTrinityState } from "@/lib/store";

export default async function ForgePage() {
  const { pipeline } = await getTrinityState();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Forge"
        subtitle="Create agents — the factory builds them automatically"
      />
      <div className="flex-1 space-y-8 p-8">
        <WorkflowGuide
          title="What Forge does"
          subtitle="You describe an agent. Trinity runs policy, drafts a spec, and walks it through the pipeline. When it reaches Publish, open Fleet to test and list it on the Marketplace."
          steps={[
            {
              title: "Describe the agent",
              description: "Name + problem it solves. Policy blocks harmful ideas.",
            },
            {
              title: "Pipeline runs",
              description:
                "Six stages: spec → generate → test → red team → package → publish.",
            },
            {
              title: "Test in Fleet",
              description: "Chat with the agent. Tune until answers are good.",
              href: "/fleet",
              hrefLabel: "Fleet",
            },
            {
              title: "Sell on Marketplace",
              description: "Publish sets price. Customers pay via Stripe.",
              href: "/marketplace",
              hrefLabel: "Marketplace",
            },
          ]}
        />

        <div className="grid gap-8 xl:grid-cols-2">
          <CreateAgentForm />
          <PipelinePanel items={pipeline} />
        </div>
      </div>
    </div>
  );
}
