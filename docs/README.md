# Trinity documentation

Documentation for the Trinity autonomous AI agent factory and marketplace.

## Start here

| Document | Audience | Description |
|----------|----------|-------------|
| [Getting started](GETTING_STARTED.md) | Everyone | Install, configure env, run locally, verify setup |
| [User guide](USER_GUIDE.md) | Operators & testers | Forge → Fleet → Marketplace → customer runtime |
| [Payments & Stripe](PAYMENTS.md) | Operators | Checkout flow, email entitlements, webhooks, troubleshooting |
| [Architecture](ARCHITECTURE.md) | Engineers | Monorepo layout, packages, data flow, storage |
| [API reference](API.md) | Engineers | HTTP routes, request/response shapes |
| [Operations](OPERATIONS.md) | DevOps | Deploy, cron, kill switch, MongoDB, production checklist |
| [Specification](SPECIFICATION.md) | Product & engineering | Full vision, roadmap, scenarios, long-term design |

## Quick links

- **Command Center:** `http://localhost:3000` (dev)
- **In-app help:** `/help`
- **Customer runtime:** `/use/{slug}` (e.g. `/use/shopify-returns`)
- **Checkout status:** `GET /api/checkout/status`

## What is implemented today (v1.0)

See [Architecture — Implementation status](ARCHITECTURE.md#implementation-status-v10) for a detailed matrix. In short:

- Operator UI (Nexus, Fleet, Forge, Marketplace, Ledger, Vault, Exceptions, Help)
- Factory pipeline + policy engine + Claude planner/chat
- Stripe Checkout (hosted) + demo mode + subscription entitlements
- Customer chat at `/use/[slug]` with email gate
- Autonomy tick (cron + Nexus poller + optional worker script)
- MongoDB persistence with in-memory fallback

Not yet implemented: separate public storefront app, Temporal, per-tenant isolated runtimes, Clerk auth, Stripe Connect, full demand intelligence.
