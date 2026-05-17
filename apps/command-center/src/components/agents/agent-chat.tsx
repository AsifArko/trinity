"use client";

import { useState } from "react";
import type { ChatMessage } from "@trinity/shared";
import { ChatPanel } from "@/components/chat/chat-panel";

interface AgentChatProps {
  agentId: string;
  agentName: string;
}

export function AgentChat({ agentId, agentName }: AgentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`/api/agents/${agentId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Chat failed");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.reply },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            e instanceof Error ? e.message : "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ChatPanel
      agentName={agentName}
      subtitle="Operator test · Claude or demo mode"
      messages={messages}
      input={input}
      onInputChange={setInput}
      onSubmit={send}
      loading={loading}
      emptyHint="Send a message to test this agent"
      className="h-[36rem]"
    />
  );
}
