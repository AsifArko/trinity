# Trinity — Software Specification

**Version:** 1.0.0  
**Status:** Living document  
**Purpose:** Autonomous meta-agent that discovers demand, designs and ships specialized AI agents, operates them in production, and sells them on an owned marketplace — with automated safety, legal, and quality gates.

> **Practical guides:** For setup, daily use, payments, and APIs see the [documentation index](README.md) (`GETTING_STARTED.md`, `USER_GUIDE.md`, `PAYMENTS.md`, `ARCHITECTURE.md`, `API.md`, `OPERATIONS.md`).

---

## 0. v1.0 implementation snapshot

What ships in the repository today vs. this spec’s long-term target:

| Area | v1.0 (built) | Spec target (later) |
|------|----------------|---------------------|
| UI | Single Command Center app; light theme; Help at `/help` | Separate marketplace app; optional 8K dark “Observatory” theme |
| Database | MongoDB singleton `trinity_state` doc | Sharded collections per entity |
| Workflows | In-process tick + Next API routes | Temporal / Inngest |
| Runtime | Shared Next.js chat routes | Isolated container per tenant |
| Auth | Email entitlements for customers; open operator UI | Clerk / OIDC for operators and buyers |
| Payments | Stripe Hosted Checkout + demo mode | Stripe Tax, Connect, affiliates |
| Factory | 6-stage pipeline, auto-advance on tick | Full codegen, canary deploy, SBOM |
| Planner | Claude cycle + demo opportunities | Demand intel feeds, board review jobs |

**MVP operational goal (achievable now):** one agent created → published → subscribed via Stripe (or demo) → customer chats on `/use/{slug}` with matching email.

---

## 1. Vision

**Trinity** is a self-governing system that continuously discovers demand, designs and ships specialized AI agents, lists them on an owned marketplace, operates them in production, and reinvests revenue — with strong automated safety, legal, and quality gates so autonomy serves people responsibly.

**Mission alignment:** Build technology that is beneficial for humankind; encode ethics as hard constraints, not optional guidelines.

---

## 2. What “Fully Automated” Means

True zero-touch for everything is constrained by law, payment providers, and model providers (KYC, merchant accounts, liability, prohibited use). Target automation levels:

| Layer | Automation target |
|--------|---------------------|
| Product (build, test, deploy agents) | 95–99% |
| GTM (pricing, listings, SEO, ads) | ~90% |
| Ops (monitoring, fixes, scaling) | 95% |
| Money (payouts, tax prep, invoicing) | 70–85% (APIs + rules) |
| Legal/compliance | ~80% automated gates + one-time legal entity setup |
| Human involvement | Exception queue only (rare blockers) |

**Design principle:** Humans are not in the loop by default. They appear only when an automated gate escalates (fraud, legal gray zone, payment hold).

---

## 3. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│              Premium Command Center (8K UI)                      │
│  Nexus Dashboard │ Fleet │ Forge │ Marketplace │ Ledger │ Vault │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│              Trinity Core (Claude-powered)                         │
│  Orchestrator │ Planner │ Long-term Memory │ Policy Engine        │
└─────────┬───────────────────┬───────────────────┬─────────────────┘
          │                   │                   │
┌─────────▼─────────┐ ┌───────▼────────┐ ┌────────▼───────────────┐
│   Agent Factory    │ │ Agent Runtime  │ │ Commerce / Marketplace │
│ Demand Intel       │ │ Sandbox, MCP   │ │ Catalog, Stripe,       │
│ Spec → Gen → Test  │ │ Metering       │ │ Entitlements, Support  │
└─────────┬──────────┘ └───────┬────────┘ └────────┬───────────────┘
          │                    │                    │
          └────────────────────┼────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Autonomous Guardrails│
                    │ Security, Compliance │
                    │ Budget, Kill Switch  │
                    └─────────────────────┘
