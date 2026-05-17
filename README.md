# Trinity

**Autonomous AI agent factory and marketplace** — discover demand, build agents with Claude, sell them on your own storefront, and operate them with safety gates and minimal manual work.

```text
Forge → Fleet → Marketplace → /use/{slug}
   ↑         Nexus (autonomy + planner)
   └──────── Ledger (revenue & costs)
```

---

## What Trinity does

| Role | Experience |
|------|------------|
| **Operator (you)** | Command Center at `/` — create agents, run the factory pipeline, test chat, publish listings, watch revenue |
| **Customer** | Marketplace → Stripe Checkout → chat at `/use/{agent-slug}` with subscription email |

Trinity is **your** marketplace, not a public app store. Only agents you publish are for sale.

---

## Features (v1.0)

| System | Description |
|--------|-------------|
| **Command Center** | Nexus, Fleet, Forge, Marketplace, Ledger, Vault, Exceptions, Help |
| **Factory** | Policy → spec → 6-stage pipeline → publish |
| **Claude** | Orchestrator planning + operator/customer agent chat |
| **Commerce** | Stripe Hosted Checkout, email entitlements, demo mode |
| **Autonomy** | Cron + Nexus ticker + `npm run autonomy` worker |
| **Storage** | MongoDB (persistent) or in-memory (dev fallback) |
| **Guardrails** | Policy engine, kill switch, monthly budget cap |

---

## Screenshot gallery

Browse the UI quickly below. Click any thumbnail to open the full-size image.

| Screen 01 | Screen 02 | Screen 03 |
|---|---|---|
| [![Trinity app screenshot 01 — Nexus](<./screens/01 - Nexus.png>)](<./screens/01 - Nexus.png>) | [![Trinity app screenshot 02 — Fleet](<./screens/02 - Fleet.png>)](<./screens/02 - Fleet.png>) | [![Trinity app screenshot 03 — Forge](<./screens/03 - Forge.png>)](<./screens/03 - Forge.png>) |

| Screen 04 | Screen 05 | Screen 06 |
|---|---|---|
| [![Trinity app screenshot 04 — Marketplace](<./screens/04 - Marketplace.png>)](<./screens/04 - Marketplace.png>) | [![Trinity app screenshot 05 — Ledger](<./screens/05 - Ledger.png>)](<./screens/05 - Ledger.png>) | [![Trinity app screenshot 06 — Vault](<./screens/06 - Vault.png>)](<./screens/06 - Vault.png>) |

| Screen 07 | Screen 08 | Screen 09 |
|---|---|---|
| [![Trinity app screenshot 07 — Help](<./screens/07 - Help.png>)](<./screens/07 - Help.png>) | [![Trinity app screenshot 08 — Exception](<./screens/08 - Exception.png>)](<./screens/08 - Exception.png>) | [![Trinity app screenshot 09 — Email Subscription](<./screens/09 - Email Subscription.png>)](<./screens/09 - Email Subscription.png>) |

| Screen 10 — Stripe Checkout | | |
|---|---|---|
| [![Trinity app screenshot 10 — Stripe Checkout](<./screens/10 - Stripe Checkout.png>)](<./screens/10 - Stripe Checkout.png>) | | |

---

## Quick start

### Prerequisites

