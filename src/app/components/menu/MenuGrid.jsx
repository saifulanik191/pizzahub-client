"use client";

// ============ BROWSE LISTINGS — TABS + SEARCH + FILTER + SORT ============
// Card: image, name, category, price, location, seller info, View Details.
// Search by name/description, filter by category AND location, price sort.
// Logged-out View Details -> /login; vendors can only browse.
// Reads ?category= and ?search= from the URL (navbar + category cards).

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Eye,
  MapPin,
  PackageOpen,
  Search,
  Store,
  Tag,
  X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { authClient } from "@/app/lib/auth-client";
import { normalizeRole } from "@/app/lib/roles";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

const MenuGrid = ({ items = [] }) => {
  const searchParams = useSearchParams();

  // Session — logged-out View Details goes to /login
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  // Sellers (approved, pending or legacy vendors) browse listings only;
  // orders are placed by buyers. The API enforces the same rule.
  const isSeller = Boolean(user) && normalizeRole(user.role) === "seller";

  // ============ FILTER / SORT STATE (initialized from URL) ============
  // React's "adjust state during render" pattern keeps the grid in sync
  // when the navbar or category cards change the query string.
  const urlCategory = searchParams?.get("category") || "ALL";
  const urlSearch = searchParams?.get("search") || "";

  const [activeTab, setActiveTab] = useState(urlCategory);
  const [lastUrlCategory, setLastUrlCategory] = useState(urlCategory);

  if (urlCategory !== lastUrlCategory) {
    setLastUrlCategory(urlCategory);
    setActiveTab(urlCategory);
  }

  const [query, setQuery] = useState(urlSearch);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);

  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    setQuery(urlSearch);
  }

  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");

  // ============ TAB LIST ============
  const tabs = useMemo(() => {
    const cats = [];
    items.forEach((item) => {
      const cat = item.category || "Others";
      if (!cats.includes(cat)) cats.push(cat);
    });

    // Keep a URL-selected category visible even when it has no items yet.
    if (activeTab && activeTab !== "ALL" && !cats.includes(activeTab)) {
      cats.push(activeTab);
    }

    return ["ALL", ...cats];
  }, [items, activeTab]);

  // ============ LOCATION LIST (unique) ============
  const locations = useMemo(() => {
    const list = [];
    items.forEach((item) => {
      const loc = item.location || "";
      if (loc && !list.includes(loc)) list.push(loc);
    });
    return list.sort();
  }, [items]);

  // ============ FILTER + SEARCH + SORT PIPELINE ============
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = items.filter((item) => {
      if (activeTab !== "ALL" && (item.category || "Others") !== activeTab) {
        return false;
      }

      if (location && (item.location || "") !== location) return false;

      // Advanced search: name OR description
      if (q) {
        const name = (item.name || "").toLowerCase();
        const desc = (item.description || "").toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }

      return true;
    });

    list = [...list];
    if (sort === "price-asc") {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sort === "price-desc") {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sort === "name-asc") {
      list.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || "")),
      );
    } else {
      list.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }

    return list;
  }, [items, activeTab, location, query, sort]);

  const hasFilters =
    query.trim() !== "" || location !== "" || activeTab !== "ALL";

  const clearFilters = () => {
    setQuery("");
    setLocation("");
    setActiveTab("ALL");
  };

  return (
    <div className="container-page">
      <Toaster position="top-center" />

      {/* ============ SEARCH + LOCATION + SORT CONTROLS ============ */}
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 shadow-[0_1px_0_rgba(20,32,28,0.03)] sm:p-5 lg:flex-row lg:items-center">
        {/* SEARCH */}
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
          />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search listings by name or description…"
            aria-label="Search listings"
            className="h-12 w-full rounded-full border border-line bg-paper/60 pl-11 pr-10 text-sm text-ink outline-none transition placeholder:text-subtle focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-subtle transition hover:bg-paper-deep hover:text-ink"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* LOCATION FILTER */}
        <div className="relative lg:w-52">
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
          />

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
            className="h-12 w-full cursor-pointer appearance-none rounded-full border border-line bg-paper/60 pl-11 pr-9 text-sm font-bold text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
          >
            <option value="">All locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* SORT */}
        <div className="relative lg:w-56">
          <ArrowUpDown
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort listings"
            className="h-12 w-full cursor-pointer appearance-none rounded-full border border-line bg-paper/60 pl-11 pr-9 text-sm font-bold text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ============ CATEGORY TABS ============ */}
      <div
        role="tablist"
        aria-label="Filter by category"
        className="mt-6 flex flex-wrap gap-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] transition sm:text-[13px] ${
              activeTab === tab
                ? "bg-brand-700 text-white shadow-[0_10px_22px_-14px_rgba(21,73,58,0.8)]"
                : "border border-line bg-white text-ink/70 hover:border-brand-300 hover:text-brand-700"
            }`}
          >
            {tab === "ALL" ? "All listings" : tab}
          </button>
        ))}
      </div>

      {/* ============ RESULT COUNT ============ */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted">
          Showing{" "}
          <span className="font-extrabold text-ink">
            {filteredItems.length}
          </span>{" "}
          {filteredItems.length === 1 ? "listing" : "listings"}
          {query.trim() && (
            <>
              {" "}
              for{" "}
              <span className="font-extrabold text-brand-700">
                &ldquo;{query.trim()}&rdquo;
              </span>
            </>
          )}
        </p>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-ink/75 transition hover:border-brand-300 hover:text-brand-700"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      {/* ============ EMPTY STATE ============ */}
      {filteredItems.length === 0 && (
        <div className="mx-auto mt-8 max-w-md rounded-3xl border border-line bg-white p-9 text-center shadow-[0_1px_0_rgba(20,32,28,0.03)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <PackageOpen aria-hidden="true" className="h-6 w-6" />
          </span>

          <h3 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            {hasFilters
              ? "No listings match your search"
              : "No listings here yet"}
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            {hasFilters
              ? "Try a different search term, category or location."
              : "Nothing has been listed in this category yet — check back soon."}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="btn btn-primary mt-5 h-11 px-5"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* ============ LISTING CARD GRID ============ */}
      {filteredItems.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6">
          {filteredItems.map((item) => (
            <article
              key={item._id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_0_rgba(20,32,28,0.03)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
            >
              {/* IMAGE */}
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
                    <Tag aria-hidden="true" className="h-12 w-12 text-brand-300" />
                  </div>
                )}

                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-brand-800 shadow-sm">
                  {item.category || "Others"}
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

                <div className="mt-4 space-y-1.5 text-xs font-semibold text-muted">
                  {item.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-brand-600"
                      />
                      {item.location}
                    </p>
                  )}

                  {(item.vendorName || item.vendorEmail) && (
                    <p className="flex items-center gap-1.5">
                      <Store
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-brand-600"
                      />
                      <span className="truncate">
                        {item.vendorName || item.vendorEmail}
                      </span>
                    </p>
                  )}
                </div>

                {/* VIEW DETAILS — logged-out -> Sign In; vendor -> customers only */}
                {isSeller ? (
                  <button
                    type="button"
                    onClick={() =>
                      toast.error("Orders are available to buyers only.")
                    }
                    className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-brand-700"
                  >
                    <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                    View Details
                  </button>
                ) : (
                  <Link
                    href={
                      isPending ? "#" : user ? `/menu/${item._id}` : "/login"
                    }
                    className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-brand-700"
                  >
                    <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                    View Details
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuGrid;
