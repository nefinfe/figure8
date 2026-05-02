# VOSEM (V8) — Telegram Web App Plan

A small dropshipping reselling store for sk8 / archive / streetwear, run as a Telegram WebApp by a single operator in Kazakhstan. This document captures requirements, design, architecture, data model, and a phased implementation roadmap.

---

## 1. Brand Snapshot

- **Name**: V8 / VOSEM (ВОСЕМЬ)
- **Niche**: sk8, archive, streetwear (resell via dropshipping)
- **Audience**: ~200 followers, all in Kazakhstan
- **Operator**: solo, Russian language only
- **Currencies**: KZT primary, RUB and USD as reference-only display (manual FX rate)

### Visual identity (Option F — Hybrid)
- Brutalist tech base + post-Soviet Cyrillic typography + skate-zine sticker accents
- Force brand theme inside Telegram (ignore user TG light/dark)
- Palette: black, off-white, hazard yellow accent
- Typography: big Cyrillic display headlines (Bebas Neue Cyrillic / TT Firs / Druk-style alt) + JetBrains Mono body
- Photography: mixed, scanned/grainy treatment via CSS filters/SVG overlay
- Signature interactions: top **marquee ticker** with announcements; **SOLD stamp** animation on sold-out items

---

## 2. Functional Requirements

### Buyer-facing (locked)
1. Catalog grid with photos, name, price (KZT primary, RUB/USD toggle)
2. Categories: sk8 / archive / streetwear (multi-tag per item)
3. Filters: size, brand, price range
4. Product page: gallery, sizes, description, condition, measurements, brand, ETA banner
5. Cart (multi-item)
6. Checkout: name, phone (required), shipping address, comments, TG @username auto-captured
7. Wishlist / favorites (persisted per Telegram user)
8. Native TG share for items
9. Sold-out / reserved state with SOLD stamp visual
10. Pre-order ETA shown clearly per item
11. Order history page with live status tracking

### Admin-facing (just the operator)
- A1. Add / edit / delete item (photos, all fields, ETA, tags, private source link)
- A2. Toggle item available / sold-out / hidden
- A3. Order list with status updates (Создан → Оплачен → Заказан → В пути → Доставлен)
- A4 (nice-to-have, phase 2): bulk import via CSV or Telegram album

### Out of scope for v1
- In-app payments (manual Kaspi confirmation flow)
- Search bar (catalog stays small)
- In-app push / new-drop notifications
- Reviews, ratings, referrals, blog
- Multi-language (RU only)
- Shipping cost calculator (door-to-door, custom-quoted in DM)

---

## 3. Payment & Order Flow (Option 2 — manual confirmation with status tracking)

```mermaid
flowchart TD
    A[Buyer adds items to cart] --> B[Checkout: name, phone, address, comments]
    B --> C[Order created, status: Создан]
    C --> D[Bot DMs operator with order details]
    D --> E[Operator messages buyer in TG with Kaspi details and shipping cost]
    E --> F[Buyer pays via Kaspi, sends screenshot]
    F --> G[Operator marks Оплачен in admin]
    G --> H[Operator orders from supplier, marks Заказан]
    H --> I[Item ships, operator marks В пути]
    I --> J[Buyer receives, operator marks Доставлен]
    C -.cancel before Заказан.-> X[Cancelled]
```

- Buyer can cancel from order page while status is `Создан` or `Оплачен`.
- Each status change is reflected live in the buyer's order page.
- No automated payment verification in v1.

---

## 4. Tech Stack (locked)

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) + TypeScript | SSR, API routes, mature ecosystem |
| UI | React + Tailwind CSS v4 | Utility-first fits brutalist designs |
| TG SDK | `@telegram-apps/sdk-react` | initData, theme, MainButton, haptics, viewport |
| Bot | `grammy` (TypeScript) | Modern, runs as Vercel webhook |
| DB | PostgreSQL on Supabase | Free tier, hosted, integrated storage |
| ORM | Prisma | Type-safe, easy migrations |
| Image storage | Supabase Storage | Bundled with DB |
| Auth | Telegram WebApp `initData` HMAC verification | Passwordless, native to TG |
| Hosting | Vercel | Free tier, GitHub auto-deploy |
| Fonts | Bebas Neue Cyrillic + JetBrains Mono (free, self-hosted) | Legal, swap to Druk later if licensed |
| Analytics | None for v1 (add Plausible later) | YAGNI |

