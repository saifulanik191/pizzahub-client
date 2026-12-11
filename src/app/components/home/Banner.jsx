import Image from "next/image";
import React from "react";

export default function Banner() {
  return (
    <section className="relative isolate min-h-[620px] pb-20 overflow-hidden bg-[#f5efe2] text-[#171717] lg:min-h-[740px]">
      {/* Subtle food-doodle texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 12% 30%, transparent 0 34px, #9b8d78 35px 37px, transparent 38px), radial-gradient(ellipse at 88% 72%, transparent 0 42px, #9b8d78 43px 45px, transparent 46px)",
          backgroundSize: "190px 170px, 230px 210px",
        }}
      />

      {/* Small decorative ingredients */}
      <span
        className="pointer-events-none absolute left-8 top-8 hidden text-5xl opacity-70 md:block"
        aria-hidden="true"
      >
        🍄
      </span>
      <span
        className="pointer-events-none absolute bottom-3 left-10 hidden -rotate-12 text-6xl md:block"
        aria-hidden="true"
      >
        🌶️
      </span>

      <div className="relative mx-auto grid min-h-[620px] container items-center gap-6 px-6 py-16 sm:px-10 lg:min-h-[740px] lg:grid-cols-[0.95fr_1.25fr] ">
        {/* Copy */}
        <div className="relative z-10 max-w-[570px] pt-8 lg:pt-0">
          <div className="mb-7 inline-flex items-center bg-[#f12f2b] px-4 py-2 text-sm font-bold text-white shadow-sm">
            Free Home Delivery 24 Hours
            <span className="ml-4 -mr-6 border-y-[18px] border-l-[14px] border-y-transparent border-l-[#f12f2b]" />
          </div>
          <h1 className="max-w-[590px] text-5xl font-black leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[68px]">
            ENJOY YOUR
            <br />
            PIZZA IN TOWN!
          </h1>

          <ul className="mt-7 space-y-3 text-base font-medium sm:text-lg">
            {[
              "Down aorem ipsum dolor",
              "Sit amet consectetur adipiscing",
              "Eliteytellus luctus nec",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f13b35] text-sm font-black text-white">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>

          <a
            href="#order"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#ffb900] px-8 py-4 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#f3a900]"
          >
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4l.6 3H21l-2 8.2a2 2 0 0 1-2 1.5H8a2 2 0 0 1-2-1.6L3.6 2H1V0h4.2l.5 2H23l-2.5 11H8.1l-.4-2H19l1.2-5H6.2L5.2 4Z" />
            </svg>
            ORDER NOW
          </a>
        </div>
        {/* Food image + offer */}
        <div className="relative mx-auto flex w-full  items-center justify-center lg:ml-auto">
          <Image
            width={600}
            height={400}
            src="/images/pizza.png"
            alt="Freshly baked pizza with tomatoes and basil"
            className="relative z-0 w-full ]"
          />
          <div className="absolute left-0 top-[30%] z-10 flex h-32 w-32 -rotate-6 flex-col items-center justify-center rounded-full bg-[#ffb900] text-white shadow-lg sm:left-[-2%] sm:h-40 sm:w-40">
            <span className="text-lg font-bold">Offer!</span>
            <span className="text-4xl font-black leading-none">$39</span>
          </div>
        </div>
      </div>

      {/* Buy button */}
      <a
        href="#order"
        className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-2 rounded-full bg-[#83bd3d] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#70a832] md:inline-flex"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6" />
          <circle cx="10" cy="20" r="1" />
          <circle cx="18" cy="20" r="1" />
        </svg>
        Buy Now
      </a>
    </section>
  );
}
