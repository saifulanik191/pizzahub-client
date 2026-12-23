import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BadgeCheck,
  Bike,
  Camera,
  CheckCircle2,
  Heart,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";

import Reveal from "../motion/Reveal";

// ============================================================
// HOME — HERO BANNER
// Marketplace-first hero with product card collage built from
// icon illustrations (no external images needed).
// ============================================================

const trustPoints = [
  "Verified sellers",
  "Secure payments",
  "Local pickup & delivery",
];

export default function Banner() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line/60 bg-paper">
      {/* Subtle dot-grid texture, fading toward the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_78%)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(21,73,58,0.14) 1px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="container-page relative grid items-center gap-10 py-12 sm:gap-12 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:py-20 xl:py-24">
        {/* ============ COPY ============ */}
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.13em] text-brand-700 shadow-sm sm:text-[11px]">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-accent-500" />
            The community marketplace for new &amp; used goods
          </span>

          <h1 className="mt-5 font-display text-[42px] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[60px] xl:text-[68px]">
            Buy smart.
            <br />
            Sell easy.
            <br />
            <span className="relative inline-block text-brand-700">
              Love it twice.
              <svg
                aria-hidden="true"
                viewBox="0 0 260 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-accent-400"
              >
                <path
                  d="M3 8.5C58 3.5 142 2.5 257 6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            BechaKena.com brings local buyers and sellers together in one
            trustworthy place. Discover quality new and used products for less —
            or clear some space and turn the things you no longer use into
            someone else&apos;s favourite thing.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/menu" className="btn btn-primary h-12 px-6 text-base">
              Browse Listings
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>

            <Link
              href="/signup"
              className="btn btn-secondary h-12 px-6 text-base"
            >
              <Tag aria-hidden="true" className="h-4 w-4 text-brand-700" />
              Start Selling
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-line pt-6 text-sm font-semibold text-ink/75">
            {trustPoints.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-brand-600"
                />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* ============ PRODUCT CARD COLLAGE ============ */}
        <Reveal delay={0.12} className="relative">
          <div className="relative mx-auto aspect-[5/4.3] w-full max-w-[540px]">
            {/* Flat geometric accents */}
            <div
              aria-hidden="true"
              className="absolute left-[10%] top-[6%] h-[72%] w-[72%] rounded-full border border-dashed border-brand-300/70"
            />
            <div
              aria-hidden="true"
              className="absolute right-[2%] top-[1%] h-20 w-20 rounded-full bg-accent-100 sm:h-24 sm:w-24"
            />

            {/* MAIN CARD — CAMERA */}
            <div className="absolute left-0 top-[8%] z-10 w-[56%] rotate-[-2deg] rounded-[22px] border border-line bg-white p-2.5 shadow-lift sm:rounded-[26px] sm:p-3.5">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[16px] bg-brand-50 sm:rounded-[18px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1/3 bg-brand-100/70"
                />
                <Camera
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="relative h-[68px] w-[68px] text-brand-700 sm:h-24 sm:w-24"
                />

                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-brand-700 shadow-sm sm:left-3 sm:top-3 sm:text-[10px]">
                  Electronics
                </span>

                <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-accent-500 shadow-sm sm:right-3 sm:top-3">
                  <Heart aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="px-1 pb-0.5 pt-2.5 sm:pt-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-extrabold leading-snug text-ink sm:text-base">
                    Mirrorless camera
                  </p>
                  <p className="shrink-0 text-[13px] font-extrabold text-brand-700 sm:text-base">
                    $340
                  </p>
                </div>

                <p className="mt-0.5 text-[10px] font-semibold text-muted sm:text-xs">
                  Like new · Dhanmondi, Dhaka
                </p>

                <div className="mt-2.5 flex items-center gap-2 sm:mt-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-[9px] font-bold text-white">
                    SR
                  </span>
                  <span className="truncate text-[10px] font-semibold text-muted sm:text-xs">
                    Sadia R. · Verified seller
                  </span>
                  <BadgeCheck
                    aria-hidden="true"
                    className="ml-auto h-4 w-4 shrink-0 text-brand-600"
                  />
                </div>
              </div>
            </div>

            {/* TOP-RIGHT MINI CARD — ARMCHAIR */}
            <div className="absolute right-0 top-0 z-20 w-[39%] rotate-[3deg] rounded-[20px] border border-line bg-white p-2.5 shadow-card sm:rounded-[22px] sm:p-3">
              <div className="flex aspect-[4/3] items-center justify-center rounded-[14px] bg-accent-50">
                <Armchair
                  aria-hidden="true"
                  strokeWidth={1.4}
                  className="h-9 w-9 text-accent-600 sm:h-14 sm:w-14"
                />
              </div>
              <p className="mt-2 truncate text-[11px] font-extrabold text-ink sm:text-sm">
                Vintage armchair
              </p>
              <p className="text-[10px] font-bold text-brand-700 sm:text-xs">
                $120 · Good
              </p>
            </div>

            {/* BOTTOM-RIGHT MINI CARD — BIKE */}
            <div className="absolute bottom-[5%] right-[2%] z-20 w-[41%] rotate-[-2deg] rounded-[20px] border border-line bg-white p-2.5 shadow-card sm:rounded-[22px] sm:p-3">
              <div className="flex aspect-[4/3] items-center justify-center rounded-[14px] bg-brand-900">
                <Bike
                  aria-hidden="true"
                  strokeWidth={1.4}
                  className="h-10 w-10 text-accent-300 sm:h-16 sm:w-16"
                />
              </div>
              <p className="mt-2 truncate text-[11px] font-extrabold text-ink sm:text-sm">
                City road bike
              </p>
              <p className="text-[10px] font-bold text-brand-700 sm:text-xs">
                $210 · Very good
              </p>
            </div>

            {/* FLOATING TRUST BADGE */}
            <div className="absolute bottom-0 left-[2%] z-30 flex items-center gap-2 rounded-2xl border border-line bg-white px-2.5 py-2 shadow-lift sm:gap-3 sm:px-4 sm:py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white sm:h-9 sm:w-9">
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[11px] font-extrabold leading-tight text-ink sm:text-xs">
                  Buyer protection
                </span>
                <span className="block text-[9px] font-medium text-muted sm:text-[11px]">
                  Secure payments, every time
                </span>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
