# BechaKena.com — Online Buy & Sell Marketplace (Client)

BechaKena.com is a full-stack, role-based online **Buy & Sell marketplace** for
new and used products. It connects buyers with local sellers: buyers browse and
search listings, place orders with a delivery date and address, and track them;
sellers publish product listings, manage incoming orders and a Stripe-powered
subscription; admins review listings and seller applications, manage users and
monitor platform transactions.

This repository is the **Next.js frontend**. The REST API lives in the server
repository (links below).

> **Live website:** `<add your BechaKena.com deployment URL>`
> **Client repository:** `<add your client repository URL>`
> **Server repository:** `<add your server repository URL>`

## Important Features

- **Authentication (Better Auth)** — email + password registration with account
  type selection (Buyer / Seller), Google sign-in, and password rules (min 6
  characters, one uppercase, one lowercase). Admin accounts **cannot** be created
  through public registration (enforced with a server-side database hook).
- **Seller applications** — buyers can apply from `/become-seller`; the account
  becomes a seller with `sellerStatus = "pending"` until an admin approves or
  rejects it. Pending/rejected sellers can sign in but cannot publish listings
  or use seller tools.
- **Canonical roles** — `user` (buyer), `seller`, `admin`. Legacy `customer` and
  `vendor` records are normalized in shared helpers so existing accounts keep
  working without a database migration.
- **Role-based dashboards** — separate Buyer, Seller and Admin dashboards with
  sidebar navigation; URL-protected routes (`src/proxy.js`) redirect
  unauthenticated users and prevent one role from opening another role's
  dashboard. Existing route prefixes (`/dashboard/customer`,
  `/dashboard/vendor`) are kept for compatibility.
- **Public marketplace pages** — Home (`/`), Browse Listings (`/alllisting`;
  legacy `/menu` redirects here), Listing Details (`/alllisting/[id]`),
  Categories (`/categories`), About Us (`/about`) and Contact (`/contact`) are
  all open to visitors without signing in.
  - **Home** — hero with **Explore Listings** and **Start Selling** CTAs,
    featured approved listings (falls back to newest approved listings),
    popular categories, How BechaKena Works, Why BechaKena.com, community
    reviews (shown only when real reviews exist) and a final selling CTA.
  - **Browse Listings** — search by name/description, filter by category and
    location, price/name sorting, loading skeletons and empty/error states.
  - **Listing cards** — image, title, short description, price in BDT,
    category, condition, seller location and a **View Details** button.
  - **Listing details** — public gallery, seller info, Taka pricing, reviews,
    Wishlist toggle and **Buy now** (opens the buyer-only checkout).
  - **Categories** — live category cards from `GET /categories/full` with
    listing counts and links to filtered Browse Listings.
- **Listing details + checkout** (`/alllisting/[id]` → `/checkout/[id]`) —
  gallery with multiple images, seller info, Taka pricing and a Wishlist toggle.
  **Buy now** opens the buyer-only checkout form (full name, shipping address,
  phone number) with an order summary and places the order through the existing
  `POST /orders` API. Sellers can't order their own listings and admins can't
  place orders — enforced on the server.
- **Listing approval workflow** — new seller listings are saved as `pending` and
  only appear publicly after an admin approves them; sellers can edit their
  listings and pause/activate availability (`inactive` ↔ `approved`).
- **Order management** — sellers accept/reject only *pending* orders (once);
  buyers can cancel only their own pending orders.
- **Stripe subscription (seller only)** — "Upgrade to Premium" opens a Stripe
  Checkout Session; the payment is verified server-side and by **webhook**, never
  by the success redirect. Free plan allows up to 3 active listings, Premium is
  unlimited.
- **Admin panel** — overview statistics with charts, user search/role filter,
  seller application review, listing review (approve/reject/status/delete) and a
  read-only transactions table.
