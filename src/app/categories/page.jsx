import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  PackageOpen,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import Reveal from "../components/motion/Reveal";
import {
  getCategoryPresentation,
  normalizeCategoryKey,
} from "../lib/categories";
import {
  getListingCategory,
  getPublicCategories,
  getPublicListings,
} from "../lib/marketplace";

export const metadata = {
  title: "Categories",
  description:
    "Explore BechaKena.com categories — browse approved new and used product listings by category, from electronics and furniture to fashion, home & living, sports & outdoors, books & hobbies and more.",
};

async function loadCategories() {
  try {
    const [categories, listingsResult] = await Promise.all([
      getPublicCategories(),
      getPublicListings()
        .then((listings) => ({ ok: true, listings }))
        .catch(() => ({ ok: false, listings: [] })),
    ]);

    let counts = null;
    if (listingsResult.ok) {
      counts = new Map();
      listingsResult.listings.forEach((listing) => {
        const key = normalizeCategoryKey(getListingCategory(listing));
        counts.set(key, (counts.get(key) || 0) + 1);
      });
    }

    return { categories, counts, error: "" };
  } catch (err) {
    if (String(err?.message || "").includes("Dynamic server usage")) throw err;

    console.error("Categories Fetch Error:", err);
    return {
      categories: [],
      counts: null,
      error: err.message || "Could not reach the server",
    };
  }
}

export default async function CategoriesPage() {
  const { categories, counts, error } = await loadCategories();

  const items = categories.map((category) => {
    const presentation = getCategoryPresentation(category);
    const count = counts ? counts.get(normalizeCategoryKey(presentation.name)) || 0 : null;
    return { ...presentation, count };
  });

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(21,73,58,0.12) 1px, transparent 1.2px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="container-page relative py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <p className="eyebrow justify-center">
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                Browse by category
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[56px]">
                Find your next favourite thing,{" "}
                <span className="text-brand-700">category by category.</span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted">
                From everyday essentials to standout finds — every category on
                BechaKena.com is filled with quality new and used items from
                local buyers and sellers.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ CATEGORY GRID ============ */}
      <section className="container-page py-14 sm:py-16 lg:py-20">
        {error && (
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-9">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
              <RefreshCw aria-hidden="true" className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
              Can&apos;t reach the marketplace
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              We couldn&apos;t load the categories right now. Start the API
              server or try again in a moment.
            </p>
            <Link href="/categories" className="btn btn-primary mt-6 h-11 px-5">
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Try again
            </Link>
          </div>
        )}

        {!error && items.length === 0 && (
          <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-9">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <PackageOpen aria-hidden="true" className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
              No categories yet
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Categories will appear here as sellers publish approved
              listings. In the meantime, you can browse everything on the
              marketplace.
            </p>
            <Link href="/alllisting" className="btn btn-primary mt-6 h-11 px-5">
              Browse Listings
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!error && items.length > 0 && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {items.map((category, index) => {
                const Icon = category.icon;

                return (
                  <Reveal key={category.slug} delay={(index % 3) * 0.06}>
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(20,32,28,0.03)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card sm:p-7">
                      <div
                        aria-hidden="true"
                        className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-50 transition duration-300 group-hover:scale-125"
                      />

                      <div className="relative flex items-start justify-between gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition duration-300 group-hover:bg-brand-700 group-hover:text-white group-hover:ring-brand-700">
                          {category.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={category.image}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Icon aria-hidden="true" className="h-6 w-6" />
                          )}
                        </span>

                        <span className="font-mono text-xs font-semibold tracking-widest text-subtle">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <h2 className="relative mt-6 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                        {category.name}
                      </h2>

                      <p className="relative mt-2 flex-1 text-sm leading-6 text-muted">
                        {category.description}
                      </p>

                      {category.examples && (
                        <p className="relative mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-subtle">
                          {category.examples}
                        </p>
                      )}

                      <div className="relative mt-4 flex items-center gap-2 text-xs font-bold text-brand-700">
                        {category.count !== null ? (
                          <>
                            <span>
                              {category.count}{" "}
                              {category.count === 1 ? "listing" : "listings"}
                            </span>
                          </>
                        ) : (
                          <span>Approved local listings</span>
                        )}
                      </div>

                      <Link
                        href={`/alllisting?category=${encodeURIComponent(
                          category.name,
                        )}`}
                        className="relative mt-5 inline-flex items-center justify-between rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-bold text-ink transition group-hover:border-brand-700 group-hover:bg-brand-700 group-hover:text-white"
                      >
                        Explore {category.name}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {/* ============ MORE ON THE WAY ============ */}
            <Reveal>
              <div className="mt-12 overflow-hidden rounded-3xl bg-brand-900 px-6 py-8 text-paper sm:px-10 sm:py-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent-300">
                    Growing every week
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-paper sm:text-3xl">
                    Looking for something specific? Start with everything.
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-paper/65">
                    Browse the full marketplace or list an item of your own —
                    the thing you no longer need could be someone else&apos;s
                    best find.
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
                  <Link href="/alllisting" className="btn btn-accent h-11 px-6">
                    Browse all listings
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/signup"
                    className="btn h-11 border border-white/15 bg-white/5 px-6 text-paper hover:border-white/30 hover:bg-white/10"
                  >
                    Start selling
                  </Link>
                </div>
              </div>
            </Reveal>
          </>
        )}
      </section>
    </div>
  );
}
