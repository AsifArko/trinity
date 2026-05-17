"use client";

import { useEffect, useState } from "react";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils";

export function KillSwitchButton() {
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/kill-switch")
      .then((r) => r.json())
      .then((d) => setActive(Boolean(d.active)))
      .catch(() => {});
  }, []);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch("/api/kill-switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      setActive(Boolean(data.active));
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={cn(
        "flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all",
        active
          ? "border border-danger/30 bg-danger-soft text-danger shadow-sm"
          : "border border-border bg-surface text-ink-secondary shadow-sm hover:border-border-strong hover:text-ink",
      )}
    >
      <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
      {active ? "Kill switch on" : "Kill switch"}
    </button>
  );
}
