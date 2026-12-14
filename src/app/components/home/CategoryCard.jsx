import Image from "next/image";
import Link from "next/link";
import React from "react";

import Reveal from "../motion/Reveal";

// ============================================================
// HOME — DYNAMIC SECTION 2: PIZZA CATEGORIES
// Doc: users can explore items by these 6 categories —
//   Classic Pizzas / Vegetarian Pizzas / Meat Lovers /
//   Specialty / Gourmet Pizzas / Sides & Appetizers /
//   Beverages & Desserts
// Proto card "/menu?category=..." link kore — Browse Menu ei
// category preselect kore (MenuGrid useSearchParams use kore).
// ============================================================

const categories = [
  {
    title: "Classic Pizzas",
    image: "/images/pizzas/pizza-13.jpg",
    alt: "Wood-fired classic margherita pizza",
  },
  {
    title: "Vegetarian Pizzas",
    image: "/images/pizzas/pizza-08.jpg",
    alt: "Vegetarian pizza with tomatoes and herbs",
  },
  {
    title: "Meat Lovers",
    image: "/images/pizzas/pizza-01.jpg",
    alt: "Meat lovers pizza with sausage and mushrooms",
  },
  {
    title: "Specialty / Gourmet Pizzas",
    image: "/images/pizzas/pizza-12.jpg",
    alt: "Gourmet pizza served on a marble board",
  },
  {
    title: "Sides & Appetizers",
    image: "/images/french-fry.png",
    alt: "Crispy french fries",
  },
  {
    title: "Beverages & Desserts",
    image: "/images/soft-drink.png",
    alt: "Cold soft drink with ice",
  },
];

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

export default function CategoryCards() {
  return (
    <section className="relative z-20 -mt-16 bg-transparent px-5 pb-16 sm:-mt-20 lg:-mt-[70px]">
      <div className="mx-auto max-w-[1300px]">
        <Reveal>
          <div className="mx-auto mb-8 max-w-2xl text-center lg:mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f12f2b]">
              Pizza Categories
            </p>

            <h2 className="mt-3 text-3xl font-black leading-[1.1] tracking-[-0.03em] text-[#141414] sm:text-4xl">
              Explore by <span className="text-[#f12f2b]">category</span>
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1  gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 3).map((category, index) => (
            <Reveal key={category.title} delay={(index % 3) * 0.08}>
              <article className="group relative isolate h-[420px] overflow-hidden rounded-[12px] bg-white shadow-[0_18px_35px_rgba(0,0,0,0.09)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_45px_rgba(0,0,0,0.14)]">
                {/* Red header with a deep curved lower edge */}
                <div className="absolute inset-x-0 top-0 h-[220px] rounded-b-[42%_28%] bg-[#f52f2b]" />

                <div className="relative z-10 flex flex-col items-center px-6 pt-[38px] text-center">
                  <h3 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                    {category.title}
                  </h3>

                  <Link
                    href={`/menu?category=${encodeURIComponent(category.title)}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-[#ffb900] px-[15px] py-[8px] text-[12px] font-extrabold text-white transition-colors duration-200 hover:bg-[#ffb900]"
                  >
                    <ArrowIcon />
                    SEE MENU
                  </Link>
                </div>

                {/* Circular product photo overlapping the red header */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-center pb-6">
                  <div className="h-[200px] w-[200px] overflow-hidden rounded-full bg-[#FFF1E2] ring-4 ring-[#ffb900] shadow-[0_14px_28px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:scale-[1.05]">
                    <Image
                      src={category.image}
                      alt={category.alt}
                      width={400}
                      height={400}
                      sizes="(max-width: 640px) 200px, 200px"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
