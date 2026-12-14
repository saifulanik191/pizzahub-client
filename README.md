# 🍕 PizzaHub — Pizza Ordering & Delivery Platform (Client)

PizzaHub is a full-stack, role-based online pizza ordering platform that connects
customers with local pizzerias. Customers browse and search menus, place orders
with a delivery date and address, and track them; vendors manage their restaurant
menu, incoming orders and a Stripe-powered subscription; admins review menu
submissions, manage users and monitor platform transactions.

This repository is the **Next.js frontend**. The REST API lives in the server
repository (links below).

> **Live website:** https://pizzahub-sage.vercel.app
> **Client repository:** https://github.com/saifulanik191/pizzahub-client
> **Server repository:** https://github.com/saifulanik191/pizzahub-server

## Important Features

- **Authentication (Better Auth)** — email + password registration with role
  selection (Vendor / Customer), Google sign-in, and password rules (min 6
  characters, one uppercase, one lowercase). Admin accounts **cannot** be created
  through public registration (enforced with a server-side database hook).
- **Role-based dashboards** — separate Vendor, Customer and Admin dashboards
  with sidebar navigation; the URL-protected routes (`src/proxy.js`) redirect
  unauthenticated users and prevent one role from opening another role's
  dashboard.
- **Public Browse Menu** — search by name, filter by category and location,
  price sorting (asc/desc), loading and empty states, and a Sign-In redirect for
  logged-out visitors.
- **Item details + order form** (`/menu/[id]`) — gallery with multiple images,
  vendor info, and an order form (delivery date, delivery address, special
  message). Vendors can't order their own items and admins can't place orders —
  enforced on the server.
- **Menu approval workflow** — new vendor items are saved as `pending` and only
  appear publicly after an admin approves them; vendors can edit their items and
  pause/activate availability.
- **Order management** — vendors accept/reject only *pending* orders (once);
  customers can cancel only their own pending orders.
- **Stripe subscription (vendor only)** — "Upgrade to Premium" opens a Stripe
  Checkout Session; the payment is verified server-side and by **webhook**, never
  by the success redirect. Free plan allows up to 3 active menu items, Premium is
  unlimited.
- **Admin panel** — overview statistics with charts, user search/role filter,
  menu item review (approve/reject/status/delete) and a read-only transactions
  table.
- **Profile settings** — name and profile image (ImgBB upload) can be edited;
  role and subscription status are read-only and stripped server-side.
- **Polish** — toast notifications (no browser alerts), route-level loading
  states, custom 404 page, error states on every data fetch, Framer Motion
  animations on the homepage, fully responsive layout.

## Technology Stack

**Frontend**

- Next.js 16 (App Router, Turbopack) — plain JavaScript (no TypeScript)
- React 19 + React Compiler
- Tailwind CSS v4 (no config file — CSS-first setup)
- Better Auth (MongoDB adapter + JWT plugin) with Google OAuth
- Framer Motion (homepage animations)
- Recharts (dashboard charts)
- Lucide React + React Icons (icons), react-hot-toast (notifications)
- Stripe (`stripe`, `@stripe/stripe-js`) for vendor subscription checkout

**Backend (separate repo)**

- Express 5, MongoDB (official driver), `jose` JWT verification, Stripe SDK

## Environment Variables

Copy `env-example` to `.env` and fill in the values. **`.env` is git-ignored —
never commit secrets.**

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_URL` | Public base URL of this app (e.g. `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | Better Auth session/JWT secret |
| `MONGODB_URI` | MongoDB connection string (same database the server uses) |
| `NEXT_PUBLIC_SERVER_URL` | Express API base URL (e.g. `http://localhost:8000`) |
| `IMGBB_API_KEY` | ImgBB API key for profile/menu image uploads |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (Google sign-in) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (server-side checkout route) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_PRICE_ID` | Optional — recurring Price ID for the Premium plan |

## Installation & Run Locally

```bash
# 1. Clone and install dependencies
git clone https://github.com/saifulanik191/pizzahub-client.git
cd pizzahub-client
npm install

# 2. Configure environment
cp env-example .env
#    → fill BETTER_AUTH_URL, BETTER_AUTH_SECRET, MONGODB_URI,
#      NEXT_PUBLIC_SERVER_URL, IMGBB_API_KEY, Google + Stripe keys

# 3. Start the API (separate terminal) — see server repository
cd ../pizzahub-server && npm install && npm run dev   # http://localhost:8000

# 4. Start the client
npm run dev                                            # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm run lint` (ESLint).

## Challenge Requirements — how they are implemented

**Advanced search and sorting.**
The Browse Menu keeps three client-side filters — text query (matches item name
*and* description), category tabs, and a location select — plus a sort select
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
and the private item-details page, so a logged-in user is never bounced to the
login page on reload while logged-out visitors are.

**Overall appearance.**
Warm pizza palette (reds `#f12f2b`/`#B92D24`, amber `#FFC107`, cream `#FAF6EE`)
used consistently across marketing pages and dashboards, uniform card grids and
image sizes, a single shared button style, a persistent navbar/footer, and
subtle Framer Motion reveal animations on the homepage sections.

## Project Structure

```
src/
├── proxy.js                 # Route protection (dashboards + item details)
├── app/
│   ├── page.js              # Home (banner, categories, featured, extras)
│   ├── menu/                # Browse Menu + /menu/[id] details + loading
│   ├── login/ signup/       # Better Auth pages
│   ├── dashboard/           # Role-based dashboards (vendor/customer/admin)
│   │   ├── Charts.jsx       # Shared Recharts components
│   │   └── vendor|customer|admin/...
│   ├── api/                 # /api/auth, /api/upload-image, /api/checkout_sessions
│   ├── components/          # Navbar, Footer, home/*, menu/*, motion/*
│   └── lib/                 # auth.js (server), auth-client.js, payment.js, stripe.js
└── success/ cancel/         # Stripe Checkout return pages
```
