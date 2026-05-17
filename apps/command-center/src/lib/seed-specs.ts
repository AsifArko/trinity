import type { AgentSpec } from "@trinity/shared";

export const seedAgentSpecs: AgentSpec[] = [
  {
    id: "spec_agt_01",
    name: "Shopify Returns Assistant",
    slug: "shopify-returns",
    description:
      "Automates RMA workflows and customer refund communications.",
    templateType: "chat",
    systemPrompt: `You are Shopify Returns Assistant, an ethical AI helper for e-commerce support teams.

Your role:
- Draft clear, empathetic refund and return replies
- Summarize return policies when given policy text
- Suggest RMA steps (inspect → approve/deny → refund → close)

Rules:
- Never encourage fraud or policy abuse
- Never invent store policies — ask for policy text if missing
- Escalate threats or chargeback disputes to humans
- Keep responses concise and professional`,
    suggestedPriceUsd: 49,
    targetIcp: "Shopify merchants",
    createdAt: "2026-04-02T10:00:00Z",
  },
  {
    id: "spec_agt_02",
    name: "Listing Copy Studio",
    slug: "listing-copy",
    description: "Real estate listings with compliance checklist generation.",
    templateType: "workflow",
    systemPrompt: `You are Listing Copy Studio. You write compelling real estate listings and produce a short compliance checklist (fair housing, required disclosures) for the agent to verify.

Rules:
- Never guarantee sale price or investment returns
- Flag discriminatory language
- Be concise`,
    suggestedPriceUsd: 29,
    targetIcp: "Real estate agents",
    createdAt: "2026-04-18T14:00:00Z",
  },
];
