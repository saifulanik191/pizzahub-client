"use client";

// ============================================================
// HOME — FEATURED PIZZAS SECTION
// Shows up to 6 live menu items (GET /menu-items) in a 3-per-row
// grid. Layout follows the reference image, but colors, type and
// tokens (f12f2b, 141414, font-black) come from the current site.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Pizza, RefreshCw, Tag } from "lucide-react";

import Reveal from "../motion/Reveal";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const FEATURED_COUNT = 6;

// Items saved before the vendorName field existed fall back to this
const FALLBACK_VENDOR = "PizzaHub Kitchen";

export default function FavoritePizzas() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    let cancelled = false;

    const loadPizzas = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/menu-items`, {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Could not load the menu");

        const data = await res.json();
        if (cancelled) return;

        setItems(Array.isArray(data) ? data : []);
        setStatus("ready");
      } catch (err) {
        console.error("Featured pizzas fetch error:", err);
        if (!cancelled) setStatus("error");
      }
    };

    loadPizzas();

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = items.slice(0, FEATURED_COUNT);

  return (
    <section className="bg-[#FAF6EE] py-16 sm:py-20">
      <div className="mx-auto container px-4 sm:px-6 lg:px-8">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f12f2b]">
                Fresh from the oven
              </p>

              <h2 className="mt-4 text-4xl font-black leading-[1.08] tracking-[-0.04em] text-[#141414] sm:text-5xl">
                Hand-stretched pizzas,{" "}
                <span className="text-[#f12f2b]">baked to order.</span>
              </h2>

              <p className="mt-4 text-[#77716C]">
                {status === "ready" && featured.length > 0
                  ? `${featured.length} of ${items.length} pizzas, straight from our vendors' kitchens.`
                  : "Straight from our vendors' kitchens to your table."}
              </p>
            </div>

            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-[#f12f2b] transition hover:text-[#d9201c]"
            >
              See the full menu
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>

        {/* ============ LOADING SKELETON ============ */}
        {status === "loading" && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: FEATURED_COUNT }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl border border-[#E9DDCA] bg-white"
              >
                <div className="h-52 w-full bg-[#EDE3D9]" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-[#EDE3D9]" />
                  <div className="h-4 w-1/3 rounded bg-[#EDE3D9]" />
                  <div className="h-9 rounded bg-[#EDE3D9]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ============ ERROR STATE ============ */}
        {status === "error" && (
          <div className="mt-10 rounded-2xl border border-[#E9DDCA] bg-white p-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1E2] text-[#f12f2b]">
              <Pizza className="h-7 w-7" />
            </span>

            <h3 className="mt-4 text-lg font-extrabold text-[#141414]">
              We couldn&apos;t load the pizzas
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77716C]">
              The pizza API server is not responding. Start{" "}
              <code className="rounded bg-[#FAF6EE] px-1.5 py-0.5 text-xs font-semibold">
                node index.js
              </code>{" "}
              inside the pizzahub-server folder, then try again.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#f12f2b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#d9201c]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {/* ============ EMPTY STATE ============ */}
        {status === "ready" && featured.length === 0 && (
          <div className="mt-10 rounded-2xl border border-[#E9DDCA] bg-white p-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1E2] text-[#f12f2b]">
              <Pizza className="h-7 w-7" />
            </span>

            <h3 className="mt-4 text-lg font-extrabold text-[#141414]">
              No pizzas on the menu yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77716C]">
              As soon as a vendor publishes a pizza, it will show up right here.
            </p>

            <Link
              href="/dashboard/vendor/add-menu-item"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#f12f2b] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#d9201c]"
            >
              Add the first pizza
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* ============ PIZZA CARDS — 3 PER ROW ============ */}
        {status === "ready" && featured.length > 0 && (
          <Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => {
                const vendorName = item.vendorName || FALLBACK_VENDOR;

                return (
                  <Link
                    key={item._id}
                    href={`/menu/${item._id}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#E9DDCA] bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    {/* IMAGE + CATEGORY BADGE */}
                    <div className="relative h-52 w-full overflow-hidden bg-[#F5EDDF]">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Pizza className="h-14 w-14 text-[#f12f2b]/40" />
                        </div>
                      )}

                      <span className="absolute bottom-3 left-3 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#141414] shadow-sm ring-1 ring-black/5">
                        {item.category || "Pizza"}
                      </span>
                    </div>

                    {/* NAME + PRICE */}
                    <div className="flex items-baseline justify-between gap-3 p-5">
                      <h3 className="text-lg font-extrabold leading-snug text-[#141414] group-hover:text-[#f12f2b]">
                        {item.name}
                      </h3>

                      <span className="shrink-0 text-lg font-extrabold text-[#f12f2b]">
                        ${Number(item.price || 0).toFixed(2)}
                      </span>
                    </div>

                    {/* CATEGORY + LOCATION */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 text-xs font-semibold text-[#A39A8F]">
                      {item.category && (
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5" />
                          {item.category}
                        </span>
                      )}

                      {item.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                      )}
                    </div>

                    {/* VENDOR INFO */}
                    <div className="mt-4 flex items-center gap-3 px-5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FFF1E2] text-xs font-extrabold text-[#f12f2b] ring-1 ring-[#E9DDCA]">
                        {vendorName
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#141414]">
                          {vendorName}
                        </p>

                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A39A8F]">
                          Vendor
                        </p>
                      </div>
                    </div>

                    {/* VIEW DETAILS BUTTON */}
                    <div className="mt-auto px-5 pb-5 pt-4">
                      <span className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f12f2b] px-4 py-2.5 text-sm font-bold text-white transition duration-300 group-hover:bg-[#d9201c]">
                        View Details
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
