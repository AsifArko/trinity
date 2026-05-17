import { draftAgentSpec } from "@trinity/ai";
import { evaluatePolicy } from "@trinity/policy-engine";
import type {
  Agent,
  AgentSpec,
  AgentTemplateType,
  FactoryPipelineItem,
  MarketplaceListing,
} from "@trinity/shared";

export interface CreateAgentInput {
  name: string;
  description: string;
  templateType?: AgentTemplateType;
}

export interface CreateAgentResult {
  ok: boolean;
  agent?: Agent;
  spec?: AgentSpec;
  listing?: MarketplaceListing;
  pipelineItem?: FactoryPipelineItem;
  policy: ReturnType<typeof evaluatePolicy>;
  error?: string;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createAgentFromSpec(
  input: CreateAgentInput,
): Promise<CreateAgentResult> {
  const templateType = input.templateType ?? "chat";
  const policy = evaluatePolicy({
    name: input.name,
    description: input.description,
  });

  if (!policy.allowed) {
    return {
      ok: false,
      policy,
      error: policy.violations.join(" "),
    };
  }

  const draft = await draftAgentSpec({
    name: input.name,
    description: input.description,
    templateType,
  });

  const now = new Date().toISOString();
  const id = `agt_${Date.now()}`;
  const slug = slugify(input.name);

  const spec: AgentSpec = {
    id: `spec_${id}`,
    name: input.name,
    slug,
    description: input.description,
    templateType,
    systemPrompt: draft.systemPrompt,
    suggestedPriceUsd: draft.suggestedPriceUsd,
    targetIcp: draft.targetIcp,
    createdAt: now,
  };

  const agent: Agent = {
    id,
    name: input.name,
    slug,
    description: input.description,
    templateType,
    status: "building",
    version: "0.1.0",
    revenueUsd: 0,
    costUsd: 0,
    marginPercent: 0,
    activeUsers: 0,
    healthScore: 85,
    createdAt: now,
    updatedAt: now,
  };

  const pipelineItem: FactoryPipelineItem = {
    id: `pipe_${id}`,
    name: input.name,
    stage: "generate",
    progress: 25,
    startedAt: now,
  };

  const listing: MarketplaceListing = {
    id: `lst_${id}`,
    agentId: id,
    name: input.name,
    slug,
    description: input.description,
    priceUsd: draft.suggestedPriceUsd,
    billing: "monthly",
    published: false,
    featured: false,
  };

  return {
    ok: true,
    agent,
    spec,
    listing,
    pipelineItem,
    policy,
  };
}

export { CHAT_TEMPLATE_DEFAULTS } from "./templates/chat";
export { publishAgent, findAgentSpec } from "./publish";
export type { PublishAgentResult } from "./publish";
export { advanceFactoryPipelines, advancePipelineItem } from "./pipeline";