```

### 3.1 Autonomy Loop

```
OBSERVE → PRIORITIZE → DESIGN → BUILD → EVALUATE → DEPLOY → LIST → SELL → OPERATE → LEARN
     ↑__________________________________________________________________________________|
```

Each step has pass/fail gates. Failure routes to auto-retry, alternate strategy, or exception queue.

---

## 4. Core Subsystems

### 4.1 Trinity Orchestrator (Meta-Agent)

**Role:** CEO + CTO + PM in one loop — plan, act, measure, replan.

| Component | Technology |
|-----------|------------|
| Planner | Claude (Opus: weekly strategy; Sonnet: hourly ops); structured JSON outputs |
| Executor | Temporal or Inngest — LLM proposes, workflows commit |
| Memory — Episodic | Per-agent incidents, sales, feedback |
| Memory — Semantic | RAG over market research, patterns, competitors |
| Memory — Procedural | Playbooks (e.g. Stripe webhook recovery) |
| Scheduler | Cron + event-driven (sale, error spike, budget 80%) |

**Rules:**
- Never let an LLM alone own money or infrastructure.
- Max steps per run; circuit breaker on stuck loops.
- Weekly “board review” job with frozen KPI snapshot.

### 4.2 Demand Intelligence

**Inputs (automated):**
- Search trends, forums, GitHub issues (respect ToS)
- Marketplace: failed searches, tickets, refunds
- Competitor agent marketplaces
- Internal: margin, churn, satisfaction proxies

**Outputs:**
- Ranked opportunities: problem, ICP, WTP estimate, complexity, risk score
- Kill criteria before build

**Claude tasks:** Synthesize signals → PRD-lite → ROI estimate

### 4.3 Agent Factory

**Pipeline:**
1. Spec — capabilities, tools, data boundaries, pricing, SLA
2. Architecture — template family selection
3. Generate — code, prompts, MCP config, infra manifest
4. Test — unit, integration, agent evals
5. Red-team — jailbreak, injection, exfil, cost explosion
6. Package — semver, changelog, docs, demo sandbox
7. Publish — listing + runtime deployment

**Agent template families:**

| Type | Example | Runtime |
|------|---------|---------|
| Chat copilot | Legal doc summarizer | API + streaming widget |
| Workflow agent | Invoice → accounting | Child workflow (Temporal) |
| Tool agent | Gmail + CRM connector | MCP servers |
| API agent | Headless microservice | Container + API key |
| Scheduled agent | Weekly SEO report | Cron + notifications |
| Multi-agent crew | Research → write → check | Supervisor graph |

**Codegen rules:**
- Max 3 auto-fix loops on test failure, then park
- Canary 5% traffic; rollback on error rate
- SBOM per agent image

### 4.4 Agent Runtime Platform

**Requirements:**
- Strong isolation per tenant (containers / namespaces)
- Secrets vault; per-agent API keys with rotation
- Tool sandbox: allowlisted MCP, egress policies
- Metering: tokens, CPU, external API cost → billing
- Blue/green deploy; instant rollback

**Buyer experience:**
- Subscribe → entitlement → provision &lt;60s
- Shared vs dedicated tiers

### 4.5 Marketplace & Commerce

**Owned marketplace** (core revenue not dependent on third-party agent stores).

**Features:**
- Discovery: categories, search, algorithmic “staff pick”
- Pricing: one-time, subscription, usage-based, freemium
- Licensing: personal / commercial / API resale (template + policy rules)
- Reviews: sentiment, anti-spam, auto public responses
- Affiliates (optional, Phase 4)

**Payments:** Stripe; webhooks → entitlements. Stripe Tax / Quaderno for tax.

**Automated GTM:**
- SEO pages per agent
- Email onboarding drips
- A/B pricing with statistical guardrails
- Retargeting only with valid consent

### 4.6 Policy, Ethics & Safety Engine

**Layers:**
1. Intent classifier (pre-build): block prohibited categories
2. Output filters on all public agents
3. Data: PII minimization, retention TTL, regional residency
4. Optional `ethical_mode` / `sharia_mode`: no deceptive dark patterns, transparent pricing
5. Immutable audit log

**Escalation:** confidence below threshold or novel legal category → exception queue.

### 4.7 Premium UI/UX

**v1 shipped aesthetic:** Light “command center” — off-white canvas (`#F7F6F3`), white surfaces, bronze accent (`#7D6B52`), system UI fonts, subtle shadows.