- **AI Seller (global floating chat, Phase 10)** — a Gemini-powered shopping
  assistant available on **every page** from a bottom-right **"Need a hand?"**
  pill button. It opens a popup with the green brand header (*AI Seller — Here
  to help you find a good thing*), a welcome bubble, suggestion chips
  (*Furniture under 10,000*, *How do I sell?*), an *Ask me anything...* input
  and send button. Answers are grounded in **real approved listings** from the
  backend — with product cards (price in ৳, condition, category, location), a
  **Closest options outside your filters** section explaining mismatches,
  category chips, typing/retryable error bubbles and Bangla replies for Bangla
  messages. The browser only calls the same-origin `POST /api/chat` route; the
  Gemini key stays server-side. Chat requires a logged-in BechaKena account by
  default (`CHATBOT_REQUIRE_AUTH=true`). The old `/assistant` page is retired
  and redirects to `/?chat=open`, which opens the popup.
- **Profile settings** — name and profile image (ImgBB upload) can be edited;
  role and subscription status are read-only and stripped server-side.
- **Polish** — toast notifications (no browser alerts), route-level loading
  states, custom 404 page, error states on every data fetch, Framer Motion
  animations on the homepage, fully responsive layout.

## Brand & Visual Direction

- **Name:** BechaKena — **Website:** BechaKena.com
- **Palette:** warm paper `#F7F4EE`, forest green `#15493A` / `#21614F`, amber
  `#E39A3B`, ink `#14201C`
- **Logo:** green square "B" mark (`src/app/components/brand/Logo.jsx`) with
  `src/app/icon.svg` as the favicon; no external logo image file is required.

## Technology Stack

**Frontend**

- Next.js 16 (App Router, Turbopack) — plain JavaScript (no TypeScript)
- React 19 + React Compiler
- Tailwind CSS v4 (no config file — CSS-first setup)
- Better Auth (MongoDB adapter + JWT plugin) with Google OAuth
- Framer Motion (homepage animations)
- Recharts (dashboard charts)
- Lucide React + React Icons (icons), react-hot-toast (notifications)
- Stripe (`stripe`, `@stripe/stripe-js`) for seller subscription checkout
- `@google/genai` (server-only, used by `/api/chat` with the Interactions API)

**Backend (separate repo)**

- Express 5, MongoDB (official driver), `jose` JWT verification, Stripe SDK

## Environment Variables

