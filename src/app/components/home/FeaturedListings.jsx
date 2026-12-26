"use client";

// ============================================================
// HOME — FEATURED LISTINGS
// Loads admin-featured approved listings from GET /listings?featured=true.
// If nothing has been featured yet, falls back to the newest approved
// listings so the section always reflects real marketplace data.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw, Tag } from "lucide-react";

import ListingCard from "../listings/ListingCard";
import ListingGridSkeleton from "../listings/ListingCardSkeleton";
import Reveal from "../motion/Reveal";
import { getPublicListings } from "@/app/lib/marketplace";

const FEATURED_COUNT = 6;

export default function FeaturedListings() {
  const [items, setItems] = useState([]);
  const [isFallback, setIsFallback] = useState(false);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadListings = async () => {
      try {
        if (!cancelled) setStatus("loading");

        let featured = await getPublicListings("featured=true");
        let fallback = false;

        if (featured.length === 0) {
          featured = await getPublicListings();
          fallback = true;
        }

        if (cancelled) return;

        setItems(featured);
        setIsFallback(fallback);
        setStatus("ready");
      } catch (error) {
        console.error("Featured listings fetch error:", error);
        if (!cancelled) setStatus("error");
      }
    };

    loadListings();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const featured = items.slice(0, FEATURED_COUNT);

  return (
    <section id="featured-listings" className="bg-white py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow">Featured listings</p>

              <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
                Good things, ready for a{" "}
                <span className="text-brand-700">new home.</span>
              </h2>

              <p className="mt-4 text-base leading-7 text-muted">
                {status === "ready" && featured.length > 0
                  ? isFallback
                    ? "Fresh from the BechaKena.com community — the newest approved listings, all in one place."
                    : "Hand-picked featured finds from approved sellers across the BechaKena.com community."
                  : "Discover quality new and used products from local sellers."}
              </p>
            </div>

            <Link
              href="/alllisting"
              className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              Explore all listings
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        {/* ============ LOADING SKELETON ============ */}
        {status === "loading" && (
          <div className="mt-10">
            <ListingGridSkeleton count={FEATURED_COUNT} />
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
              onClick={() => setReloadKey((key) => key + 1)}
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
              No approved listings yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              When an admin approves a seller&apos;s listing, it will appear
              right here for the whole community to discover.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/alllisting" className="btn btn-primary h-11 px-5">
                Browse listings
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/signup" className="btn btn-secondary h-11 px-5">
                Start selling
              </Link>
            </div>
          </div>
        )}

        {/* ============ LISTING CARDS ============ */}
        {status === "ready" && featured.length > 0 && (
          <Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => (
                <ListingCard key={item._id || item.name} item={item} />
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
