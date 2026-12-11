import React from "react";
import Link from "next/link";
import { ArrowLeft, Pizza } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#f5efe2] px-4 py-16 text-center text-[#242424]">
      {/* ============ BACKGROUND DECORATION (hero-style doodle texture) ============ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 12% 30%, transparent 0 34px, #9b8d78 35px 37px, transparent 38px), radial-gradient(ellipse at 88% 72%, transparent 0 42px, #9b8d78 43px 45px, transparent 46px)",
          backgroundSize: "190px 170px, 230px 210px",
        }}
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#FFC107]/25 blur-[100px]" />

        <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#B92D24]/15 blur-[100px]" />
      </div>

      {/* Subtle food accents, matching the hero banner */}
      <span
        className="pointer-events-none absolute left-8 top-8 hidden text-5xl opacity-70 md:block"
        aria-hidden="true"
      >
        🍕
      </span>
      <span
        className="pointer-events-none absolute bottom-6 right-10 hidden -rotate-12 text-5xl opacity-70 md:block"
        aria-hidden="true"
      >
        🌶️
      </span>

      {/* ============ 404 CONTENT ============ */}
      <div className="relative z-10 flex flex-col items-center">
        {/* PIZZAHUB LOGO (same lockup as the header) */}
        <Link
          href="/"
          aria-label="PizzaHub Home"
          className="flex items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC107] text-[#B92D24] shadow-sm">
            <Pizza className="h-6 w-6" strokeWidth={2.2} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#242424]">
            Pizza<span className="text-[#B92D24]">Hub</span>
          </span>
        </Link>

        {/* BIG 404 */}
        <p
          aria-hidden="true"
          className="mt-8 bg-gradient-to-r from-[#B92D24] via-[#f12f2b] to-[#FFC107] bg-clip-text text-[110px] font-black leading-none tracking-[-0.05em] text-transparent sm:text-[150px]"
        >
          404
        </p>

        {/* HEADING (hero heading style) */}
        <h1 className="mt-4 text-4xl font-black tracking-[-0.03em] text-[#242424] sm:text-5xl">
          Page Not Found
        </h1>

        <span
          aria-hidden="true"
          className="mt-5 block h-[3px] w-16 rounded-full bg-gradient-to-r from-[#B92D24] via-[#B92D24] to-[#FFC107]"
        />

        <p className="mt-5 max-w-[440px] text-base leading-7 text-[#77716C]">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to a fresh, hot slice.
        </p>

        {/* BACK HOME BUTTON (home page CTA style) */}
        <Link
          href="/"
          className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#B92D24] px-8 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#98231D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back Home
        </Link>
      </div>
    </main>
  );
}