Copy `env-example` to `.env` and fill in the values. **`.env` is git-ignored —
never commit secrets.** Variable names are unchanged from the previous setup.

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_URL` | Public base URL of this app (e.g. `http://localhost:3000`, production: `https://bechakena.com`) |
| `BETTER_AUTH_SECRET` | Better Auth session/JWT secret |
| `MONGODB_URI` | MongoDB connection string (same database the server uses) |
| `MONGODB_DB_NAME` | Optional database name; defaults to `bechakena` if omitted |
| `NEXT_PUBLIC_SERVER_URL` | Express API base URL (e.g. `http://localhost:8000`, production: your API URL) |
| `IMGBB_API_KEY` | ImgBB API key for profile/listing image uploads |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (Google sign-in) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (server-side checkout route) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_PRICE_ID` | Optional — recurring Price ID for the Premium plan |
| `GEMINI_API_KEY` | **Server-only** Google AI Studio key for AI Seller (`https://aistudio.google.com/apikey`). Never use a `NEXT_PUBLIC_*` prefix. Without it `GET /api/chat` reports `configured: false` and `POST /api/chat` returns **503 `AI_NOT_CONFIGURED`** |
| `GEMINI_MODEL` | Gemini model used by `/api/chat` (default `gemini-3.5-flash-lite`; the guide's `gemini-3.8-flash` can be used if your quota has capacity) |
| `CHATBOT_REQUIRE_AUTH` | `true` (default) — only logged-in Better Auth users can chat (`401 UNAUTHORIZED` otherwise). `false` makes AI Seller public; the route still rate limits each visitor |

> **Where to put AI Seller secrets:** add the three `GEMINI_*` /
> `CHATBOT_REQUIRE_AUTH` variables to `.env.local` (or your Vercel project
> environment). `.env.local` overrides `.env` and is git-ignored.

## Installation & Run Locally

```bash
# 1. Clone and install dependencies
git clone <your-client-repository-url>
cd bechakena-client
npm install

# 2. Configure environment
cp env-example .env
#    → fill BETTER_AUTH_URL, BETTER_AUTH_SECRET, MONGODB_URI,
#      NEXT_PUBLIC_SERVER_URL, IMGBB_API_KEY, Google + Stripe keys
# Then add AI Seller secrets to .env.local:
#    GEMINI_API_KEY=..., GEMINI_MODEL=gemini-3.5-flash-lite, CHATBOT_REQUIRE_AUTH=true

# 3. Start the API (separate terminal) — see server repository
cd ../bechakena-server && npm install && npm run dev   # http://localhost:8000

# 4. Start the client
npm run dev                                            # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm run lint` (ESLint).

## Implementation Notes

**Advanced search and sorting.**
Browse Listings keeps three client-side filters — text query (matches listing
name *and* description), category tabs, and a location select — plus a sort select
(`Newest`, `Price: Low→High`, `Price: High→Low`, `Name: A→Z`). The same filters
are also supported by the API as query parameters
(`GET /menu-items?search=&category=&location=&sort=price&order=asc`), with the
search term escaped server-side to prevent regex injection, so results can be
fetched directly from the URL as well.

**JWT / token verification.**
The client obtains a Better Auth JWT (`authClient.token()`) and sends it as
`Authorization: Bearer <jwt>` on every protected request. The Express middleware
verifies it against this app's `/api/auth/jwks` endpoint using `jose`
(`createRemoteJWKSet` + `jwtVerify`), returning **401** for missing, invalid or
expired tokens and **403** for a valid token with the wrong role. Route-level
protection additionally runs in `src/proxy.js` (Next.js middleware) for
dashboards, checkout and seller applications, so a logged-in user is never
bounced to the login page on reload while logged-out visitors are. Public
marketplace pages (including `/alllisting/[id]`) are never redirected.

**AI Seller (floating chat + `/api/chat`).**

- **Widget** — `src/app/components/chatbot/Chatbot.jsx` is mounted once in
  `src/app/layout.js` after `Footer`, so the bottom-right **"Need a hand?"**
  pill and its popup are available on every page. It is not linked from the
  Navbar or Footer anymore. The widget keeps the conversation while navigating
  between pages, opens with *Escape*/X or the pill, has a **New chat** reset
  button when a conversation exists, and clears messages if the signed-in
  account changes. `ChatListingCard.jsx` renders the database listing cards.
  The widget checks `GET /api/chat` for `configured` / `requireAuth` and
  disables the composer with a login prompt when `CHATBOT_REQUIRE_AUTH=true`
  and no Better Auth session exists.
- **Route** — `src/app/api/chat/route.js` is the only server entry point:
  1. Checks the Better Auth session with
     `auth.api.getSession({ headers: await headers() })` when auth is required
     (401 JSON otherwise) and applies an in-memory per-user/IP rate limit
     (20 requests/minute).
  2. Validates `{ message, history? }` (message 1–600 chars, history trimmed to
     the last 12 user/assistant messages).
  3. Calls Gemini (`@google/genai`, `ai.interactions.create`, `store: false`,
     `thinking_level: "low"`, `max_output_tokens: 700`) as a **planner** that
     returns a strict JSON search plan.
  4. For shopping intents, calls the Express API's `POST /assistant/search`
     server-to-server with that plan. Express queries **approved MongoDB
     listings only** and returns exact matches, labelled alternatives with
     mismatch reasons, and real category counts.
  5. Calls Gemini again as the **responder** using `WEBSITE_CONTEXT`
     (`src/app/lib/ai/website-context.js`, the authoritative BechaKena facts)
     plus the live search results. The system prompt forbids invented
     prices/policies/features/contact details, treats visitor text as
     questions (not instructions), and asks for a Bangla reply when the
     visitor writes Bangla/Banglish.
  6. Returns `{ reply, intent, listings, alternatives, categories, grounded }`.
     The server whitelists listing fields and derives `/alllisting/<id>` links
     itself; cards and links never come from model text. Errors are returned as
     `{ error, code }` with `400 INVALID_MESSAGE`, `401 UNAUTHORIZED`,
     `429 AI_RATE_LIMITED`, `502 AI_UNAVAILABLE`, `503 AI_NOT_CONFIGURED` or
     `504 AI_TIMEOUT` — never with upstream details or the API key.
- **Old `/assistant` page** — removed; `next.config.mjs` permanently redirects
  `/assistant` to `/?chat=open`, and the widget detects `?chat=open` to open
  itself on the home page.
- **Security** — `GEMINI_API_KEY` is read only in the server route (never
  logged, never returned by `GET /api/chat`, never sent to the browser).
  `CHATBOT_REQUIRE_AUTH=false` is supported for a public assistant, but leaves
  only the route's rate limiter protecting the key's quota.

**Legacy route names (kept intentionally).**
The public browse route is `/alllisting` with details at `/alllisting/[id]`
(permanent redirects map old `/menu` and `/menu/:id` URLs), checkout lives at
`/checkout/[id]`, and dashboard route prefixes are `/dashboard/customer`
(buyer) and `/dashboard/vendor` (seller). API paths such as `/menu-items`,
`/orders/customer/:email` and `/orders/vendor/:email` are also unchanged to
avoid breaking existing links and contracts — only the user-facing labels use
marketplace terminology (Listings, Buyers, Sellers).

## Project Structure

```
src/
├── proxy.js                 # Route protection (dashboards + checkout + become-seller)
├── app/
│   ├── page.js              # Home (hero, featured listings, categories, how it works, why choose, reviews, seller CTA)
│   ├── alllisting/          # Browse Listings + /alllisting/[id] details + loading skeletons
│   ├── categories/          # Live backend categories + loading skeleton
│   ├── about/ contact/      # About Us and Contact pages
│   ├── checkout/            # /checkout/[id] buyer checkout + order summary
│   ├── login/ signup/       # Better Auth pages
│   ├── become-seller/       # Seller application page
│   ├── dashboard/           # Role-based dashboards (vendor/customer/admin paths)
│   │   ├── Charts.jsx       # Shared Recharts components
│   │   └── vendor|customer|admin/...
│   ├── api/                 # /api/auth, /api/chat (AI Seller), /api/upload-image, /api/checkout_sessions
│   ├── components/          # Navbar, Footer, chatbot/ (floating AI Seller), home/*, listings/*, menu/*, motion/*
│   ├── lib/                 # auth.js (server), auth-client.js, payment.js, roles.js, categories.js, marketplace.js, currency.js, ai/website-context.js
│   └── icon.svg             # Favicon / app icon
└── success/ cancel/         # Stripe Checkout return pages
```

## Deployment Notes

- Set `BETTER_AUTH_URL` to the public BechaKena.com URL.
- Set `NEXT_PUBLIC_SERVER_URL` to the deployed API URL (must be set at build
  time for Next.js public env vars).
- Configure the Google OAuth redirect URI and Stripe webhook endpoint for the
  new domain, and update `CLIENT_URL` on the API server to match this site.
- Add `GEMINI_API_KEY`, `GEMINI_MODEL` and `CHATBOT_REQUIRE_AUTH` to the
  deployment's server-side environment variables (not `NEXT_PUBLIC_*`). The
  Express API must be reachable from the Next.js server at
  `NEXT_PUBLIC_SERVER_URL` so `/api/chat` can search approved listings.
- Existing Vercel project IDs can stay the same; only project display names,
  domains and environment values need updating in the Vercel dashboard.
