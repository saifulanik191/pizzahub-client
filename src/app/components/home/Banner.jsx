import Image from "next/image";
import Link from "next/link";
import React from "react";

import Reveal from "../motion/Reveal";

// ============================================================
// HOME — HERO BANNER
// Doc: clear headline, short description, CTA "Explore Pizza Menu"
// ( -> /menu ), pizza-themed background. Framer Motion Reveal diye
// subtle entrance animation.
// ============================================================

const bullets = [
  "Approved local pizzerias only",
  "Free home delivery, 24 hours",
  "Live order tracking in your dashboard",
];

export default function Banner() {
  return (
    <section className="relative isolate min-h-[620px] overflow-hidden bg-[#f5efe2] pb-20 text-[#171717] lg:min-h-[740px]">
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
        aria-hidden="true"
        className="pointer-events-none absolute left-8 top-8 hidden text-5xl opacity-70 md:block"
      >
        🍄
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-10 hidden -rotate-12 text-6xl md:block"
      >
        🌶️
      </span>

      <div className="container relative mx-auto grid min-h-[620px] items-center gap-6 px-6 py-16 sm:px-10 lg:min-h-[740px] lg:grid-cols-[0.95fr_1.25fr]">
        {/* ============ COPY ============ */}
        <Reveal className="relative z-10 max-w-[570px] pt-8 lg:pt-0">
          <div className="mb-7 inline-flex items-center bg-[#f12f2b] px-4 py-2 text-sm font-bold text-white shadow-sm">
            Free Home Delivery 24 Hours
            <span className="ml-4 -mr-6 border-y-[18px] border-l-[14px] border-y-transparent border-l-[#f12f2b]" />
          </div>

          <h1 className="max-w-[590px] text-5xl font-black leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[64px]">
            HOT &amp; FRESH PIZZA
            <br />
            DELIVERED TO YOUR DOOR
          </h1>

          <p className="mt-5 max-w-[520px] text-base font-medium leading-7 text-[#4c463f] sm:text-lg">
            Browse menus from local pizzerias, pick your favorite, and order
            with a delivery date and address — the vendor confirms it in
            minutes.
          </p>

          <ul className="mt-6 space-y-3 text-base font-medium sm:text-lg">
            {bullets.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f13b35] text-sm font-black text-white">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>

          {/* ============ CTA — doc: "Explore Pizza Menu" -> /menu ============ */}
          <Link
            href="/menu"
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
            EXPLORE PIZZA MENU
          </Link>
        </Reveal>

        {/* ============ FOOD IMAGE + OFFER ============ */}
        <Reveal
          delay={0.15}
          className="relative mx-auto flex w-full items-center justify-center lg:ml-auto"
        >
          <Image
            width={600}
            height={400}
            src="/images/pizza.png"
            alt="Freshly baked pizza with tomatoes and basil"
            className="relative z-0 w-full"
            priority
          />

          <div className="absolute left-0 top-[30%] z-10 flex h-32 w-32 -rotate-6 flex-col items-center justify-center rounded-full bg-[#ffb900] text-white shadow-lg sm:left-[-2%] sm:h-40 sm:w-40">
            <span className="text-lg font-bold">Offer!</span>
            <span className="text-4xl font-black leading-none">$39</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