- Node.js 20+
- Docker (recommended for MongoDB)
- [Anthropic API key](https://console.anthropic.com/)
- [Stripe test keys](https://dashboard.stripe.com/test/apikeys) (optional; demo mode without them)

### Install & run

```bash
# MongoDB
docker run -d --name trinity -p 27017:27017 mongo:latest

# App
git clone <repo-url> trinity && cd trinity
npm install
cp .env.example .env.local
# Edit .env.local — see Getting Started

npm run dev
```

Open **http://localhost:3000**

Verify Stripe env (optional):

```bash
curl -s http://localhost:3000/api/checkout/status
# "mode":"stripe" when STRIPE_SECRET_KEY is loaded
```

### Environment file location

Put `.env.local` at the **repo root** (`trinity/.env.local`). Next.js loads it via `next.config.ts` and a symlink under `apps/command-center/`. **Restart `npm run dev` after changing secrets.**

### Optional autonomy worker

```bash
npm run autonomy
```

Polls `/api/cron/tick` every 60s while the dashboard is closed.

---

## Documentation

| Guide | Description |
|-------|-------------|
| [**docs/README.md**](docs/README.md) | Documentation index |
| [**Getting started**](docs/GETTING_STARTED.md) | Install, env, verify, first test |
| [**User guide**](docs/USER_GUIDE.md) | Every screen + operator/customer flows |
| [**Payments & Stripe**](docs/PAYMENTS.md) | Checkout, email access, webhooks |
| [**Architecture**](docs/ARCHITECTURE.md) | Monorepo, packages, state, what’s built |
| [**API reference**](docs/API.md) | All HTTP routes |
| [**Operations**](docs/OPERATIONS.md) | Deploy, cron, production checklist |
| [**Specification**](docs/SPECIFICATION.md) | Full product vision & roadmap |

In-app help: **http://localhost:3000/help**

---

## End-to-end flows

### Operator — sell an agent

1. **Forge** — name + description → **Create via factory**
2. **Fleet** — open agent → test chat → **Publish to marketplace**
3. **Marketplace** — confirm listing is live
4. **Ledger** — track revenue after first subscription

Autonomy can advance the pipeline while **Nexus** is open or via cron.

### Customer — use an agent

1. **Marketplace** — email + **Subscribe** → pay on **checkout.stripe.com** (or demo)
2. Success page → **Open agent**
3. **`/use/{slug}`** — same email → **Access granted** → chat

---

## Repository structure

```text
apps/command-center/     Next.js 15 UI + API routes
packages/
  ai/                    Claude planner, chat, spec draft
  autonomy/              Autonomy tick
  commerce/              Stripe, subscriptions
  db/                    MongoDB
  factory/               Create, pipeline, publish
  guard/                 Kill switch, budget
  orchestrator/          Phases, run status
  policy-engine/         Safety gates
  shared/                Types, metrics
agents/                  Reference prompts
scripts/autonomy-worker.ts
docs/                    Documentation
```

---

## Key environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `ANTHROPIC_API_KEY` | Yes (for live AI) | Planner + chat |
| `MONGODB_URI` | Recommended | Persistent state |
| `NEXT_PUBLIC_APP_URL` | Yes | Stripe redirects |
| `STRIPE_SECRET_KEY` | For real payments | Stripe Checkout |
| `STRIPE_WEBHOOK_SECRET` | Production | Webhook verification |
| `CRON_SECRET` | Production | Protect `/api/cron/tick` |
| `TRINITY_KILL_SWITCH` | No | Emergency stop (env) |

Full list: [.env.example](.env.example)

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Command Center (port 3000) |
| `npm run build` | Production build |
| `npm run autonomy` | Background autonomy worker |
| `npm run typecheck` | TypeScript check |

---

## Production deploy

1. Deploy `apps/command-center` (Vercel, Railway, Fly, Docker).
2. Set all env vars; use **live** Stripe keys in production.
3. Webhook: `https://your-domain/api/webhooks/stripe` (`checkout.session.completed`).
4. Vercel cron in `vercel.json` hits `/api/cron/tick` every 15 minutes.
5. Protect operator UI (auth not in v1 — use VPN or add Clerk).

Details: [docs/OPERATIONS.md](docs/OPERATIONS.md)

---

## Roadmap (not in v1)

- Temporal / Inngest workflows
- Isolated runtime per customer
- Separate public marketing site
- Clerk authentication
- Stripe Connect for third-party sellers
- Full demand intelligence pipelines

See [Specification — Phased Roadmap](docs/SPECIFICATION.md#12-phased-roadmap).

---

## License & mission

Built with intention — technology in service of humankind. Policy and ethics gates are core, not optional.

For bugs and setup issues, start with [Getting started → Troubleshooting](docs/GETTING_STARTED.md#troubleshooting) and [Payments troubleshooting](docs/PAYMENTS.md#troubleshooting).
