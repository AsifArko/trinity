"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Rocket } from "lucide-react";

export function PublishButton({
  agentId,
  disabled,
}: {
  agentId: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function publish() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/agents/${agentId}/publish`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Publish failed");
      setMessage("Published to marketplace.");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Publish failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={publish}
        disabled={disabled || loading}
        className="btn-accent"
      >
        <Rocket className="h-4 w-4" />
        {loading ? "Publishing…" : "Publish to marketplace"}
      </button>
      {message ? (
        <p className="mt-2 text-xs font-medium text-success">{message}</p>
      ) : null}
    </div>
  );
}