**Long-term concept (*Observatory*):** optional dark theme with gold/emerald accents, display serif, glass panels — not required for v1 operations.

**Motion:** Framer Motion on select components; respect `prefers-reduced-motion`.

**Screens:**

| Screen | Purpose |
|--------|---------|
| Nexus | Live autonomy loop, $/hr, active builds |
| Fleet | All agents: health, revenue, cost, version |
| Forge | Factory pipeline (spec → test → deploy) |
| Marketplace | Customer storefront (listings, Stripe checkout) |
| Ledger | P&L, unit economics, budget caps |
| Vault | Policies, blocked categories, audit |
| Exceptions | Rare human approve/deny |

**Stack:** Next.js 15 App Router, Tailwind v4, customized shadcn, Framer Motion, optional R3F hero.

---

## 5. Claude Integration

| Concern | Choice |
|---------|--------|
| API | Anthropic Messages API + tool use |
| Long tasks | Claude Agent SDK / batch for factory codegen |
| Structure | JSON schemas + Zod validation; repair loop on reject |
| Cost | Haiku → Sonnet → Opus escalation ladder |
| Context | Prompt caching for stable policies + templates |
| Evals | Golden datasets per template; regression on model updates |
| Fallback | Optional secondary provider for non-critical paths only |

---

## 6. Data Model

```
Opportunity → AgentSpec → AgentVersion → Deployment → Listing → Subscription → UsageRecord → Incident → Playbook
```

**Primary database:** **MongoDB** (document store) — Atlas, self-hosted, or local Docker.

**Why MongoDB for Trinity**

| Fit | Reason |
|-----|--------|
| Agent specs | Nested prompts, tools, MCP config, versions in one document |
| Evolving schemas | Factory output changes often during Phase 1–2 |
| Run history | Orchestrator cycles, opportunities, audit logs as documents |
| Marketplace | Listings embed pricing, entitlements, metadata without heavy joins |
| Speed of iteration | Matches rapid agent creation better than rigid relational migrations early on |

**Also used:** Redis (queues, rate limits) + S3-compatible storage (artifacts, exports).

### 6.1 MongoDB layout

**Phase 1 (current):** Single `trinity_state` document (`_id: "singleton"`) mirrors app state for fast delivery.

**Phase 2+ (target collections):**

| Collection | Purpose |
|------------|---------|
| `agents` | Fleet records, status, metrics |
| `agent_specs` | Prompts, template type, capabilities, semver |
| `agent_versions` | Immutable deploy artifacts |
| `listings` | Marketplace catalog |
| `pipeline_items` | Factory stages |
| `orchestrator_runs` | Autonomy cycle history + opportunities |
| `exceptions` | Human queue |
| `policy_violations` | Vault audit |
| `subscriptions` | Buyer entitlements (Stripe IDs) |
| `usage_records` | Token/cost metering |
| `playbooks` | Procedural memory |

**ODM / driver:** Official `mongodb` Node driver in `@trinity/db`. Mongoose optional later if schemas stabilize.

**Connection:** `MONGODB_URI` + optional `MONGODB_DB_NAME` (default `trinity`).

**Fallback:** If `MONGODB_URI` is unset, Command Center uses in-memory storage (dev/demo).

---

## 7. Security

- Zero trust between agents
- OIDC admin UI; separate customer auth (Clerk/Auth.js)
- mTLS service-to-service
- Secrets: Vault / Doppler
- SBOM per agent image
- Global kill switch (UI + API)