### Repo
Monorepo. Single Next.js project. Bot lives at `/api/bot/webhook`. Admin pages at `/admin/*` gated by allow-list of TG user IDs.

---

## 5. Architecture

```mermaid
flowchart TD
    User[Telegram User] -->|opens WebApp| TG[Telegram Client]
    TG -->|loads HTTPS| Vercel[Vercel - Next.js App]
    Vercel -->|API routes| API[Next.js API]
    API -->|verify initData HMAC| BotToken[Bot Token Secret]
    API -->|Prisma| DB[(Supabase Postgres)]
    API -->|read/write images| Storage[Supabase Storage]
    User -->|/start| Bot[Telegram Bot grammy]
    Bot -->|webhook POST| Vercel
    API -->|new order alert| Bot
    Bot -->|DM| Admin[Operator Telegram]
    Admin -->|opens admin pages| TG
```

### Auth model
- Every request to `/api/*` includes `initData` from TG WebApp.
- Server verifies HMAC against `BOT_TOKEN`. If valid, extracts `tg_user_id` and uses it as identity.
- `ADMIN_TG_USER_IDS` env var is a comma-separated list. Admin endpoints check membership.

### FX rates
- `settings` table row stores `fx_kzt_to_rub`, `fx_kzt_to_usd`, `updated_at`.
- Admin UI has a single page to edit them. Buyer UI reads them on mount and converts client-side.

---

## 6. Data Model (Prisma sketch)

```prisma
model User {
  id             String   @id @default(cuid())
  tgUserId       BigInt   @unique
  tgUsername     String?
  firstName      String?
  lastName       String?
  phone          String?
  createdAt      DateTime @default(now())
  orders         Order[]
  favorites      Favorite[]
}

model Item {
  id            String      @id @default(cuid())
  slug          String      @unique
  name          String
  brand         String
  description   String?
  conditionTag  String      @default("new") // new | used | vintage
  measurements  String?     // free text
  priceKzt      Int         // in tiyn (1 KZT = 100 tiyn) for safety
  etaText       String      // e.g. "2-3 недели"
  status        ItemStatus  @default(AVAILABLE) // AVAILABLE | SOLD_OUT | HIDDEN
  sourceUrl     String?     // admin-only, never sent to buyers
  categories    Category[]  @relation("ItemCategories")
  sizes         ItemSize[]
  photos        ItemPhoto[]
  tags          String[]    // e.g. ["drop-jan", "rare", "1of1"]
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  orderItems    OrderItem[]
  favorites     Favorite[]
}

enum ItemStatus { AVAILABLE SOLD_OUT HIDDEN }

model Category {
  id    String @id @default(cuid())
  slug  String @unique // sk8 | archive | streetwear
  name  String
  items Item[] @relation("ItemCategories")
}

model ItemSize {
  id     String @id @default(cuid())
  itemId String
  label  String // "S", "M", "EU 42", "10.5"
  available Boolean @default(true)
  item   Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
}

model ItemPhoto {
  id     String @id @default(cuid())
  itemId String
  url    String
  order  Int    @default(0)
  item   Item   @relation(fields: [itemId], references: [id], onDelete: Cascade)
}

model Order {
  id            String       @id @default(cuid())
  shortCode     String       @unique // human-friendly: V8-0042
  userId        String
  user          User         @relation(fields: [userId], references: [id])
  status        OrderStatus  @default(CREATED)
  buyerName     String
  buyerPhone    String
  buyerAddress  String
  buyerComment  String?
  totalKzt      Int
  items         OrderItem[]
  events        OrderEvent[]
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
}

enum OrderStatus { CREATED PAID ORDERED IN_TRANSIT DELIVERED CANCELLED }

model OrderItem {
  id        String @id @default(cuid())
  orderId   String
  itemId    String
  sizeLabel String?
  priceKzt  Int    // snapshot at purchase time
  order     Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)
  item      Item   @relation(fields: [itemId], references: [id])
}

model OrderEvent {
  id        String      @id @default(cuid())
  orderId   String
  status    OrderStatus
  note      String?
  createdAt DateTime    @default(now())
  order     Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model Favorite {
  id      String @id @default(cuid())
  userId  String
  itemId  String
  createdAt DateTime @default(now())
  user    User @relation(fields: [userId], references: [id], onDelete: Cascade)
  item    Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
  @@unique([userId, itemId])
}

model Settings {
  id            String @id @default("singleton")
  fxKztToRub    Float
  fxKztToUsd    Float
  marqueeText   String @default("VOSEM // ВОСЕМЬ")
  contactsText  String
  termsText     String
  updatedAt     DateTime @updatedAt
}
```

