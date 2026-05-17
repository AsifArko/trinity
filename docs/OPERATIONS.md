# Operations

Deploying, monitoring, and maintaining Trinity in production.

## Production checklist

- [ ] `MONGODB_URI` — Atlas or managed MongoDB (not ephemeral memory)
- [ ] `ANTHROPIC_API_KEY` — production org limits and billing alerts
- [ ] `STRIPE_SECRET_KEY` — **live** key (`sk_live_...`)
- [ ] `STRIPE_WEBHOOK_SECRET` — live webhook endpoint secret
- [ ] `NEXT_PUBLIC_APP_URL` — `https://your-domain.com` (HTTPS)
- [ ] `CRON_SECRET` — random string; required on `/api/cron/tick`
- [ ] Stripe webhook endpoint configured
- [ ] Kill switch tested from UI
- [ ] Budget cap reviewed in seed/config
- [ ] Operator UI behind auth (v1: add reverse proxy or Clerk before public exposure)

---

## Deploy Command Center

Trinity v1 ships as a single Next.js app.

### Vercel (recommended for MVP)

1. Import repo; set root directory to `apps/command-center` **or** monorepo with build command:
   ```bash
   npm run build -w @trinity/command-center
   ```
2. Set all env vars in Vercel project settings (mirror `.env.example`).
3. `vercel.json` at repo root enables cron:
   ```json
   { "crons": [{ "path": "/api/cron/tick", "schedule": "*/15 * * * *" }] }
   ```
4. Add `CRON_SECRET`; ensure tick route validates it.

### Docker / Railway / Fly

1. Build from `apps/command-center`:
   ```dockerfile
   # Example pattern
   FROM node:20-alpine
   WORKDIR /app
   COPY . .
   RUN npm ci && npm run build -w @trinity/command-center
   CMD ["npm", "run", "start", "-w", "@trinity/command-center"]
   ```
2. Pass env at runtime.
3. Use external cron (e.g. Railway cron, GitHub Actions) to `POST /api/cron/tick` with secret if not on Vercel.

---

## MongoDB

### Local

```bash
docker run -d --name trinity -p 27017:27017 mongo:latest
```

`MONGODB_URI=mongodb://127.0.0.1:27017`

### Atlas

```text
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/trinity
MONGODB_DB_NAME=trinity
```

State is stored as a single document in the configured database (singleton pattern). Plan backups and PITR for production.

---

## Cron & autonomy

| Trigger | Interval | Mechanism |
|---------|----------|-----------|
| Vercel cron | 15 min | `vercel.json` |
| Nexus ticker | ~60 s | Browser open on `/` |
| Worker script | 60 s | `npm run autonomy` |

Worker:

```bash
NEXT_PUBLIC_APP_URL=https://your-domain.com npm run autonomy
```

---

## Stripe webhooks

**Endpoint:** `https://your-domain.com/api/webhooks/stripe`

**Events (minimum):** `checkout.session.completed`

**Local forward:**

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Success-page `/api/checkout/confirm` provides a backup if webhooks are delayed in dev.

---

## Kill switch

| Method | Behavior |
|--------|----------|
| UI button | Persisted in `settings.killSwitch` (MongoDB) |
| `TRINITY_KILL_SWITCH=true` | Env override on boot |

When active: planner, factory, and chat APIs throw or return 503.

---

## Budget circuit breaker

`ledger.budgetRemainingUsd` vs `ledger.budgetCapUsd`. Autonomy tick skips expensive work when budget exhausted. Adjust caps in state or future admin UI.

---

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs build on push. Extend with:

- `npm run typecheck`
- Policy/factory unit tests (when added)
- Secret scanning (never commit `.env.local`)

---

## Logs & observability (Phase 2+)

Not included in v1. Recommended additions:

- Structured logs on API routes (checkout, webhooks, tick)
- Sentry for Next.js errors
- Stripe Dashboard for payment failures
- MongoDB Atlas metrics

---

## Backup & restore

Export singleton state document from MongoDB for disaster recovery. Phase 2+ will split collections for finer-grained backup.

---

## Related

- [Getting started](GETTING_STARTED.md)
- [Payments](PAYMENTS.md)
- [Architecture](ARCHITECTURE.md)
