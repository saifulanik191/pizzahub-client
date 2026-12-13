import Image from "next/image";
import React from "react";
import Link from "next/link"; // CHANGED: /menu Link er jonno
import { ArrowRight } from "lucide-react";

export default function MenuCard() {
  return (
    <section className="relative isolate overflow-hidden bg-[#141414] text-white">
      {/* Subtle doodle texture, same technique as the hero banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 12% 30%, transparent 0 34px, #ffffff 35px 37px, transparent 38px), radial-gradient(ellipse at 88% 72%, transparent 0 42px, #ffffff 43px 45px, transparent 46px)",
          backgroundSize: "190px 170px, 230px 210px",
        }}
      />

      <div className="relative mx-auto container grid items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-10 lg:py-24">
        {/* ============ COPY ============ */}
        <div className="max-w-[560px]">
          <h2 className="text-4xl font-black leading-[1.1] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            We Have <span className="text-[#FFA500]">Excellent</span>
            <br className="hidden sm:block" /> Of{" "}
            <span className="text-[#FFA500]">Quality</span> Pizza
          </h2>

          {/* CHANGED: `<a>` → `<Link>` (lint rule — /menu ekhon real page) */}
          <Link
            href="/menu"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#f12f2b] px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#d9201c]"
          >
            See All Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* ============ PIZZA + THOUGHT BUBBLE ============ */}
        <div className="relative mx-auto flex w-full max-w-[520px] items-center justify-center">
          {/* "40% off" thought bubble */}
          <div className="absolute -top-6 left-0 z-20 h-36 w-44 sm:h-40 sm:w-52">
            {/* Cloud lobes (overlapping white circles form one blob) */}
            <span className="absolute left-1/2 top-1/2 h-24 w-36 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-white sm:h-28 sm:w-44" />
            <span className="absolute left-3 top-2 h-16 w-16 rounded-full bg-white sm:h-20 sm:w-20" />
            <span className="absolute right-5 top-1 h-20 w-20 rounded-full bg-white sm:h-24 sm:w-24" />
            <span className="absolute bottom-2 left-7 h-16 w-16 rounded-full bg-white sm:h-20 sm:w-20" />
            <span className="absolute bottom-3 right-7 h-16 w-16 rounded-full bg-white sm:h-20 sm:w-20" />

            {/* Bubble text */}
            <div className="relative z-10 flex h-full flex-col items-center justify-center leading-none">
              <span className="text-3xl font-black text-[#f12f2b] sm:text-4xl">
                40%
              </span>
              <span className="mt-1.5 text-2xl font-black text-[#141414] sm:text-3xl">
                off
              </span>
            </div>

            {/* Trailing bubbles toward the pizza */}
            <span className="absolute -bottom-3 right-3 h-4 w-4 rounded-full bg-white" />
            <span className="absolute -bottom-8 right-0 h-2.5 w-2.5 rounded-full bg-white" />
          </div>

          {/* Circular pizza image */}
          <div className="relative aspect-square w-full max-w-[440px] overflow-hidden rounded-full shadow-[0_0_70px_rgba(241,47,43,0.28)] ring-4 ring-[#f12f2b]/30">
            <Image
              src="/images/maxican-pizza.png"
              alt="Freshly baked vegetable pizza with olives, feta and broccoli"
              width={440}
              height={440}
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
