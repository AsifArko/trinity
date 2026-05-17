"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { evaluatePolicy } from "@trinity/policy-engine";
import { cn } from "@/lib/utils";

export function PolicyChecker() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<ReturnType<typeof evaluatePolicy> | null>(
    null,
  );

  function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    setResult(
      evaluatePolicy({
        name,
        description,
      }),
    );
  }

  return (
    <div className="surface-card p-6 lg:p-7">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Shield className="h-5 w-5" strokeWidth={1.5} />
        </span>
        <div>
          <h2 className="label-caps">Policy check</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Validate an agent idea before the factory builds it.
          </p>
        </div>
      </div>
      <form onSubmit={handleEvaluate} className="mt-6 space-y-4">
        <div>
          <label className="label-caps mb-2 block" htmlFor="agent-name">
            Agent name
          </label>
          <input
            id="agent-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-premium"
            placeholder="e.g. Returns Assistant"
            required
          />
        </div>
        <div>
          <label className="label-caps mb-2 block" htmlFor="agent-desc">
            Description
          </label>
          <textarea
            id="agent-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input-premium resize-none"
            placeholder="What will this agent do?"
            required
          />
        </div>
        <button type="submit" className="btn-accent w-full">
          Evaluate policy
        </button>
      </form>

      {result ? (
        <div
          className={cn(
            "mt-6 rounded-xl border p-4",
            result.allowed
              ? "border-success/25 bg-success-soft"
              : "border-danger/25 bg-danger-soft",
          )}
        >
          <p
            className={cn(
              "font-semibold",
              result.allowed ? "text-success" : "text-danger",
            )}
          >
            {result.allowed ? "Allowed" : "Blocked"}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Confidence: {(result.confidence * 100).toFixed(0)}%
          </p>
          {result.violations.length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-danger">
              {result.violations.map((v) => (
                <li key={v}>• {v}</li>
              ))}
            </ul>
          ) : null}
          {result.warnings.length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-warning">
              {result.warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
