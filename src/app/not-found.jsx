import React from "react";
import Link from "next/link";
import { ArrowLeft, Search, Tag } from "lucide-react";

import Logo from "./components/brand/Logo";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[75vh] items-center justify-center overflow-hidden bg-paper px-4 py-16 text-center text-ink">
      {/* Subtle dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(21,73,58,0.14) 1px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Flat geometric accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-brand-200/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent-100/60"
      />

      {/* Marketplace accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-10 top-10 hidden h-12 w-12 rotate-[-10deg] items-center justify-center rounded-2xl border border-line bg-white text-brand-700 shadow-card md:flex"
      >
        <Tag className="h-5 w-5" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-12 hidden h-12 w-12 rotate-[8deg] items-center justify-center rounded-2xl border border-line bg-white text-accent-500 shadow-card md:flex"
      >
        <Search className="h-5 w-5" />
      </span>

      {/* ============ 404 CONTENT ============ */}
      <div className="relative z-10 flex flex-col items-center">
        <Link href="/" aria-label="BechaKena.com — home" className="rounded-xl">
          <Logo size="md" />
        </Link>

        <p
          aria-hidden="true"
          className="mt-8 font-display text-[104px] font-extrabold leading-none tracking-[-0.06em] text-brand-700 sm:text-[140px]"
        >
          4<span className="text-accent-400">0</span>4
        </p>

        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          This page has found a new home.
        </h1>

        <p className="mt-4 max-w-[440px] text-base leading-7 text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back to something worth finding.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary h-12 px-6">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back home
          </Link>

          <Link href="/alllisting" className="btn btn-secondary h-12 px-6">
            Browse listings
          </Link>
        </div>
      </div>
    </main>
  );
}
