import { createAgentFromSpec } from "@trinity/factory";
import { NextResponse } from "next/server";
import { getTrinityState, patchTrinityState } from "@/lib/store";
import type { AgentTemplateType } from "@trinity/shared";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, templateType } = body;

    if (!name || !description) {
      return NextResponse.json(
        { error: "name and description are required" },
        { status: 400 },
      );
    }

    const result = await createAgentFromSpec({
      name: String(name),
      description: String(description),
      templateType: templateType as AgentTemplateType | undefined,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, policy: result.policy },
        { status: 403 },
      );
    }

    const current = await getTrinityState();
    const next = await patchTrinityState({
      agents: [...current.agents, result.agent!],
      agentSpecs: [...current.agentSpecs, result.spec!],
      pipeline: [...current.pipeline, result.pipelineItem!],
      listings: [...current.listings, result.listing!],
    });

    return NextResponse.json({
      agent: result.agent,
      spec: result.spec,
      listing: result.listing,
      policy: result.policy,
      agents: next.agents,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Agent creation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
