import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "@trinity/shared";

function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

export interface RunAgentChatResult {
  reply: string;
  mode: "claude" | "demo";
}

export async function runAgentChat(
  systemPrompt: string,
  messages: ChatMessage[],
): Promise<RunAgentChatResult> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    throw new Error("At least one user message is required");
  }

  if (!isClaudeConfigured()) {
    return {
      mode: "demo",
      reply: `[Demo runtime] ${systemPrompt.slice(0, 80)}…\n\nYou said: "${lastUser.content}"\n\nAdd ANTHROPIC_API_KEY for live agent responses.`,
    };
  }

  if (process.env.TRINITY_KILL_SWITCH === "true") {
    throw new Error("Kill switch is active. Agent inference is halted.");
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514";

  const anthropicMessages = messages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    system: systemPrompt,
    messages: anthropicMessages,
  });

  const text =
    response.content[0]?.type === "text" ? response.content[0].text : "";

  return { reply: text, mode: "claude" };
}
