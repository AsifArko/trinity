# API reference

HTTP API served by the Command Center (`apps/command-center`). Base URL: `NEXT_PUBLIC_APP_URL` (default `http://localhost:3000`).

All JSON bodies unless noted. Errors return `{ "error": "message" }` with appropriate status codes.

---

## Health & config

### `GET /api/checkout/status`

Payment mode for UI.

**Response**

```json
{
  "mode": "stripe",
  "checkoutHost": "checkout.stripe.com",
  "envLoaded": true
}
```

---

## Orchestrator

### `GET /api/orchestrator/status`

Current autonomy phase, last run metadata.

### `POST /api/orchestrator/run`

Run planner cycle (Claude or demo).

**Response (success)**

```json
{
  "runId": "...",
  "phase": "operate",
  "mode": "claude",
  "summary": "...",
  "opportunities": [...],
  "recommendedAction": "..."
}
```

---

## Agents & factory

### `GET /api/agents`

List all agents in state.

### `POST /api/agents/create`

Create agent via factory (policy + spec + pipeline entry).

**Body**

```json
{
  "name": "Returns Helper",
  "description": "Helps draft refund emails",
  "templateType": "chat"
}
```

**Response**

```json
{
  "agent": { "id": "agt_...", "name": "...", "slug": "...", "status": "building" },
  "pipelineItem": { "id": "pipe_agt_...", "stage": "spec", "progress": 10 }
}
```

### `POST /api/agents/:id/chat`

Operator test chat (no subscription required).

**Body**

```json
{
  "messages": [
    { "role": "user", "content": "Hello" }
  ]
}
```

**Response**

```json
{
  "reply": "...",
  "mode": "claude",
  "agentId": "agt_..."
}
```

### `POST /api/agents/:id/publish`

Publish agent to marketplace (creates/updates listing).

**Response**

```json
{
  "ok": true,
  "listing": { "id": "lst_...", "published": true, "priceUsd": 49 }
}
```

---

## Listings & marketplace

### `GET /api/listings`

Published and draft listings (operator).

### `GET /api/public/listings`

Public catalog (published only).

---

## Commerce

### `POST /api/checkout`

Start checkout.

**Body**

```json
{
  "listingId": "lst_01",
  "customerEmail": "buyer@example.com"
}
```

**Response**

```json
{
  "mode": "stripe",
  "url": "https://checkout.stripe.com/...",
  "sessionId": "cs_..."
}
```

Redirect the browser to `url`.

### `POST /api/checkout/confirm`

Confirm Stripe session after redirect (idempotent).

**Body**

```json
{
  "sessionId": "cs_test_..."
}
```

**Response**

```json
{
  "ok": true,
  "alreadyRecorded": false,
  "subscription": {
    "agentId": "agt_01",
    "customerEmail": "buyer@example.com",
    "listingId": "lst_01",
    "slug": "shopify-returns"
  }
}
```

### `POST /api/marketplace/complete`

Demo checkout only (no Stripe).

**Body**

```json
{
  "listingId": "lst_01",
  "customerEmail": "buyer@example.com",
  "sessionId": "demo_cs_..."
}
```

### `POST /api/webhooks/stripe`

Stripe webhook (raw body + `stripe-signature` header).

Handles `checkout.session.completed` → `recordSubscription`.

---

## Public customer runtime

### `GET /api/public/agents/:slug/entitlement?email=`

Check subscription before chat.

**Response**

```json
{
  "active": true,
  "reason": "ok"
}
```

### `POST /api/public/agents/:slug/chat`

Customer chat (requires entitlement).

**Body**

```json
{
  "email": "buyer@example.com",
  "messages": [
    { "role": "user", "content": "Help with a return" }
  ]
}
```

**Errors**

| Status | Meaning |
|--------|---------|
| 402 | No active subscription |
| 404 | Listing not found / unpublished |
| 503 | Kill switch or missing spec |

---

## Policy & exceptions

### `POST /api/policy/evaluate`

**Body**

```json
{
  "name": "Agent name",
  "description": "What it does",
  "category": "optional"
}
```

### `GET /api/exceptions`

Pending exception queue.

### `POST /api/exceptions/:id/resolve`

**Body**

```json
{
  "decision": "approve",
  "note": "optional"
}
```

---

## Operations

### `POST /api/cron/tick`

Run full autonomy tick. In production, send header:

```text
Authorization: Bearer <CRON_SECRET>
```

(if implemented in route — verify `route.ts` for exact guard)

**Response**

```json
{
  "ok": true,
  "pipelinesProcessed": 1,
  "plannerRan": true
}
```

### `POST /api/kill-switch`

Toggle or read kill switch (persisted in state).

---

## Authentication

v1.0 APIs are **unauthenticated** except optional `CRON_SECRET` on cron. Do not expose Command Center to the public internet without adding auth (planned: Clerk).

Customer routes rely on **email + subscription** for chat, not API keys.
