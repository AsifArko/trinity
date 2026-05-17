# Payments & Stripe

How Trinity charges customers, records subscriptions, and unlocks agent access.

## Overview

| Piece | Technology |
|-------|------------|
| Checkout | **Stripe Hosted Checkout** (`checkout.stripe.com`) |
| Billing | Monthly subscription or one-time (per listing `billing` field) |
| Identity | Customer **email** (no separate login in v1) |
| Entitlement | `subscriptions[]` in Trinity state, keyed by `email + agentId` |
| Revenue | Reflected in **Ledger** and per-agent metrics |

Trinity does **not** embed card fields in the app (PCI + security). Customers briefly leave your site for Stripe, then return to `/marketplace/success`.

---

## Flow diagram

```
Marketplace listing
    │
    ├─ Customer enters email
    ├─ Subscribe → confirmation dialog
    │
    ▼
POST /api/checkout
    │
    ├─ STRIPE_SECRET_KEY set? ──No──► Demo URL → /marketplace/success?demo=1&...
    │
    └─ Yes ──► Stripe Checkout Session (customer_email prefilled)
                    │
                    ▼
              Customer pays on Stripe
                    │
                    ▼
              Redirect /marketplace/success?session_id=cs_...
                    │
                    ▼
              POST /api/checkout/confirm  (or webhook)
                    │
                    ▼
              recordSubscription() in state
                    │
                    ▼
              /use/{slug} + same email → chat allowed
```

---

## Demo mode vs Stripe mode

| Mode | When | Checkout behavior |
|------|------|-------------------|
| **Stripe** | `STRIPE_SECRET_KEY` loaded in server env | Redirect to `checkout.stripe.com` |
| **Demo** | No secret key | Skip payment; instant success URL with query params |

Check mode:

```bash
curl http://localhost:3000/api/checkout/status
```

---

## Email as subscription key

1. Email is sent to Stripe as `customer_email` on the Checkout Session.
2. On success, Trinity stores:

   ```text
   subscription: { customerEmail, agentId, listingId, stripeSessionId, status }
   ```

3. Public chat `POST /api/public/agents/{slug}/chat` requires:

   ```text
   hasActiveEntitlement(state, email, agentId) === true
   ```

4. Customer must enter the **same email** on `/use/{slug}`.

**Case:** emails are normalized to lowercase for matching.

---

## API endpoints (commerce)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/checkout` | Create session; body: `{ listingId, customerEmail }` |
| `POST` | `/api/checkout/confirm` | After Stripe return; body: `{ sessionId }` |
| `GET` | `/api/checkout/status` | `{ mode, envLoaded }` |
| `POST` | `/api/marketplace/complete` | Demo-only completion |
| `POST` | `/api/webhooks/stripe` | Stripe `checkout.session.completed` |
| `GET` | `/api/public/agents/{slug}/entitlement?email=` | Check access before chat |

---

## Local development

### 1. Stripe test keys

1. [Dashboard → API keys (Test)](https://dashboard.stripe.com/test/apikeys)
2. Copy **Secret key** → `STRIPE_SECRET_KEY` in `trinity/.env.local`
3. Restart `npm run dev`

### 2. Test card

```text
4242 4242 4242 4242
Any future expiry · any CVC · any ZIP
```

### 3. Webhooks (optional locally)

Success-page confirmation works **without** webhooks. For webhook-driven updates:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy `whsec_...` → `STRIPE_WEBHOOK_SECRET` → restart dev server.

If CLI shows **expired API key**, run `stripe login` again — CLI auth is separate from `.env.local`.

### 4. Verify subscription

1. Subscribe on Marketplace.
2. Success page should show **Open agent**.
3. `/use/{slug}` → enter email → **Access granted**.

`GET /api/public/agents/shopify-returns/entitlement?email=you@test.com` should return `{ "active": true }`.

---

## Production

1. Use **live** Stripe keys in production env (not test).
2. Set `NEXT_PUBLIC_APP_URL` to your public HTTPS origin.
3. Stripe Dashboard → Webhooks → endpoint:
   ```text
   https://your-domain.com/api/webhooks/stripe
   ```
   Events: `checkout.session.completed` (minimum).
4. Set `STRIPE_WEBHOOK_SECRET` to the endpoint signing secret.
5. Success URL still calls `/api/checkout/confirm` as backup.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Dialog says Demo mode | Env not loaded | Root `.env.local` + symlink; restart dev |
| Subscribe does nothing | JS error / blocked redirect | Check console; allow popups |
| Success but no chat access | Email mismatch or confirm failed | Same email; check Network tab on confirm |
| `stripe listen` 401 | Expired CLI credentials | `stripe login` |
| Webhook 400 | Wrong `whsec` | Match listen output to env |

---

## Ledger impact

On subscription record, Trinity:

- Increments agent `revenueUsd` by listing price
- Adds estimated cost (~15% of price for demo accounting)
- Updates `ledger.revenueMtdUsd` and margin fields
- Increments `activeUsers` on the agent

See [User guide — Ledger](USER_GUIDE.md#ledger-ledger).
