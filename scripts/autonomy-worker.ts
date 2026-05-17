/**
 * Local autonomy worker — runs Trinity ticks every minute.
 * Usage: npx tsx scripts/autonomy-worker.ts
 * Requires: dev server on NEXT_PUBLIC_APP_URL (default http://localhost:3000)
 */

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const INTERVAL_MS = Number(process.env.TRINITY_TICK_INTERVAL_MS ?? 60_000);

async function tick() {
  const res = await fetch(`${BASE}/api/cron/tick`, { method: "POST" });
  const data = await res.json();
  console.log(
    new Date().toISOString(),
    res.ok ? "tick ok" : "tick fail",
    JSON.stringify(data),
  );
}

console.log(`Trinity autonomy worker → ${BASE}/api/cron/tick every ${INTERVAL_MS}ms`);
tick();
setInterval(tick, INTERVAL_MS);
