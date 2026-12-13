"use client";

// ============ NEW COMPONENT ============
// Eta holo main site er pizza menu er "tab + card" wala hishebe (Image 2 er design).
// Categories (tabs) item gulor thekei auto banabe — kono approval/conditional system na.
// groups/page.jsx (ar /menu page) ei component ke data diye call kore.

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Pizza, MapPin } from "lucide-react";

const MenuGrid = ({ items = [] }) => {
  // Active tab state — shurute "ALL" thakbe
  const [activeTab, setActiveTab] = useState("ALL");

  // ============ TAB LIST ============
  // Shob item er category theke duplicate chara tabs banano hocche
  const tabs = useMemo(() => {
    const cats = [];
    items.forEach((item) => {
      const cat = item.category || "Others";
      if (!cats.includes(cat)) cats.push(cat);
    });
    return ["ALL", ...cats];
  }, [items]);

  // ============ ACTIVE TAB ONUJAYI ITEM FILTER ============
  const filteredItems =
    activeTab === "ALL"
      ? items
      : items.filter((item) => (item.category || "Others") === activeTab);

  return (
    <div className="mx-auto w-full max-w-[1300px] px-4 sm:px-6 lg:px-8">
      {/* ============ CATEGORY TABS (Image 2 er moton pill buttons) ============ */}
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

      {/* ============ EMPTY STATE ============ */}
      {filteredItems.length === 0 && (
        <div className="mx-auto mt-14 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF1E2] text-[#f12f2b]">
            <Pizza className="h-7 w-7" />
          </span>

          <h3 className="mt-4 text-lg font-extrabold text-[#141414]">
            No items here yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            No pizzas in this category yet — check back soon!
          </p>
        </div>
      )}

      {/* ============ PIZZA CARD GRID (Image 2 er moton 4 column) ============ */}
      {filteredItems.length > 0 && (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <Link
              key={item._id}
              href={`/menu/${item._id}`}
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

              {/* Item Name */}
              <h3 className="text-xl font-extrabold leading-snug text-[#141414] group-hover:text-[#f12f2b]">
                {item.name}
              </h3>

              {/* Description */}
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                {item.description || "Freshly made, just for you."}
              </p>

              {/* Location (choto) */}
              {item.location && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {item.location}
                </p>
              )}

              {/* Price — lal rong e, Image 2 er moton */}
              <p className="mt-5 text-2xl font-extrabold text-[#f12f2b]">
                ${Number(item.price || 0).toFixed(2)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuGrid;