---

## 8. Repository Layout

**Current (v1.0):**

```
trinity/
  docs/                       # Guides + this specification
  apps/
    command-center/           # Next.js 15 — operator UI + all /api routes
  packages/
    shared/                   # Types, metrics
    db/                       # MongoDB singleton state
    guard/                    # Kill switch, budget
    policy-engine/
    ai/                       # Claude planner + chat
    orchestrator/
    factory/                  # Create, pipeline, publish
    commerce/                 # Stripe, entitlements
    autonomy/                 # Autonomy tick
  agents/                     # Reference agent prompts
  scripts/                    # autonomy-worker.ts
  vercel.json                 # Production cron
```

**Planned (spec):** `apps/marketplace` (standalone storefront), `apps/api` gateway, `packages/runtime-sdk`, `infra/`.

---

## 9. Tech Stack

| Layer | Stack |
|-------|--------|
| UI | Next.js 15, Tailwind, shadcn (custom), Framer Motion |
| API | tRPC or GraphQL |
| Workflows | Temporal or Inngest |
| DB | **MongoDB** (`@trinity/db`) |
| Queue | Redis / Upstash |
| Runtime | Fly.io / Railway → K8s at scale |
| AI | Anthropic Claude + embeddings (Royage/Voyage) |
| Payments | Stripe |
| IaC | Pulumi or Terraform |

---

## 10. Scenario Encyclopedia

### 10.1 Product & Engineering

| Scenario | Automated solution |
|----------|-------------------|
| Generated code buggy | Eval suite + sandbox tests; max 3 fix loops then park |
| Demo works, prod fails | Canary 5%; auto-rollback on error rate |
| Prompt injection | Sanitization, tool allowlists, channel separation |
| API cost explosion | Per-agent budget; throttle; notify buyer |
| Dependency CVE | Snyk/Trivy CI; auto-patch minors |
| Model deprecation | ModelRouter abstraction + eval gate before switch |

### 10.2 Market & Revenue

| Scenario | Automated solution |
|----------|-------------------|
| Zero sales 14 days | Price test, rewrite listing, pivot, or retire |
| High churn | Exit survey → root cause → fix or refund policy |
| Refund abuse | Risk score; delayed refund where legal |
| Race to bottom | Floor margin; bundle upsell |

### 10.3 Trust & Abuse

| Scenario | Automated solution |
|----------|-------------------|
| Buyer uses agent for scam | ToS + signals; suspend entitlement |
| Stolen card | Stripe Radar + exception on edge cases |
| Fake reviews | Velocity + fingerprint heuristics |
| DMCA | Takedown workflow + suspension template |

### 10.4 Legal & Compliance

| Scenario | Automated solution |
|----------|-------------------|
| GDPR request | Export/delete pipelines per tenant |
| EU AI Act high-risk | Block or forced disclosure + logging |
| Harmful medical/legal advice | Disclaimers + refusal policies + evals |
| Global tax | Stripe Tax; monthly report artifact |

### 10.5 Infrastructure

| Scenario | Automated solution |
|----------|-------------------|
| Region outage | Multi-AZ; queue backlog; status page |
| DB corruption | PITR backups; quarterly drill scripts |
| DDoS | CDN + per-key rate limits |

### 10.6 Trinity Meta-Failures

| Scenario | Automated solution |
|----------|-------------------|
| Orchestrator stuck | Max steps; circuit breaker; exception queue |
| Bad strategy | Weekly board review with KPI snapshot |
| Runaway creation | Max N agents/week unless revenue threshold met |

### 10.7 Ethics & Mission

| Scenario | Automated solution |
|----------|-------------------|
| Profitable but harmful niche | Policy veto overrides revenue optimizer |
| Dark patterns | Banned in ethical_mode / sharia_mode |
| Optional charity | Configurable % revenue auto-disbursement |

