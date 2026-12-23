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
- **Public Browse Listings** (`/menu` — route kept for API/URL compatibility) —
  search by name/description, filter by category and location, price/name
  sorting, loading and empty states, and a Sign-In redirect for logged-out
  visitors.
- **Listing details + order form** (`/menu/[id]`) — gallery with multiple images,
  seller info, and an order form (delivery date, delivery address, special
  message). Sellers can't order their own listings and admins can't place
  orders — enforced on the server.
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
protection additionally runs in `src/proxy.js` (Next.js middleware) for dashboards
and the private listing-details page, so a logged-in user is never bounced to the
login page on reload while logged-out visitors are.

**Legacy route names (kept intentionally).**
The public browse route is `/menu` with details at `/menu/[id]`, and dashboard
route prefixes are `/dashboard/customer` (buyer) and `/dashboard/vendor`
(seller). API paths such as `/menu-items`, `/orders/customer/:email` and
`/orders/vendor/:email` are also unchanged to avoid breaking existing links and
contracts — only the user-facing labels use marketplace terminology
(Listings, Buyers, Sellers).

## Project Structure

```
src/
├── proxy.js                 # Route protection (dashboards + listing details)
├── app/
│   ├── page.js              # Home (hero, categories, featured listings, extras)
│   ├── menu/                # Browse Listings + /menu/[id] details + loading
│   ├── login/ signup/       # Better Auth pages
│   ├── become-seller/       # Seller application page
│   ├── dashboard/           # Role-based dashboards (vendor/customer/admin paths)
│   │   ├── Charts.jsx       # Shared Recharts components
│   │   └── vendor|customer|admin/...
│   ├── api/                 # /api/auth, /api/upload-image, /api/checkout_sessions
│   ├── components/          # Navbar, Footer, home/*, menu/*, motion/*
│   ├── lib/                 # auth.js (server), auth-client.js, payment.js, roles.js, categories.js
│   └── icon.svg             # Favicon / app icon
└── success/ cancel/         # Stripe Checkout return pages
```

## Deployment Notes

- Set `BETTER_AUTH_URL` to the public BechaKena.com URL.
- Set `NEXT_PUBLIC_SERVER_URL` to the deployed API URL (must be set at build
  time for Next.js public env vars).
- Configure the Google OAuth redirect URI and Stripe webhook endpoint for the
  new domain, and update `CLIENT_URL` on the API server to match this site.
- Existing Vercel project IDs can stay the same; only project display names,
  domains and environment values need updating in the Vercel dashboard.
