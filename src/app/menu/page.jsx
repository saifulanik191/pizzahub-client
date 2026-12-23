// ============================================================
// BROWSE LISTINGS PAGE — BECHAKENA.COM
// Server-fetches the existing public /menu-items endpoint and
// delegates tabs, search, filters and cards to MenuGrid.
// If the API server (localhost:8000) is offline, a friendly
// error state is shown instead of crashing.
// ============================================================

import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, RefreshCw, Search } from "lucide-react";

import MenuGrid from "../components/menu/MenuGrid";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

async function getMenuItems() {
  try {
    const res = await fetch(`${SERVER_URL}/menu-items`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to load listings. Try again.");

    const data = await res.json();
    return { items: Array.isArray(data) ? data : [], error: "" };
  } catch (err) {
    // Re-throw Next's dynamic-render signal so the page is not cached at build.
    if (String(err?.message || "").includes("Dynamic server usage")) throw err;

    console.error("Listings Fetch Error:", err);
    return { items: [], error: err.message || "Could not reach the server" };
  }
}

export default async function MenuListingPage() {
  const { items, error } = await getMenuItems();

  return (
    <div className="min-h-screen bg-paper py-10 text-ink sm:py-14">
      {/* ============ PAGE HEADER ============ */}
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">
            <Search aria-hidden="true" className="h-3.5 w-3.5" />
            Browse listings
          </p>

          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-5xl">
            Find something good,{" "}
            <span className="text-brand-700">new or used.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted">
            {error
              ? "We couldn't load the listings right now."
              : items.length > 0
                ? `${items.length} ${
                    items.length === 1 ? "listing" : "listings"
                  } from local sellers — search, filter and find your next favourite thing.`
                : "Everything our sellers publish shows up right here."}
          </p>
        </div>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="container-page mt-10">
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
              <AlertTriangle aria-hidden="true" className="h-6 w-6" />
            </span>

            <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
              Can&apos;t reach the marketplace
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              The listings API server is offline. Start the API server, then
              reload this page to see the latest listings.
            </p>

            <Link href="/menu" className="btn btn-primary mt-6 h-11 px-5">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Try again
            </Link>
          </div>
        </div>
      )}

      {/* ============ CONTROLS + CARDS ============ */}
      {!error && (
        <div className="mt-9">
          <Suspense
            fallback={
              <div className="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-3xl border border-line bg-white"
                  />
                ))}
              </div>
            }
          >
            <MenuGrid items={items} />
          </Suspense>
        </div>
      )}

      {/* SHORTCUT FOR SELLERS */}
      {!error && items.length === 0 && (
        <p className="container-page mt-8 text-center text-sm text-muted">
          Have something to sell?{" "}
          <Link
            href="/dashboard/vendor/add-menu-item"
            className="font-bold text-brand-700 underline-offset-4 hover:underline"
          >
            Create your first listing
          </Link>
        </p>
      )}
    </div>
  );
}