Notes:
- Prices stored as integer tiyn (`priceKzt`) to avoid float bugs.
- `OrderItem.priceKzt` snapshots price at checkout so later edits do not retroactively change orders.
- `OrderEvent` log captures every status change with timestamps for the buyer-side timeline.
- `Settings` is a singleton row (`id="singleton"`).

---

## 7. Page / Screen Map

```mermaid
flowchart LR
    Start[/Bot /start/] --> Home
    Home[Home: marquee, hero, latest, categories] --> Catalog
    Home --> Categories
    Catalog[Catalog grid + filters] --> Product
    Categories --> Catalog
    Product[Product page] --> Cart
    Product --> Wishlist
    Cart[Cart] --> Checkout
    Checkout[Checkout form] --> OrderConfirm
    OrderConfirm[Order placed] --> OrderDetail
    Profile[Profile] --> Orders
    Profile --> Wishlist
    Orders[Order history] --> OrderDetail[Order detail with status timeline]
    Profile --> Contacts
    Contacts[Contacts and Terms]

    AdminLogin[Admin gate by TG user id] --> AdminItems
    AdminItems[Admin: items list] --> AdminItemEdit
    AdminItems --> AdminItemNew
    AdminLogin --> AdminOrders
    AdminOrders[Admin: orders list] --> AdminOrderDetail
    AdminLogin --> AdminSettings[Admin: FX rates marquee contacts terms]
```

### Buyer routes
- `/` — home (marquee, hero with VOSEM mark, "Новое" rail, category tiles)
- `/catalog` — grid with filters (size, brand, price)
- `/catalog/[category]` — category-filtered grid
- `/item/[slug]` — product page
- `/cart`
- `/checkout`
- `/orders` — history
- `/orders/[shortCode]` — single order with status timeline
- `/wishlist`
- `/profile` — basic (TG name, saved phone, links to orders/wishlist/contacts)
- `/contacts` — operator @username, terms

### Admin routes (gated)
- `/admin` — dashboard (counts: live items, open orders)
- `/admin/items` — list with quick toggle available/sold/hidden
- `/admin/items/new`
- `/admin/items/[id]`
- `/admin/orders` — list grouped by status
- `/admin/orders/[id]` — detail with status changer + buyer contact links
- `/admin/settings` — FX rates, marquee text, contacts text, terms text

---

## 8. Bot Behavior (minimal)

- `/start` → reply with welcome + WebApp button opening the home page
- `/menu` → same WebApp button
- On new order → DM the operator with: short code, buyer name + TG username (clickable), phone, address, item list with sizes, total, link to admin order page
- On status change to `PAID`/`ORDERED`/`IN_TRANSIT`/`DELIVERED`/`CANCELLED` → DM the buyer in RU with the new status and a link back to their order page

---

## 9. Design System Tokens

```ts
// tailwind theme excerpt
colors: {
  bg: "#0a0a0a",        // near-black
  fg: "#f5f1e8",        // off-white cream
  accent: "#ffe600",    // hazard yellow
  muted: "#7a7a7a",
  danger: "#ff3b30",
  sold: "#ff3b30",
}
fontFamily: {
  display: ['"Bebas Neue Cyrillic"', "system-ui"],
  mono: ['"JetBrains Mono"', "monospace"],
}
```

Component primitives to build:
- `MarqueeTicker` — top-of-app horizontally scrolling text strip
- `SoldStamp` — rotated, semi-transparent red stamp overlay on sold items
- `GrainOverlay` — fixed-position SVG/PNG grain layer with mix-blend-mode
- `StickerBadge` — for tags like NEW, RARE, 1/1 (rotated, slight drop shadow)
- `BrutalistButton` — square, thick black border, no rounding, hover inverts colors
- `PriceTag` — KZT primary, smaller RUB/USD reference with toggle
- `EtaBanner` — accent yellow banner: "Доставка: 2-3 недели"
- `StatusTimeline` — vertical timeline with all 5 stages, current stage highlighted

---

## 10. Phased Roadmap

