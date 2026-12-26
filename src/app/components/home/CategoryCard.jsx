"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";

import Reveal from "../motion/Reveal";
import { getCategoryPresentation } from "../../lib/categories";
import { getPublicCategories } from "../../lib/marketplace";

// ============================================================
// HOME — POPULAR CATEGORIES
// Reads live categories from GET /categories/full and links every
// card to the Browse Listings page filtered by that category.
// ============================================================

const POPULAR_LIMIT = 8;

export default function CategoryCards() {
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        if (!cancelled) setStatus("loading");

        const docs = await getPublicCategories();
        if (cancelled) return;

        setCategories(docs);
        setStatus("ready");
      } catch (error) {
        console.error("Categories fetch error:", error);
        if (!cancelled) setStatus("error");
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const popular = categories
    .map((category) => getCategoryPresentation(category))
    .slice(0, POPULAR_LIMIT);

  return (
    <section
      id="categories"
      className="scroll-mt-32 bg-[#F0F6F0] py-14 sm:py-16 lg:py-[76px]"
    >
      <div className="container-page">
        {/* ================= SECTION HEADER ================= */}
        <Reveal>
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end sm:gap-8">
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-700">
                Something for everyone
              </p>

              <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] text-ink sm:text-3xl lg:text-[34px]">
                Explore by category
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted sm:text-[15px]">
                Your next great find is just around the corner.
              </p>
            </div>

            <Link
              href="/categories"
              className="group inline-flex w-fit shrink-0 items-center gap-2 text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
            >
              Browse all categories
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        {/* ================= LOADING SKELETON ================= */}
        {status === "loading" && (
          <div
            role="status"
            aria-label="Loading categories"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-8 xl:gap-3"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="flex min-h-[158px] flex-col items-center justify-center rounded-[22px] border border-white/80 bg-white px-3 py-5 sm:min-h-[168px] sm:rounded-[24px] sm:py-6"
              >
                <div className="mb-3 h-[66px] w-[66px] animate-pulse rounded-full bg-paper-deep sm:h-[72px] sm:w-[72px]" />
                <div className="h-3.5 w-20 animate-pulse rounded-full bg-paper-deep" />
                <div className="mt-2 h-3 w-16 animate-pulse rounded-full bg-paper-deep" />
              </div>
            ))}
          </div>
        )}

        {/* ================= ERROR STATE ================= */}
        {status === "error" && (
          <div className="rounded-3xl border border-line bg-white p-8 text-center">
            <h3 className="text-lg font-extrabold text-ink">
              Categories are taking a short break
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              We couldn&apos;t load the category list right now. Please try
              again in a moment.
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

        {/* ================= EMPTY STATE ================= */}
        {status === "ready" && popular.length === 0 && (
          <div className="rounded-3xl border border-line bg-white p-8 text-center">
            <h3 className="text-lg font-extrabold text-ink">
              Categories are coming soon
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              In the meantime, browse every approved listing on the
              marketplace.
            </p>
            <Link href="/alllisting" className="btn btn-primary mt-5 h-11 px-5">
              Browse listings
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* ================= CATEGORY GRID ================= */}
        {status === "ready" && popular.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-8 xl:gap-3">
            {popular.map((category, index) => {
              const Icon = category.icon;

              return (
                <Reveal key={category.slug} delay={(index % 8) * 0.045}>
                  <Link
                    href={`/alllisting?category=${encodeURIComponent(
                      category.name,
                    )}`}
                    className="group flex h-full min-h-[158px] flex-col items-center justify-center rounded-[22px] border border-white/80 bg-white px-3 py-5 text-center shadow-[0_2px_12px_rgba(20,32,28,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-100 hover:shadow-[0_12px_30px_rgba(20,32,28,0.08)] sm:min-h-[168px] sm:rounded-[24px] sm:py-6"
                  >
                    {/* CATEGORY IMAGE OR ICON */}
                    <div className="relative mb-3 h-[66px] w-[66px] shrink-0 overflow-hidden rounded-full bg-[#EEF3EF] text-brand-700 ring-1 ring-black/[0.035] transition-all duration-300 group-hover:scale-105 group-hover:ring-2 group-hover:ring-brand-200 sm:h-[72px] sm:w-[72px]">
                      {category.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={category.image}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <Icon aria-hidden="true" className="h-7 w-7" />
                        </span>
                      )}
                    </div>

                    {/* CATEGORY NAME */}
                    <h3 className="max-w-full text-[12px] font-extrabold leading-5 tracking-[-0.02em] text-ink transition-colors duration-200 group-hover:text-brand-700 sm:text-[13px]">
                      {category.name}
                    </h3>

                    {/* SUBTEXT */}
                    <p className="mt-1 line-clamp-1 max-w-full px-1 text-[11px] font-medium text-muted sm:text-xs">
                      {category.examples || "Explore listings"}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
