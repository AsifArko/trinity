"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 60_000;

export function AutonomyTicker() {
  const router = useRouter();
  const running = useRef(false);

  useEffect(() => {
    async function tick() {
      if (running.current) return;
      running.current = true;
      try {
        await fetch("/api/cron/tick", { method: "POST" });
        router.refresh();
      } catch {
        /* ignore */
      } finally {
        running.current = false;
      }
    }

    tick();
    const id = setInterval(tick, INTERVAL_MS);
    return () => clearInterval(id);
  }, [router]);

  return null;
}