### Phase 0 — Project setup
- Bootstrap Next.js 15 + TS + Tailwind v4 + ESLint + Prettier
- Configure path aliases
- Set up Supabase project, get connection string
- Set up Prisma, write initial schema, run first migration
- Set up Vercel project, link GitHub, set env vars (`DATABASE_URL`, `BOT_TOKEN`, `ADMIN_TG_USER_IDS`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_STORAGE_BUCKET`)
- Register the Telegram bot with BotFather, get token, configure WebApp URL, set webhook

### Phase 1 — Foundation
- `initData` HMAC verification middleware
- User upsert on first request (tg_user_id, username, names)
- Design system: tokens, fonts loaded, base layout with grain overlay + marquee
- Admin allow-list gating

### Phase 2 — Catalog read path
- Home page (marquee, hero, latest 8 items, category tiles)
- Catalog page with category routing and basic filters (size, brand, price)
- Product page (gallery, sizes, ETA banner, description, measurements, share button)
- Currency toggle (KZT / RUB / USD) with values from `Settings`
- Sold/hidden item handling with SOLD stamp

### Phase 3 — Cart, checkout, orders (buyer)
- Cart state (persisted in DB per user)
- Checkout form with TG MainButton integration
- Order creation API + short code generator
- Order history + order detail with status timeline
- Cancellation while status is CREATED or PAID
- Wishlist add/remove + wishlist page

### Phase 4 — Admin
- Admin dashboard
- Item CRUD with photo uploads to Supabase Storage (drag-reorder, max 8)
- Sizes editor (add/remove labels)
- Status quick-toggle on items list
- Order list grouped by status, status changer with notes
- Settings page (FX rates, marquee text, contacts, terms)

### Phase 5 — Bot integration
- `grammy` webhook at `/api/bot/webhook`
- `/start` and `/menu` commands open the WebApp
- New-order DM to operator with admin link
- Status-change DMs to buyer
- Set webhook on deploy via a one-shot script

### Phase 6 — Polish
- SOLD stamp animation
- Marquee speed/content configurable via settings
- Skeleton loaders for catalog and product pages
- Error states (network, item not found, order not found)
- 404 + 500 pages with brand
- Open Graph meta tags so shared item links look good
- Responsive checks at 320px, 360px, 390px, 430px widths
- Light QA pass on iOS Telegram and Android Telegram
- Seed script with 5-10 sample items so the catalog isn't empty on launch

### Phase 7 — Launch checklist
- Production env vars set
- Webhook pointing to prod URL
- Bot menu button configured to open WebApp
- Backup strategy for Supabase (built-in daily backups on free tier)
- Operator quick-start doc (how to add an item, how to handle an order end-to-end)

---

## 11. Risks and Open Questions

| Risk | Mitigation |
|---|---|
| Free Cyrillic fonts may not match exact Druk/Neue Machina vibe | Start with Bebas Neue Cyrillic, swap when you license a paid display face |
| FX rates go stale and confuse buyers | Show "курс от <date>" next to RUB/USD prices; update routine in admin |
| Vercel free tier limits if traffic spikes from a viral drop | Upgrade to Pro is cheap; Supabase free tier handles ~500MB easily |
| Telegram WebApp sandboxing quirks (viewport, safe areas) | Use official SDK helpers; test on real devices early |
| Buyer disputes with no in-app payment record | Clear terms text + screenshot-attached Kaspi confirmation flow |
| Operator manual workload scales poorly past ~30 orders/week | Phase 2 features (CSV import, order bulk actions) when needed |

### Decisions deferred to later phases
- In-app payments (Telegram Payments / CloudPayments) once volume justifies fees
- Multi-admin support and roles
- Drop announcements to a TG channel via bot
- Search bar (when catalog exceeds ~150 items)
- Analytics (Plausible/Umami)
- English locale toggle

---

## 12. Summary

VOSEM v1 is a tightly scoped, brand-forward Telegram WebApp for a solo operator dropshipping streetwear in Kazakhstan. The plan keeps payment logic out of code (manual Kaspi + status tracking), invests in a distinctive Cyrillic brutalist look that fits the niche, and uses a stack (Next.js + Supabase + grammy on Vercel) that costs ~$0/month at this scale and scales cleanly when the audience grows. The phased roadmap can be executed in order without rework, and every phase ends in a usable, deployable state.
