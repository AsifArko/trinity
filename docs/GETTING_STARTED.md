# Getting started

This guide takes you from zero to a running Trinity Command Center on your machine.

## Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 20+ |
| npm | 9+ (workspaces) |
| Docker | Optional, for MongoDB |
| Stripe account | Test mode, for real checkout |
| Anthropic account | For Claude planner + agent chat |

## 1. Clone and install

```bash
git clone <your-repo-url> trinity
cd trinity
npm install
```

Trinity is an **npm workspaces** monorepo. The main app is `@trinity/command-center` under `apps/command-center/`.

## 2. Environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` at the **repository root** (`trinity/.env.local`).

### Required for a good local experience

| Variable | Example | Purpose |
|----------|---------|---------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Planner (Nexus) and agent chat |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | Persistent state |
| `MONGODB_DB_NAME` | `trinity` | Database name |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Stripe redirect URLs |

### Payments (recommended)

| Variable | Purpose |
|----------|---------|
| `STRIPE_SECRET_KEY` | `sk_test_...` — enables real Stripe Checkout |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from `stripe listen` (optional locally) |

### Optional

| Variable | Default | Purpose |
|----------|---------|---------|
| `ANTHROPIC_MODEL` | `claude-sonnet-4-20250514` | Model for planner/chat |
| `TRINITY_KILL_SWITCH` | `false` | Env-level emergency stop |
| `TRINITY_AUTO_CREATE_AGENTS` | `true` | Autonomy may auto-create from opportunities |
| `CRON_SECRET` | — | Protect `/api/cron/tick` in production |
| `REDIS_URL` | — | Reserved for Phase 2+ queues |

### Monorepo env loading (important)

Next.js runs from `apps/command-center/`. Trinity loads env from **both**:

1. **Repo root** `.env.local` (via `next.config.ts`)
2. **Symlink** `apps/command-center/.env.local` → `../../.env.local`

If Marketplace shows **Demo mode** but your key is in root `.env.local`, restart `npm run dev` and confirm:

```bash
curl -s http://localhost:3000/api/checkout/status
# Expect: "mode":"stripe","envLoaded":true
```

## 3. Start MongoDB

```bash
docker run -d --name trinity -p 27017:27017 mongo:latest
# Or: docker start trinity
```

Without MongoDB, the sidebar shows **Storage: Memory** — data is lost on server restart.

## 4. Run the Command Center

```bash
npm run dev
```

Open **http://localhost:3000**

### Optional: background autonomy worker

While the dashboard is closed, ticks still run if you use:

```bash
npm run autonomy
```

This POSTs to `/api/cron/tick` every 60 seconds (configurable via `TRINITY_TICK_INTERVAL_MS`).

## 5. Verify setup

| Check | How |
|-------|-----|
| UI loads | http://localhost:3000 → Nexus |
| MongoDB | Sidebar footer: **Storage: MongoDB** |
| Claude | Nexus → **Run cycle** (not demo-only summary) |
| Stripe | http://localhost:3000/api/checkout/status → `"mode":"stripe"` |
| Help | http://localhost:3000/help |

## 6. First end-to-end test (15 minutes)

1. **Forge** — create an agent (name + description).
2. **Fleet** — open the agent → test chat → **Publish to marketplace**.
3. **Marketplace** — enter your email → **Subscribe** → complete Stripe (card `4242 4242 4242 4242`).
4. Success page → **Open agent**.
5. **`/use/{slug}`** — enter the **same email** → confirm **Access granted** → chat.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` then `npm run dev` |
| Demo mode with Stripe key set | Restart dev server; check env symlink (see above) |
| `stripe listen` 401 expired key | `stripe login` with fresh test keys in Dashboard |
| Chat "Agent not found" | Open agent from Fleet (old URLs after memory reset) |
| Subscription required | Same email as checkout; complete payment first |

Next: [User guide](USER_GUIDE.md) · [Payments](PAYMENTS.md)
