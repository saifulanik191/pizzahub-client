"use client";

// ============ BROWSE LISTINGS — TABS + SEARCH + FILTER + SORT ============
// Receives approved, publicly visible listings from the server page and
// delegates each card to the shared ListingCard component.
// Reads ?category= and ?search= from the URL (navbar + category cards).

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  MapPin,
  PackageOpen,
  Search,
  X,
} from "lucide-react";

import ListingCard from "../listings/ListingCard";
import {
  getListingCategory,
  getListingDescription,
  getListingLocation,
  getListingTitle,
} from "@/app/lib/marketplace";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

const sameLabel = (a, b) =>
  String(a || "")
    .trim()
    .toLowerCase() ===
  String(b || "")
    .trim()
    .toLowerCase();

const MenuGrid = ({ items = [] }) => {
  const searchParams = useSearchParams();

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
      const cat = getListingCategory(item);
      if (!cats.some((existing) => sameLabel(existing, cat))) cats.push(cat);
    });

    // Keep a URL-selected category visible even when it has no items yet.
    if (
      activeTab &&
      activeTab !== "ALL" &&
      !cats.some((existing) => sameLabel(existing, activeTab))
    ) {
      cats.push(activeTab);
    }

    return ["ALL", ...cats];
  }, [items, activeTab]);

  // ============ LOCATION LIST (unique) ============
  const locations = useMemo(() => {
    const list = [];
    items.forEach((item) => {
      const loc = getListingLocation(item);
      if (loc && !list.includes(loc)) list.push(loc);
    });
    return list.sort();
  }, [items]);

  // ============ FILTER + SEARCH + SORT PIPELINE ============
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    let list = items.filter((item) => {
      if (activeTab !== "ALL" && !sameLabel(getListingCategory(item), activeTab)) {
        return false;
      }

      if (location && !sameLabel(getListingLocation(item), location)) {
        return false;
      }

      // Search matches the listing title OR description.
      if (q) {
        const title = getListingTitle(item).toLowerCase();
        const desc = getListingDescription(item).toLowerCase();
        if (!title.includes(q) && !desc.includes(q)) return false;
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
        getListingTitle(a).localeCompare(getListingTitle(b)),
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
            onChange={(event) => setQuery(event.target.value)}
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
            onChange={(event) => setLocation(event.target.value)}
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
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort listings"
            className="h-12 w-full cursor-pointer appearance-none rounded-full border border-line bg-paper/60 pl-11 pr-9 text-sm font-bold text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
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
        {tabs.map((tab) => {
          const isActive =
            tab === "ALL"
              ? activeTab === "ALL"
              : sameLabel(activeTab, tab);

          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] transition sm:text-[13px] ${
                isActive
                  ? "bg-brand-700 text-white shadow-[0_10px_22px_-14px_rgba(21,73,58,0.8)]"
                  : "border border-line bg-white text-ink/70 hover:border-brand-300 hover:text-brand-700"
              }`}
            >
              {tab === "ALL" ? "All listings" : tab}
            </button>
          );
        })}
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
            <ListingCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuGrid;
