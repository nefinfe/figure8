# VOSEM // ВОСЕМЬ — V8 store

Telegram WebApp for a small dropshipping reselling shop based in Kazakhstan.
SK8 / ARCHIVE / STREETWEAR.

Stack: **Next.js 14 + TypeScript + Tailwind + Prisma + Postgres + grammy**.
Designed to run on Vercel + Supabase free tier.

> The full product plan lives at [`plans/vosem-v8-telegram-web-app-plan.md`](plans/vosem-v8-telegram-web-app-plan.md).

---

## Features

- Brutalist + post-Soviet Cyrillic + skate-zine aesthetic (B&W + hazard yellow)
- Marquee ticker, grain overlay, SOLD stamp, sticker badges
- Catalog with categories (sk8 / archive / streetwear) + filters (size / brand / price)
- Multi-currency price display: KZT primary, RUB and USD reference (manual FX)
- Product page with photo gallery, sizes, ETA banner, share via Telegram
- Cart (per-device localStorage), checkout with door-to-door address form
- Order tracking with 5-stage timeline (Создан → Оплачен → Заказан → В пути → Доставлен)
- Wishlist (favorites), per-user
- Telegram WebApp integration: initData auth, MainButton, BackButton, haptics, theme
- Admin panel (gated by Telegram user ID): items CRUD, status toggle, orders, settings
- Bot DMs operator on new orders, DMs buyer on status changes
- Manual Kaspi flow: order is created in app, you confirm payment in DM and update status

---

## Local development

### 1. Clone and install

```bash
git clone https://github.com/nefinfe/figure8.git vosem
cd vosem
npm install
```

### 2. Start a local Postgres (optional, fastest path)

If you don't have a Postgres lying around, the bundled `docker-compose.yml` spins one up:

```bash
docker compose up -d
```

This exposes `postgresql://vosem:vosem@localhost:5432/vosem`.

### 3. Create `.env.local`

Copy `.env.example` to `.env.local` and fill:

```env
DATABASE_URL="postgresql://vosem:vosem@localhost:5432/vosem"   # docker compose
# or your Supabase / Neon URL
BOT_TOKEN=""                              # from @BotFather (skip if just looking)
ADMIN_TG_USER_IDS=""                      # comma-separated, e.g. "123456789"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
TG_WEBHOOK_SECRET="any-random-string"
DEV_BYPASS_TG_AUTH="1"                    # only for local dev outside Telegram
```

`DEV_BYPASS_TG_AUTH=1` lets you browse the app in a regular browser
(treated as a fake admin user). **Never enable in production.**

### 3. Run migrations and seed

```bash
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Start the dev server

```bash
npm run dev
# open http://localhost:3000
```

---

## Deploying

### Database

Create a Postgres instance (Supabase, Neon, or your own) and put its URL into `DATABASE_URL`.
Run migrations from your machine or in a CI step:

```bash
DATABASE_URL=... npx prisma migrate deploy
DATABASE_URL=... npm run db:seed   # optional: sample items
```

### Vercel

1. Import the repo into Vercel.
2. Set environment variables in Project Settings → Environment Variables:
   - `DATABASE_URL`
   - `BOT_TOKEN`
   - `ADMIN_TG_USER_IDS`
   - `NEXT_PUBLIC_APP_URL` (your prod URL, no trailing slash, e.g. `https://vosem.vercel.app`)
   - `TG_WEBHOOK_SECRET`
   - **Do not set** `DEV_BYPASS_TG_AUTH`.
3. Deploy. The `postinstall` script runs `prisma generate` automatically.

### Telegram bot