---

## 11. Success Metrics (KPIs Trinity Optimizes)

- Gross margin per agent (revenue − inference − infra − support)
- Time to first sale after opportunity detected
- Mean time to auto-heal incident
- Policy violation rate (target → 0)
- Customer satisfaction (support bot CSAT)
- % runs requiring human exception (minimize over time)

---

## 12. Phased Roadmap

### Phase 0 — Foundation (2–3 weeks)
- Legal entity, Stripe, Anthropic org, domain, ToS/Privacy (templates + one lawyer review)
- Monorepo, CI, staging/prod, observability
- Policy engine v0

### Phase 1 — Command Center + Manual Factory (4–6 weeks)
- Premium Nexus UI
- One agent template end-to-end
- Runtime sandbox + API keys
- Internal marketplace

### Phase 2 — Closed-Loop Autonomy (6–8 weeks)
- Orchestrator + Temporal
- Demand intelligence v1
- Auto eval + deploy + list
- Budget circuit breakers

### Phase 3 — Public Marketplace (4–6 weeks)
- Storefront, payments, entitlements
- Auto support + onboarding
- SEO factory

### Phase 4 — Scale (ongoing)
- Multi-template factory, affiliates, international tax
- Optional third-party creators (Stripe Connect)

**MVP proof:** One vertical agent built, sold, operated fully through Trinity for 30 days without manual ops.

---

## 13. Suggested First Verticals

Pick one low-regret, paid workflow first:
- E-commerce support automation
- Real estate listing + compliance checklist
- Community/org admin assistant (scheduling, announcements)

Generalize after one agent is profitable.

---

## 14. Environment Variables

| Variable | Purpose |
|----------|---------|
| `ANTHROPIC_API_KEY` | Claude API |
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DB_NAME` | Database name (default `trinity`) |
| `REDIS_URL` | Queues |
| `STRIPE_SECRET_KEY` | Payments |
| `STRIPE_WEBHOOK_SECRET` | Webhooks |
| `NEXTAUTH_SECRET` / Clerk keys | Auth |
| `TRINITY_KILL_SWITCH` | Emergency stop |
| `NEXT_PUBLIC_APP_URL` | App base URL for Stripe redirects |

---

## 15. API Surface

Full reference with request/response examples: **[API.md](API.md)**.

Summary of v1 routes:

| Group | Endpoints |
|-------|-----------|
| Orchestrator | `GET/POST /api/orchestrator/*`, `POST /api/cron/tick` |
| Agents | `GET/POST /api/agents`, `POST /api/agents/:id/chat`, `POST /api/agents/:id/publish` |
| Commerce | `POST /api/checkout`, `POST /api/checkout/confirm`, `GET /api/checkout/status`, webhooks, demo complete |
| Public | `GET /api/public/agents/:slug/entitlement`, `POST .../chat` |
| Policy | `POST /api/policy/evaluate` |
| Exceptions | `GET /api/exceptions`, `POST /api/exceptions/:id/resolve` |
| Ops | `POST /api/kill-switch` |

---

## 16. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Platform policy changes | Abstractions; diversified templates |
| Liability | Insurance, ToS, disclaimers, gates |
| Quality at scale | Evals + canaries over volume |
| Cost overruns | Budget circuit breakers per agent |

---

## 17. Document History

| Version | Date | Notes |
|---------|------|-------|
| 0.1.0 | 2026-05-17 | Initial specification |
| 0.2.0 | 2026-05-17 | MongoDB as primary database (replaces Postgres) |
| 0.3.0 | 2026-05-17 | Chat runtime, publish flow, Stripe commerce |
| 1.0.0 | 2026-05-17 | Autonomy tick, customer runtime, entitlements, kill switch, live metrics |
| 1.0.1 | 2026-05-17 | Expanded docs: guides, payments, architecture, API, operations |

---

*Built with intention — technology in service of humankind.*
