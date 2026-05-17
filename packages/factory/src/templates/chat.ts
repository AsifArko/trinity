import type { AgentTemplateType } from "@trinity/shared";

export const CHAT_TEMPLATE_DEFAULTS = {
  type: "chat" as AgentTemplateType,
  label: "Chat copilot",
  description:
    "Streaming conversational agent with system prompt and safety rails.",
  defaultCapabilities: ["chat", "summarize", "draft-reply"],
};
