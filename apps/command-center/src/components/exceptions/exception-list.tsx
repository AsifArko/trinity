"use client";

import { useState } from "react";
import type { ExceptionItem } from "@trinity/shared";
import { formatRelativeTime } from "@/lib/utils";

interface ExceptionListProps {
  initial: ExceptionItem[];
}

export function ExceptionList({ initial }: ExceptionListProps) {
  const [items, setItems] = useState(initial);

  async function resolve(id: string, decision: "approve" | "deny") {
    const res = await fetch(`/api/exceptions/${id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      setItems((prev) => prev.filter((e) => e.id !== id));
    }
  }

  if (items.length === 0) {
    return (
      <div className="surface-card mx-8 p-12 text-center">
        <p className="text-xl text-ink">All clear</p>
        <p className="mt-2 text-sm text-ink-muted">
          No pending exceptions. Trinity is operating autonomously.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-8">
      {items.map((item) => (
        <div key={item.id} className="surface-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warning">
                {item.type}
              </span>
              <h3 className="mt-2 text-xl font-medium text-ink">
                {item.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                {item.description}
              </p>
              <p className="mt-3 text-xs text-ink-faint">
                {formatRelativeTime(item.createdAt)} · confidence{" "}
                {(item.confidence * 100).toFixed(0)}%
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => resolve(item.id, "deny")}
                className="btn-ghost"
              >
                Deny
              </button>
              <button
                type="button"
                onClick={() => resolve(item.id, "approve")}
                className="btn-accent"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
