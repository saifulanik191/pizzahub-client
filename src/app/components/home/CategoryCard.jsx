import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import Reveal from "../motion/Reveal";
import { MARKETPLACE_CATEGORIES } from "../../lib/categories";

// ============================================================
// HOME — POPULAR CATEGORIES
// Reuses the shared MARKETPLACE_CATEGORIES content and links each
// card into the existing /menu?category=... browse filter.
// ============================================================

export default function CategoryCards() {
  return (
    <section id="categories" className="scroll-mt-32 bg-paper py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow">Shop by category</p>

              <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
                Find your next favourite thing.
              </h2>

              <p className="mt-4 text-base leading-7 text-muted">
                Six categories, endless good finds — all from local buyers and
                sellers.
              </p>
            </div>

            <Link
              href="/categories"
              className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
            >
              View all categories
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        {/* ============ CATEGORY CARDS ============ */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {MARKETPLACE_CATEGORIES.map((category, index) => {
            const Icon = category.icon;

            return (
              <Reveal key={category.slug} delay={(index % 3) * 0.06}>
                <Link
                  href={`/menu?category=${encodeURIComponent(category.title)}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition duration-300 group-hover:bg-brand-700 group-hover:text-white group-hover:ring-brand-700">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition duration-300 group-hover:border-brand-700 group-hover:bg-brand-700 group-hover:text-white">
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold tracking-[-0.025em] text-ink">
                    {category.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-muted">
                    {category.description}
                  </p>

                  <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-subtle">
                    {category.examples}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
