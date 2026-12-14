// ============================================================
// CHANGED: Ei file ta ekhon MAIN SITE er PIZZA MENU listing page
// (Image 2 design). Age eta src/app/groups/page.jsx e chilo —
// "groups" er nam "menu" kora hoise, tai file ta ekhon eikhane.
// Data ashe notun /menu-items API theke, ar tab/card UI thik ache
// src/app/components/menu/MenuGrid.jsx file e.
//
// NOTE: API server (localhost:8000) start na thakle ekhon crash na
//       kore, friendly error card dekhabe.
// ============================================================

import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

import MenuGrid from "../components/menu/MenuGrid";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ shob pizza item fetch (public API — token lagbe na) ============
async function getMenuItems() {
  try {
    const res = await fetch(`${SERVER_URL}/menu-items`, {
      cache: "no-store", // always notun data anbe (build time e cache hobe na)
    });

    if (!res.ok) throw new Error("Failed to load menu. Try again.");

    const data = await res.json();
    return { items: Array.isArray(data) ? data : [], error: "" };
  } catch (err) {
    // Next er dynamic-render signal ke catch kora jabe na (na hole
    // build e page ta static hote chay) — seta abar throw.
    if (String(err?.message || "").includes("Dynamic server usage")) throw err;

    // API server off thakle ei catch e ashbe — puro page crash hobe na
    console.error("Menu Fetch Error:", err);
    return { items: [], error: err.message || "Could not reach the server" };
  }
}

export default async function MenuListingPage() {
  const { items, error } = await getMenuItems();

  return (
    <div className="min-h-screen bg-white py-14 sm:py-20">
      {/* ============ SECTION HEADER (Image 2 er moton) ============ */}
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#f12f2b]">
          Fresh from PizzaHub
        </p>

        <h1 className="mt-4 text-4xl font-black leading-[1.1] tracking-[-0.03em] text-[#141414] sm:text-5xl">
          We Offer People Best Way
          <br className="hidden sm:block" /> To Eat Best Food
        </h1>

        <p className="mt-4 text-slate-500">
          {error
            ? "We couldn't load the menu right now."
            : items.length > 0
              ? `${items.length} pizzas ready right now — browse them by category.`
              : "Everything our vendors publish shows up right here."}
        </p>
      </div>

      {/* ============ ERROR STATE (API server off thakle) ============ */}
      {error && (
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
            <AlertTriangle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-lg font-extrabold text-[#141414]">
            Can&apos;t reach the server
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            The pizza API server (localhost:8000) is offline. Run{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
              node index.js
            </code>{" "}
            inside the pizzahub-server folder, then reload this page.
          </p>

          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f12f2b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#d9201c]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Link>
        </div>
      )}

      {/* ============ TABS + CARDS (error na thakle) ============
          MenuGrid useSearchParams use kore (?category= preselect) —
          tai Suspense boundary lagbe (App Router rule). */}
      {!error && (
        <div className="mt-10">
          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-50"
                  />
                ))}
              </div>
            }
          >
            <MenuGrid items={items} />
          </Suspense>
        </div>
      )}

      {/* Shortcut for vendors */}
      {!error && items.length === 0 && (
        <p className="mx-auto mt-10 max-w-md text-center text-sm text-slate-400">
          Are you a vendor?{" "}
          <Link
            href="/dashboard/vendor/add-menu-item"
            className="font-bold text-[#f12f2b] underline-offset-4 hover:underline"
          >
            Add your first pizza
          </Link>
        </p>
      )}
    </div>
  );
}
