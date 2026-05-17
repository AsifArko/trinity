import Anthropic from "@anthropic-ai/sdk";
import type { Opportunity } from "@trinity/shared";

export interface PlanCycleInput {
  phase: string;
  fleetSummary: string;
  budgetRemainingUsd: number;
}

export interface PlanCycleOutput {
  summary: string;
  opportunities: Opportunity[];
  recommendedAction: string;
}

const DEMO_OPPORTUNITIES: Opportunity[] = [
  {
    id: "opp_demo_1",
    title: "E-commerce returns automation",
    problem: "SMB Shopify stores spend hours on RMA emails and refund policies.",
    icp: "Shopify merchants, 10–500 orders/month",
    willingnessToPayUsd: 49,
    complexityScore: 4,
    riskScore: 2,
    score: 87,
  },
  {
    id: "opp_demo_2",
    title: "Community announcement scheduler",
    problem: "Mosques and community orgs need consistent multi-channel updates.",
    icp: "Community administrators",
    willingnessToPayUsd: 29,
    complexityScore: 3,
    riskScore: 1,
    score: 82,
  },
];

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

export async function planCycle(
  input: PlanCycleInput,
): Promise<PlanCycleOutput & { mode: "claude" | "demo" }> {
  if (!isClaudeConfigured()) {
    return {
      mode: "demo",
      summary:
        "Demo mode: add ANTHROPIC_API_KEY to enable live Claude planning. Showing sample opportunities aligned with Trinity’s first verticals.",
      opportunities: DEMO_OPPORTUNITIES,
      recommendedAction:
        "Prioritize e-commerce returns assistant — highest score, proven WTP, low policy risk.",
    };
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";

  const message = await client.messages.create({
    model,
    max_tokens: 1024,
    system: `You are Trinity's strategic planner. Suggest ethical AI agent opportunities that help people (no fraud, weapons, exploitation). Respond ONLY with valid JSON matching this schema:
{
  "summary": "string",
  "recommendedAction": "string",
  "opportunities": [{
    "id": "opp_<unique>",
    "title": "string",
    "problem": "string",
    "icp": "string",
    "willingnessToPayUsd": number,
    "complexityScore": 1-10,
    "riskScore": 1-10,
    "score": 0-100
  }]
}
Max 3 opportunities. Score = market fit minus risk.`,
    messages: [
      {
        role: "user",
        content: `Current autonomy phase: ${input.phase}
Fleet: ${input.fleetSummary}
Budget remaining (USD): ${input.budgetRemainingUsd}

What should Trinity build or optimize next?`,
      },
    ],
  });

  const text =
    message.content[0]?.type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude returned non-JSON response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as PlanCycleOutput;
  return { ...parsed, mode: "claude" };
}

export async function draftAgentSpec(input: {
  name: string;
  description: string;
  templateType: string;
}): Promise<{ systemPrompt: string; suggestedPriceUsd: number; targetIcp: string }> {
  if (!isClaudeConfigured()) {
    return {
      systemPrompt: `You are ${input.name}, a helpful and ethical AI assistant.

${input.description}

Rules:
- Decline harmful, illegal, or deceptive requests.
- Be concise and actionable.
- When unsure, ask clarifying questions.`,
      suggestedPriceUsd: 39,
      targetIcp: "Small businesses and professionals",
    };
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";

  const message = await client.messages.create({
    model,
    max_tokens: 800,
    system: `Draft an agent specification. Respond ONLY with JSON:
{"systemPrompt":"string","suggestedPriceUsd":number,"targetIcp":"string"}
The systemPrompt must include safety rules and the agent's purpose.`,
    messages: [
      {
        role: "user",
        content: `Name: ${input.name}\nType: ${input.templateType}\nDescription: ${input.description}`,
      },
    ],
  });

  const text =
    message.content[0]?.type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude returned non-JSON response");
  }

  return JSON.parse(jsonMatch[0]);
}

export { runAgentChat } from "./chat";
export type { RunAgentChatResult } from "./chat";
