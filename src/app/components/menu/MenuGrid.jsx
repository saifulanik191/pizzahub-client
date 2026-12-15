"use client";

// ============ BROWSE MENU — TABS + SEARCH + FILTER + SORT ============
// Doc requirements:
//   - Card: image, name, category, price, location, restaurant (vendor)
//     info, View Details button
//   - Search by name, filter by category AND by location
//   - Loading + empty state
//   - Logged-out user clicking View Details -> /login (Sign In)
// Challenge: advanced search (name + description) + price sort asc/desc.
// /menu page ei component ke data diye call kore; ?category= query
// preselect hoy (home page er category card theke ashe).

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Pizza, MapPin, Search, Store, ArrowUpDown, Eye } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { authClient } from "@/app/lib/auth-client";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

const MenuGrid = ({ items = [] }) => {
  const searchParams = useSearchParams();

  // Session — logged-out hole View Details /login e nibe
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const isVendor = user?.role === "vendor";

  // ============ FILTER / SORT STATE ============
  // ?category= query theke initial tab (home page er category card theke
  // ashe). React er "adjust state during render" pattern — effect lagbe na.
  const urlCategory = searchParams?.get("category") || "ALL";
  const [activeTab, setActiveTab] = useState(urlCategory);
  const [lastUrlCategory, setLastUrlCategory] = useState(urlCategory);

  if (urlCategory !== lastUrlCategory) {
    setLastUrlCategory(urlCategory);
    setActiveTab(urlCategory);
  }

  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");

  // ============ TAB LIST ============
  const tabs = useMemo(() => {
    const cats = [];
    items.forEach((item) => {
      const cat = item.category || "Others";
      if (!cats.includes(cat)) cats.push(cat);
    });

    // ?category= asle shei category te kono item NA holeo tab ta
    // dekhate hobe (na hole empty state e highlight thakbe na)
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
      // Category tab
      if (activeTab !== "ALL" && (item.category || "Others") !== activeTab) {
        return false;
      }

      // Location filter
      if (location && (item.location || "") !== location) return false;

      // Advanced search: name OR description (challenge requirement)
      if (q) {
        const name = (item.name || "").toLowerCase();
        const desc = (item.description || "").toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }

      return true;
    });

    // Sorting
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
      // newest (server e already createdAt:-1 sort)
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
    <div className="mx-auto w-full max-w-[1300px] px-4 sm:px-6 lg:px-8">
      <Toaster position="top-center" />
      {/* ============ SEARCH + LOCATION + SORT CONTROLS ============ */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* SEARCH BY NAME */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pizzas by name..."
            aria-label="Search menu by name"
            className="h-12 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-[#141414] outline-none transition focus:border-[#f12f2b]"
          />
        </div>

        {/* LOCATION FILTER */}
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
            className="h-12 w-full appearance-none rounded-full border border-slate-200 bg-white pl-11 pr-10 text-sm font-bold text-[#141414] outline-none transition focus:border-[#f12f2b] lg:w-56"
          >
            <option value="">All locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* SORT (challenge: price asc / desc) */}
        <div className="relative">
          <ArrowUpDown className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort menu"
            className="h-12 w-full appearance-none rounded-full border border-slate-200 bg-white pl-11 pr-10 text-sm font-bold text-[#141414] outline-none transition focus:border-[#f12f2b] lg:w-56"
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
      <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-6 py-3 text-sm font-extrabold uppercase tracking-wide transition ${
              activeTab === tab
                ? "bg-[#FFC107] text-[#141414] shadow-[0_10px_25px_rgba(255,193,7,0.35)]"
                : "border border-slate-200 bg-white text-[#141414] hover:border-[#f12f2b] hover:text-[#f12f2b]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ============ RESULT COUNT ============ */}
      <p className="mt-6 text-center text-sm text-slate-400">
        {filteredItems.length}{" "}
        {filteredItems.length === 1 ? "item" : "items"} found
      </p>

      {/* ============ EMPTY STATE (filter/search no result) ============ */}
      {filteredItems.length === 0 && (
        <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1E2] text-[#f12f2b]">
            <Pizza className="h-7 w-7" />
          </span>

          <h3 className="mt-4 text-lg font-extrabold text-[#141414]">
            {hasFilters ? "No items match your search" : "No items here yet"}
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {hasFilters
              ? "Try a different search term, category, or location."
              : "No pizzas in this category yet — check back soon!"}
          </p>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#f12f2b] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#d9201c]"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* ============ PIZZA CARD GRID ============ */}
      {filteredItems.length > 0 && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="group flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              {/* Item Image */}
              <div className="mb-5 flex h-48 w-full items-center justify-center overflow-hidden rounded-lg bg-[#FAF6EE]">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <Pizza className="h-16 w-16 text-[#f12f2b]/40" />
                )}
              </div>

              {/* Category badge + price */}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#FFF1E2] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#f12f2b]">
                  {item.category || "Others"}
                </span>

                <span className="text-lg font-extrabold text-[#f12f2b]">
                  ${Number(item.price || 0).toFixed(2)}
                </span>
              </div>

              {/* Item Name */}
              <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#141414] group-hover:text-[#f12f2b]">
                {item.name}
              </h3>

              {/* Description */}
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                {item.description || "Freshly made, just for you."}
              </p>

              {/* Location */}
              {item.location && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.location}
                </p>
              )}

              {/* Restaurant (vendor) info */}
              {(item.vendorName || item.vendorEmail) && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Store className="h-3.5 w-3.5" />
                  <span className="truncate">
                    {item.vendorName || item.vendorEmail}
                  </span>
                </p>
              )}

              {/* VIEW DETAILS BUTTON — logged-out -> Sign In; vendor -> customers only */}
              {isVendor ? (
                <button
                  type="button"
                  onClick={() =>
                    toast.error("Order is available to customers only.")
                  }
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-white transition hover:bg-[#f12f2b]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </button>
              ) : (
                <Link
                  href={isPending ? "#" : user ? `/menu/${item._id}` : "/login"}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-white transition hover:bg-[#f12f2b]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuGrid;