1. Create a bot with [@BotFather](https://t.me/BotFather), get `BOT_TOKEN`.
2. Set the WebApp URL: `/setmenubutton` → choose bot → button text `Магазин` → URL = your prod URL.
3. Register the webhook from your machine (after deploy):

```bash
NEXT_PUBLIC_APP_URL=https://your-domain BOT_TOKEN=... TG_WEBHOOK_SECRET=... \
npm run bot:set-webhook

# verify
NEXT_PUBLIC_APP_URL=https://your-domain BOT_TOKEN=... \
npx tsx scripts/set-webhook.ts --info
```

### Admin access

Find your Telegram numeric user ID (e.g. via [@userinfobot](https://t.me/userinfobot))
and add it to `ADMIN_TG_USER_IDS`. Open the WebApp through Telegram and tap the
**Я** tab — the **Админ-панель** link will appear.

---

## Adding items

In production, the easiest way to add product photos is:

1. Upload to a free image host that gives you direct URLs (Telegraph, ImgBB, Imgur, etc.).
2. In `/admin/items/new`, paste the URL into a photo slot. Up to 8 photos per item.

Long term you can swap the URL-paste flow for direct upload to Supabase Storage —
the data model already stores photo URLs so this is a drop-in replacement.

---

## Project structure

```
src/
  app/                       Next.js App Router
    page.tsx                 Home (marquee, hero, categories, latest)
    catalog/                 Catalog grid + category filter
    item/[slug]/             Product page
    cart/                    Cart (client, localStorage)
    checkout/                Checkout form + POST /api/orders
    orders/                  Buyer order history + detail with timeline
    wishlist/                Favorites
    profile/                 Profile + entry to admin if allowed
    contacts/                Contacts + terms
    admin/                   Admin panel (gated by ADMIN_TG_USER_IDS)
      items/...              CRUD + status toggle
      orders/...             Status changer
      settings/              FX rates, marquee, contacts, terms
    api/                     Route handlers (orders, favorites, admin, bot webhook)
  components/                Reusable client components
  lib/
    db.ts                    Prisma singleton
    telegram.ts              initData HMAC verification
    auth.ts                  Server-side session (RSC)
    api-auth.ts              Server-side session (route handlers)
    bot.ts                   tgSendMessage + admin/buyer notifications
    format.ts                Currency conversion, status labels, slugify
    settings.ts              Settings DTO
    queries.ts               Catalog query helpers
    item-mutations.ts        createItem / updateItem with categories/sizes/photos
    item-schema.ts           Zod schemas for item input
    api-client.ts            Browser fetch helper that sends initData header
prisma/
  schema.prisma              Postgres schema
  seed.ts                    Sample items + categories + settings singleton
scripts/
  set-webhook.ts             Register / inspect / delete TG webhook
plans/
  vosem-v8-telegram-web-app-plan.md   Original product plan
```

---

## Telegram WebApp notes

- The app is meant to be opened **inside Telegram**. In a regular browser the
  initData verification will fail and pages show empty/auth states.
- During local development, set `DEV_BYPASS_TG_AUTH=1` to browse outside Telegram
  as a fake admin user.
- `MainButton` is wired up on the product page (Add to Cart / Checkout),
  cart page (Checkout), and checkout (Submit). `BackButton` is enabled on
  product / order / contacts pages.
- Theme is forced to brand (B&W + hazard yellow), independent of the user's
  Telegram theme — that's intentional.

---

## Operator quick-start

1. **Add an item**: Профиль → Админ-панель → ITEMS → + НОВЫЙ. Fill name, brand,
   price (in tenge), category, sizes, paste 1–8 photo URLs, save.
2. **Customer places an order**: you receive a DM with full order details and
   a link to the admin order page.
3. **Confirm payment**: DM customer with Kaspi details, ask for screenshot, then
   open the admin order page and tap **ОПЛАЧЕН** (with optional note).
4. **Order from supplier**, then mark **ЗАКАЗАН**.
5. **Item ships**, mark **В ПУТИ**, then **ДОСТАВЛЕН** when delivered.
6. Each status change automatically DMs the buyer in Russian.

---

## License

Private project. All rights reserved.
