"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import type { ChatMessage } from "@trinity/shared";
import { ChatPanel } from "@/components/chat/chat-panel";

function storageKey(slug: string) {
  return `trinity_sub_email_${slug}`;
}

export function CustomerAgentChat({
  slug,
  agentName,
}: {
  slug: string;
  agentName: string;
}) {
  const [email, setEmail] = useState("");
  const [access, setAccess] = useState<
    "unknown" | "checking" | "active" | "none" | "missing_email"
  >("unknown");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey(slug));
    if (saved) setEmail(saved);
  }, [slug]);

  const checkAccess = useCallback(async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setAccess("missing_email");
      return;
    }
    setAccess("checking");
    try {
      const res = await fetch(
        `/api/public/agents/${slug}/entitlement?email=${encodeURIComponent(trimmed)}`,
      );
      const data = await res.json();
      setAccess(data.active ? "active" : "none");
    } catch {
      setAccess("unknown");
    }
  }, [slug]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (email.trim()) {
        localStorage.setItem(storageKey(slug), email.trim());
        checkAccess(email);
      } else {
        setAccess("missing_email");
      }
    }, 400);
    return () => clearTimeout(t);
  }, [email, slug, checkAccess]);

  const canChat = access === "active" && email.trim().length > 0;

  async function send() {
    if (!canChat || !input.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/public/agents/${slug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), messages: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Request failed");
        if (res.status === 402) setAccess("none");
        setMessages((m) => m.slice(0, -1));
        return;
      }
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setError("Network error");
      setMessages((m) => m.slice(0, -1));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canvas-subtle text-ink-muted">
            <Lock className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <label
              className="text-sm font-semibold text-ink"
              htmlFor="customer-email"
            >
              Step 1 — Subscription email
            </label>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Enter the <strong className="font-medium text-ink-secondary">same email</strong> you
              used when you subscribed. Chat stays locked until access is verified.
            </p>
            <input
              id="customer-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="input-premium mt-3"
              autoComplete="email"
            />
            <AccessStatus access={access} slug={slug} />
          </div>
        </div>
      </div>

      <ChatPanel
        agentName={agentName}
        subtitle={
          canChat
            ? "Subscription active · you can chat"
            : "Complete Step 1 above to unlock send"
        }
        messages={messages}
        input={input}
        onInputChange={setInput}
        onSubmit={send}
        loading={loading}
        emptyHint={
          canChat
            ? `Message ${agentName}`
            : access === "none"
              ? "Subscribe on the marketplace, then enter that email above"
              : "Enter your subscription email above to unlock chat"
        }
        placeholder={
          canChat ? "Message the agent…" : "Unlock chat with your email first…"
        }
        className="h-[32rem]"
        submitDisabled={!canChat}
      />
      {error ? (
        <p className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-2.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function AccessStatus({
  access,
  slug,
}: {
  access: "unknown" | "checking" | "active" | "none" | "missing_email";
  slug: string;
}) {
  if (access === "missing_email" || access === "unknown") {
    return (
      <p className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        Send is disabled until you enter a valid email.
      </p>
    );
  }

  if (access === "checking") {
    return (
      <p className="mt-3 text-xs text-ink-muted">Checking subscription…</p>
    );
  }

  if (access === "active") {
    return (
      <p className="mt-3 flex items-center gap-2 text-xs font-medium text-success">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Access granted — you can chat now.
      </p>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-warning/30 bg-warning-soft/60 px-3 py-2.5">
      <p className="flex items-start gap-2 text-xs text-ink-secondary">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
        <span>
          No active subscription for this email on{" "}
          <span className="font-medium">/{slug}</span>.{" "}
          <Link
            href={`/marketplace`}
            className="font-semibold text-accent hover:text-accent-dark"
          >
            Subscribe first
          </Link>
          , use the same email at checkout, then return here.
        </span>
      </p>
    </div>
  );
}
