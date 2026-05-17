"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wand2 } from "lucide-react";

export function CreateAgentForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/agents/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          templateType: "chat",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error ?? "Policy blocked this agent",
        });
        return;
      }
      setMessage({
        type: "ok",
        text: `Created "${data.agent.name}" — added to the factory pipeline.`,
      });
      setName("");
      setDescription("");
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Request failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="surface-card p-6 lg:p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Wand2 className="h-5 w-5" strokeWidth={1.5} />
        </span>
        <div>
          <h2 className="label-caps">Create agent</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Policy → spec → pipeline
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label-caps mb-2 block" htmlFor="forge-name">
            Name
          </label>
          <input
            id="forge-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-premium"
            placeholder="e.g. Returns Assistant"
            required
          />
        </div>
        <div>
          <label className="label-caps mb-2 block" htmlFor="forge-desc">
            Description
          </label>
          <textarea
            id="forge-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input-premium resize-none"
            placeholder="What problem does this agent solve?"
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating…" : "Create via factory"}
        </button>
      </form>
      {message ? (
        <p
          className={`mt-4 rounded-xl px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border border-success/20 bg-success-soft text-success"
              : "border border-danger/20 bg-danger-soft text-danger"
          }`}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
