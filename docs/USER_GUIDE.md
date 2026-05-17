# User guide

How to use Trinity as an **operator** (building and selling agents) and as a **customer** (subscribing and chatting).

## Mental model

Trinity is **your** AI agent business in a box:

```
Ideas (Forge) → Build (pipeline) → Test (Fleet) → Sell (Marketplace) → Use (/use/slug)
                      ↑
                 Nexus (automation overview)
                      ↓
                 Ledger (money in/out)
```

You own the marketplace. Only agents you **publish** appear for sale.

---

## Command Center pages

### Nexus (`/`)

- **Dashboard:** revenue/hour estimate, margin, active agents, pipeline count.
- **Autonomy loop:** current phase (Observe → … → Operate).
- **Run cycle:** triggers Claude planner — opportunities + recommended action.
- **Autonomy ticker:** while this page is open, `/api/cron/tick` runs about every 60s.

Use Nexus to see whether the system is moving without clicking through every page.

### Forge (`/forge`)

**Purpose:** Create new agents.

1. Enter **name** and **description** (what problem it solves).
2. Click **Create via factory**.
3. Policy engine approves or blocks the idea.
4. Agent enters the **pipeline** (six stages on the right).

**Pipeline stages:** Specification → Generate → Test → Red team → Package → Publish.

Stages advance automatically when:
- Nexus is open (ticker), or
- Cron/worker calls `/api/cron/tick`, or
- You wait for scheduled cron in production.

When pipeline completes, open the agent in **Fleet** to test and publish manually.

### Fleet (`/fleet`)

**Purpose:** Manage all agents.

| Action | Where |
|--------|--------|
| List agents | Table: status, revenue, margin, health |
| Test chat | Click agent → chat panel (operator mode) |
| Publish | **Publish to marketplace** (if not listed) |
| Metrics | Revenue, health, version on detail page |

Operator chat does **not** require a subscription — you are the owner.

### Marketplace (`/marketplace`)

**Purpose:** Your **customer storefront**.

- Only **published** listings appear as buyable cards.
- Customers enter email → **Subscribe** → Stripe Checkout (external page).
- **Unpublished drafts** section shows listings waiting for Fleet publish.

This is not a third-party app store — it is Trinity’s built-in catalog for your agents.

### Ledger (`/ledger`)

**Purpose:** Unit economics.

- **Revenue MTD** — from subscriptions (and demo completions).
- **Costs MTD** — attributed inference/factory spend.
- **Margin** — revenue minus cost per agent and fleet-wide.
- **Budget meter** — autonomy spend cap; kill switch stops AI when exhausted.

### Vault (`/vault`)

**Purpose:** Test policy before building.

Paste an agent idea; see allow/deny, violations, warnings, confidence.

### Exceptions (`/exceptions`)

**Purpose:** Human queue for low-confidence policy or operational edge cases.

Approve or deny escalations when automation is unsure.

### Help (`/help`)

In-app documentation: payments, selling path, every page, Stripe locally, FAQ.

---

## Selling an agent (operator checklist)

1. **Forge** — Create agent with clear, harmless business use case.
2. **Wait** — Pipeline advances (or use Nexus to speed ticks).
3. **Fleet** — Open agent → **chat until useful**.
4. **Publish** — Sets listing price and `published: true`.
5. **Marketplace** — Confirm listing is live.
6. **Share** — `https://your-domain/marketplace` and `/use/{slug}`.
7. **Ledger** — Watch revenue after first subscription.

---

## Customer journey

### Subscribe

1. Go to **Marketplace**.
2. Choose a listing.
3. Enter **email** (this becomes the subscription key).
4. **Subscribe** → dialog explains Stripe vs demo.
5. Pay on **checkout.stripe.com** (test card in dev).
6. Land on **success page** — subscription recorded.

### Chat

1. Open **`/use/{slug}`** (linked from success page or Marketplace).
2. **Step 1 — Subscription email:** same email as checkout.
3. Wait for **Access granted**.
4. Send messages in the chat panel.

There is no separate password — email + active subscription = access.

---

## Kill switch

Top-right on operator pages. Stops all AI operations (planner, factory, chat) when enabled. Persisted in MongoDB when configured.

Env fallback: `TRINITY_KILL_SWITCH=true`.

---

## Autonomy (what runs without you)

Each **tick** (`POST /api/cron/tick`) can:

- Advance factory pipeline items one stage
- Auto-publish agents that reach 100% on publish stage
- Run orchestrator planner cycle
- Optionally auto-create agents from top opportunity (`TRINITY_AUTO_CREATE_AGENTS`)

Guard checks: kill switch off, budget remaining.

---

## Common mistakes

| Mistake | Result |
|---------|--------|
| Expecting chat on `/use/...` without subscribing | "Subscription required" |
| Different email at checkout vs runtime | Access denied |
| Publishing skipped | Marketplace empty for that agent |
| Old Fleet URL after restart (memory mode) | Agent not found |
| Assuming checkout is inside Trinity | Redirect to Stripe is correct |

See [Payments & Stripe](PAYMENTS.md) for checkout details.
