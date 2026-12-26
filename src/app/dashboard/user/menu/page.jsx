// ============================================================
// BUYER DASHBOARD — BROWSE LISTINGS  (/dashboard/user/menu)
// Same public /alllisting listing, but rendered inside the buyer
// dashboard layout (sidebar stays visible).
// ============================================================

import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, RefreshCw, ShoppingBag } from "lucide-react";

import MenuGrid from "@/app/components/menu/MenuGrid";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ fetch all approved + active listings ============
async function getMenuItems() {
  try {
    const res = await fetch(`${SERVER_URL}/menu-items`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to load listings. Try again.");

    const data = await res.json();
    return { items: Array.isArray(data) ? data : [], error: "" };
  } catch (err) {
    if (String(err?.message || "").includes("Dynamic server usage")) throw err;

    console.error("Buyer Listings Fetch Error:", err);
    return { items: [], error: err.message || "Could not reach the server" };
  }
}

export default async function BuyerBrowseMenuPage() {
  const { items, error } = await getMenuItems();

  return (
    <div className="mx-auto max-w-7xl">
      {/* ============ PAGE HEADER ============ */}
      <div className="mb-8">
        <p className="flex items-center gap-2 text-sm font-medium text-[#15493A]">
          <ShoppingBag className="h-4 w-4" />
          Buyer Dashboard
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
          Browse Listings
        </h1>

        <p className="mt-2 max-w-2xl text-[#5C6B65]">
          {error
            ? "We couldn't load the listings right now."
            : items.length > 0
              ? `${items.length} ${items.length === 1 ? "listing" : "listings"} available right now — search, filter by category or location, and find your next find.`
              : "Everything our sellers publish shows up right here."}
        </p>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div
          role="alert"
          className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
        >
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
            <AlertTriangle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-lg font-extrabold text-[#14201C]">
            Can&apos;t reach the server
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Please try again in a moment.
          </p>

          <Link
            href="/dashboard/user/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Link>
        </div>
      )}

      {/* ============ LISTING TABS + FILTERS + CARDS ============ */}
      {!error && (
        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-xl border border-[#E3DCD0] bg-[#F7F4EE]"
                />
              ))}
            </div>
          }
        >
          <MenuGrid items={items} />
        </Suspense>
      )}

      {/* ============ EMPTY STATE ============ */}
      {!error && items.length === 0 && (
        <p className="mx-auto mt-10 max-w-md text-center text-sm text-slate-400">
          No listings published yet. Check back soon!
        </p>
      )}
    </div>
  );
}
