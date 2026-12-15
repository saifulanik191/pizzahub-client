// ============================================================
// CUSTOMER DASHBOARD — BROWSE MENU
// Same public /menu listing, but rendered inside the customer
// dashboard layout (sidebar stays visible) at
// /dashboard/customer/menu.
// ============================================================

import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, RefreshCw, Utensils } from "lucide-react";

import MenuGrid from "@/app/components/menu/MenuGrid";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ shob approved + active pizza item fetch ============
async function getMenuItems() {
  try {
    const res = await fetch(`${SERVER_URL}/menu-items`, {
      cache: "no-store",
    });

    if (!res.ok) throw new Error("Failed to load menu. Try again.");

    const data = await res.json();
    return { items: Array.isArray(data) ? data : [], error: "" };
  } catch (err) {
    if (String(err?.message || "").includes("Dynamic server usage")) throw err;

    console.error("Customer Menu Fetch Error:", err);
    return { items: [], error: err.message || "Could not reach the server" };
  }
}

export default async function CustomerBrowseMenuPage() {
  const { items, error } = await getMenuItems();

  return (
    <div className="mx-auto max-w-7xl">
      {/* ============ PAGE HEADER ============ */}
      <div className="mb-8">
        <p className="flex items-center gap-2 text-sm font-medium text-[#B92D24]">
          <Utensils className="h-4 w-4" />
          Customer Dashboard
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#242424]">
          Browse Menu
        </h1>

        <p className="mt-2 max-w-2xl text-[#77716C]">
          {error
            ? "We couldn't load the menu right now."
            : items.length > 0
              ? `${items.length} pizzas ready right now — search, filter by category or location, and pick your next meal.`
              : "Everything our vendors publish shows up right here."}
        </p>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
            <AlertTriangle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-lg font-extrabold text-[#141414]">
            Can&apos;t reach the server
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Please try again in a moment.
          </p>

          <Link
            href="/dashboard/customer/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Link>
        </div>
      )}

      {/* ============ MENU TABS + FILTERS + CARDS ============ */}
      {!error && (
        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-xl border border-[#E9DDCA] bg-[#FAF6EE]"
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
          No menu items published yet. Check back soon!
        </p>
      )}
    </div>
  );
}
