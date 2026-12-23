"use client";

// ============================================================
// HOME — RECENT LISTINGS
// Uses the existing public /menu-items endpoint (no API changes in
// this phase) and presents the six newest entries as marketplace
// listing cards.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Tag,
} from "lucide-react";

import Reveal from "../motion/Reveal";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const FEATURED_COUNT = 6;
const FALLBACK_SELLER = "BechaKena seller";

const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function FeaturedListings() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    let cancelled = false;

    const loadListings = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/menu-items`, {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Could not load listings");

        const data = await res.json();
        if (cancelled) return;

        setItems(Array.isArray(data) ? data : []);
        setStatus("ready");
      } catch (err) {
        console.error("Featured listings fetch error:", err);
        if (!cancelled) setStatus("error");
      }
    };

    loadListings();

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = items.slice(0, FEATURED_COUNT);

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow">Fresh finds</p>

              <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
                Good things, ready for a{" "}
                <span className="text-brand-700">new home.</span>
              </h2>

              <p className="mt-4 text-base leading-7 text-muted">
                {status === "ready" && featured.length > 0
                  ? `${featured.length} of ${items.length} recent listings from the BechaKena.com community.`
                  : "Recent listings from the BechaKena.com community."}
              </p>
            </div>

            <Link
              href="/menu"
              className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              Browse all listings
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        {/* ============ LOADING SKELETON ============ */}
        {status === "loading" && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: FEATURED_COUNT }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-3xl border border-line bg-white"
              >
                <div className="aspect-[4/3] w-full bg-paper-deep" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded-full bg-paper-deep" />
                  <div className="h-4 w-1/3 rounded-full bg-paper-deep" />
                  <div className="h-10 rounded-full bg-paper-deep" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ============ ERROR STATE ============ */}
        {status === "error" && (
          <div className="mt-10 rounded-3xl border border-line bg-paper p-8 text-center sm:p-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <Tag aria-hidden="true" className="h-6 w-6" />
            </span>

            <h3 className="mt-4 text-xl font-extrabold text-ink">
              We couldn&apos;t load the listings
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              The marketplace is taking a short break. Please try again in a
              moment.
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn-primary mt-5 h-11 px-5"
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {/* ============ EMPTY STATE ============ */}
        {status === "ready" && featured.length === 0 && (
          <div className="mt-10 rounded-3xl border border-line bg-paper p-8 text-center sm:p-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <Tag aria-hidden="true" className="h-6 w-6" />
            </span>

            <h3 className="mt-4 text-xl font-extrabold text-ink">
              No listings yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              When a seller publishes an item, it will appear right here for
              the whole community to discover.
            </p>

            <Link
              href="/dashboard/vendor/add-menu-item"
              className="btn btn-primary mt-5 h-11 px-5"
            >
              List the first item
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* ============ LISTING CARDS ============ */}
        {status === "ready" && featured.length > 0 && (
          <Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => {
                const sellerName = item.vendorName || FALLBACK_SELLER;

                return (
                  <Link
                    key={item._id}
                    href={`/menu/${item._id}`}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                  >
                    {/* IMAGE + BADGES */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-50">
                          <Tag
                            aria-hidden="true"
                            className="h-12 w-12 text-brand-300"
                          />
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-brand-800 shadow-sm">
                        {item.category || "General"}
                      </span>

                      <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold text-paper">
                        For sale
                      </span>
                    </div>

                    {/* BODY */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-ink transition group-hover:text-brand-700">
                          {item.name}
                        </h3>

                        <span className="shrink-0 text-lg font-extrabold text-brand-700">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
                        {item.description ||
                          "A quality find from the BechaKena.com community."}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-muted">
                        {item.category && (
                          <span className="inline-flex items-center gap-1.5">
                            <Tag
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-brand-600"
                            />
                            {item.category}
                          </span>
                        )}

                        {item.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-brand-600"
                            />
                            {item.location}
                          </span>
                        )}
                      </div>

                      {/* SELLER + CTA */}
                      <div className="mt-5 flex items-center gap-3 border-t border-line-soft pt-4">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-700 ring-1 ring-brand-100">
                          {getInitials(sellerName)}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">
                            {sellerName}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                            <ShieldCheck
                              aria-hidden="true"
                              className="h-3 w-3 text-brand-600"
                            />
                            Community seller
                          </p>
                        </div>

                        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-brand-700 transition-all group-hover:gap-2.5">
                          View listing
                          <ArrowRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                        </span>
                      </div>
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
