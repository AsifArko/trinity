"use client";

import { Bot, Loader2, Send, Sparkles, User } from "lucide-react";
import type { ChatMessage } from "@trinity/shared";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  agentName: string;
  subtitle?: string;
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  emptyHint?: string;
  placeholder?: string;
  className?: string;
  submitDisabled?: boolean;
}

export function ChatPanel({
  agentName,
  subtitle = "Powered by Claude",
  messages,
  input,
  onInputChange,
  onSubmit,
  loading = false,
  emptyHint,
  placeholder = "Message the agent…",
  className,
  submitDisabled = false,
}: ChatPanelProps) {
  const canSend =
    input.trim().length > 0 && !loading && !submitDisabled;

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border-strong/60 bg-surface",
        "shadow-[var(--shadow-elevated)] ring-1 ring-black/[0.03]",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-border bg-gradient-to-b from-canvas-subtle/80 to-surface px-5 py-4">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-surface shadow-sm">
          <Bot className="h-5 w-5" strokeWidth={1.75} />
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-success" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{agentName}</p>
          <p className="truncate text-xs text-ink-muted">{subtitle}</p>
        </div>
        <span className="hidden rounded-full border border-border bg-canvas-subtle px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-ink-muted sm:inline">
          Live
        </span>
      </div>

      <div className="relative flex min-h-[22rem] flex-1 flex-col bg-[linear-gradient(180deg,#fafaf8_0%,#f7f6f3_100%)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(26,26,31,0.06) 1px, transparent 0)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative flex-1 space-y-5 overflow-y-auto px-5 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface shadow-sm">
                <Sparkles className="h-5 w-5 text-accent" strokeWidth={1.5} />
              </div>
              <p className="max-w-xs text-sm font-medium text-ink-secondary">
                {emptyHint ?? `Start a conversation with ${agentName}`}
              </p>
              <p className="mt-1.5 max-w-sm text-xs text-ink-muted">
                Ask a question to test responses before publishing.
              </p>
            </div>
          ) : null}

          {messages.map((m, i) => (
            <MessageRow key={`${m.role}-${i}`} message={m} />
          ))}

          {loading ? (
            <div className="flex gap-3">
              <Avatar role="assistant" />
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 shadow-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-faint [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-faint [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink-faint [animation-delay:300ms]" />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <form
        className="border-t border-border bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) onSubmit();
        }}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-canvas-subtle/50 p-1.5 shadow-inner focus-within:border-accent-muted focus-within:ring-2 focus-within:ring-accent-soft">
          <textarea
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSubmit();
              }
            }}
            placeholder={placeholder}
            rows={1}
            className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none placeholder:text-ink-faint"
          />
          <button
            type="submit"
            disabled={!canSend}
            className={cn(
              "mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all",
              canSend
                ? "bg-ink text-surface shadow-sm hover:bg-ink-secondary active:scale-95"
                : "bg-border text-ink-faint",
            )}
            aria-label="Send message"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-faint">
          Enter to send · Shift+Enter for new line
        </p>
      </form>
    </div>
  );
}

function Avatar({ role }: { role: "user" | "assistant" }) {
  const isUser = role === "user";
  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
        isUser ? "bg-ink text-surface" : "border border-border bg-surface text-ink-muted shadow-sm",
      )}
    >
      {isUser ? (
        <User className="h-4 w-4" strokeWidth={2} />
      ) : (
        <Bot className="h-4 w-4" strokeWidth={1.75} />
      )}
    </div>
  );
}

function MessageRow({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      <Avatar role={message.role} />
      <div
        className={cn(
          "max-w-[min(100%,36rem)] text-sm leading-relaxed",
          isUser
            ? "rounded-2xl rounded-br-md bg-ink px-4 py-3 text-surface shadow-md"
            : "rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 text-ink-secondary shadow-sm",
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
