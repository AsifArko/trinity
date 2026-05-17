# Architecture

How Trinity is structured in the repository and how data flows at runtime.

## Implementation status (v1.0)

| Capability | Status | Location |
|------------|--------|----------|
| Command Center UI | Done | `apps/command-center` |
| MongoDB persistence | Done | `packages/db` |
| In-memory fallback | Done | `apps/command-center/src/lib/store.ts` |
| Policy engine | Done | `packages/policy-engine` |
| Agent factory + pipeline | Done | `packages/factory` |
| Claude planner + chat | Done | `packages/ai` |
| Orchestrator status + run | Done | `packages/orchestrator` |
| Stripe Checkout + entitlements | Done | `packages/commerce` |
| Autonomy tick | Done | `packages/autonomy` |
| Kill switch + budget | Done | `packages/guard` |
| Customer `/use/[slug]` | Done | `apps/command-center/src/app/use` |
| Help center | Done | `/help` |
| Separate marketplace app | Planned | `apps/marketplace` (spec) |
| Temporal / Inngest workflows | Planned | — |
| Per-tenant isolated runtime | Planned | — |
| Clerk / customer auth | Planned | — |
| Demand intelligence automation | Partial (planner opportunities) | — |
| Redis queues | Env only | Phase 2+ |

---

## Repository layout

```text
trinity/
├── apps/
│   └── command-center/     # Next.js 15 — operator UI + API routes
├── packages/
│   ├── shared/             # Types, metrics hydration
│   ├── db/                 # MongoDB load/save singleton state
│   ├── guard/              # Kill switch, budget assertions
│   ├── policy-engine/      # Agent spec policy checks
│   ├── ai/                 # Claude planner, spec draft, chat
│   ├── orchestrator/       # Autonomy phase, run cycle
│   ├── factory/            # Create agent, pipeline, publish
│   ├── commerce/           # Stripe, subscriptions, entitlements
│   └── autonomy/           # Full tick orchestration
├── agents/                 # Reference agent prompts (e.g. shopify-returns)
├── scripts/
│   └── autonomy-worker.ts  # Local cron poller
├── docs/                   # Documentation
├── vercel.json             # Cron → /api/cron/tick every 15 min
└── .env.local              # Repo root (loaded by Next config + symlink)
```

---

## Runtime architecture

```text
┌─────────────────────────────────────────────────────────┐
│              apps/command-center (Next.js)               │
│  Pages: Nexus, Fleet, Forge, Marketplace, Ledger, ...   │
│  API routes: /api/*                                     │
└───────────────────────────┬─────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
  @trinity/factory    @trinity/commerce    @trinity/ai
  @trinity/autonomy   @trinity/guard       @trinity/orchestrator
        │                   │                   │
        └───────────────────┼───────────────────┘
                            ▼
                    @trinity/db (MongoDB)
                    or in-memory store
```

All business logic lives in **packages**; the app is a thin UI + HTTP layer.

---

## State model

Single document pattern (Phase 1):

```typescript
TrinityState {
  orchestrator: OrchestratorStatus
  agents: Agent[]
  agentSpecs: AgentSpec[]
  pipeline: FactoryPipelineItem[]
  listings: MarketplaceListing[]
  subscriptions: Subscription[]
  ledger: LedgerSummary
  violations: PolicyViolation[]
  exceptions: ExceptionItem[]
  settings: { killSwitch, autonomyEnabled }
}
```

- **MongoDB:** collection stores one doc `_id: "singleton"`.
- **Memory:** clone of seed data when `MONGODB_URI` unset.
- **Metrics:** `hydrateStateMetrics()` recomputes ledger/orchestrator fields from agents + subscriptions on read.

---

## Factory pipeline

Stages (in order):

1. `spec` → 2. `generate` → 3. `test` → 4. `redteam` → 5. `package` → 6. `publish`

`advanceFactoryPipelines()` moves one stage per tick per item. At `publish` + 100%, `publishAgent()` lists the agent and removes it from pipeline.

Pipeline IDs: `pipe_{agentId}` (links to Fleet).

---

## Autonomy tick

`runAutonomyTick(state)` in `@trinity/autonomy`:

1. Assert operational (not kill switch)
2. `advanceFactoryPipelines`
3. Optionally auto-publish ready agents
4. Run planner (`planCycle`) if enabled
5. Optionally create agent from top opportunity

Triggered by:

- `POST /api/cron/tick` (Vercel cron, worker script, Nexus ticker)

---

## Commerce & entitlements

```text
createCheckoutSession(listing, email)
  → Stripe URL or demo success URL

recordSubscription(...)
  → subscriptions[] + agent revenue + ledger

hasActiveEntitlement(email, agentId)
  → status in ('active', 'demo')
```

---

## UI stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 15 App Router |
| Styling | Tailwind CSS v4 |
| Icons | Lucide |
| Motion | Framer Motion (select components) |
| Fonts | System UI stack (default) |

Customer routes (`/use/*`, `/marketplace/success`) render **without** the operator sidebar.

---

## Environment loading

Next.js app directory: `apps/command-center/`.

Env files are loaded from:

1. `loadEnvConfig(monorepoRoot)` in `next.config.ts`
2. Symlink `apps/command-center/.env.local` → `../../.env.local`

Always restart the dev server after changing secrets.

---

## Security notes (v1)

- No authentication on operator UI (local/dev assumption).
- `CRON_SECRET` should gate tick route in production.
- Stripe webhook signature verification via `STRIPE_WEBHOOK_SECRET`.
- Policy engine blocks harmful agent definitions at creation.
- Kill switch halts AI operations globally.

See [Specification — Security](SPECIFICATION.md#7-security) for target production posture.

---

## Related docs

- [API reference](API.md)
- [Operations](OPERATIONS.md)
- [Specification](SPECIFICATION.md) — long-term vision
