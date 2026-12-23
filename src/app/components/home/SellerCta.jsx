import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  CircleDollarSign,
  Tag,
} from "lucide-react";

import Reveal from "../motion/Reveal";

// ============================================================
// HOME — SELLER CTA BAND
// Replaces the legacy promo band with a marketplace seller story.
// ============================================================

const perks = [
  "Free to list — no upfront fees",
  "Buyers from your own neighbourhood",
  "You set the price and the handover",
];

const steps = [
  {
    icon: Camera,
    title: "Snap it",
    description: "Take a couple of clear, honest photos.",
  },
  {
    icon: Tag,
    title: "List it",
    description: "Add a description, condition and your price.",
  },
  {
    icon: CircleDollarSign,
    title: "Sell it",
    description: "Meet locally or ship once your item sells.",
  },
];

export default function SellerCta() {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="container-page">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-10 text-paper sm:px-10 sm:py-12 lg:px-14 lg:py-16">
            {/* Flat geometric accents */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full border border-accent-400/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[34%] top-8 h-3 w-3 rounded-full bg-accent-400"
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              {/* ============ COPY ============ */}
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent-300">
                  Sell on BechaKena.com
                </p>

                <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-paper sm:text-4xl lg:text-[44px]">
                  Cluttered corner?
                  <br />
                  <span className="text-accent-300">Turn it into cash.</span>
                </h2>

                <p className="mt-4 max-w-xl text-base leading-7 text-paper/70">
                  Your unwanted camera, chair or bike could be exactly what
                  someone nearby is searching for. Listing is simple, and you
                  stay in control from first photo to final handover.
                </p>

                <ul className="mt-6 space-y-2.5">
                  {perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-center gap-2.5 text-sm font-semibold text-paper/85"
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-accent-300"
                      />
                      {perk}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/signup" className="btn btn-accent h-12 px-6">
                    Start selling
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/about#how-it-works"
                    className="btn h-12 border border-white/15 bg-white/5 px-6 text-paper hover:border-white/30 hover:bg-white/10"
                  >
                    How it works
                  </Link>
                </div>
              </div>

              {/* ============ THREE STEPS PANEL ============ */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-paper/50">
                  Your listing in three steps
                </p>

                <ol className="mt-4 space-y-3">
                  {steps.map((step, index) => (
                    <li
                      key={step.title}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-brand-800/70 p-3 sm:gap-4 sm:p-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-400 text-ink sm:h-11 sm:w-11">
                        <step.icon aria-hidden="true" className="h-5 w-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-paper">
                          {step.title}
                        </p>
                        <p className="text-xs leading-5 text-paper/55 sm:text-[13px]">
                          {step.description}
                        </p>
                      </div>

                      <span className="ml-auto hidden font-mono text-[10px] text-paper/35 sm:block">
                        0{index + 1}
                      </span>
                    </li>
                  ))}
                </ol>

                <p className="mt-4 text-center text-[11px] leading-5 text-paper/45">
                  No storefront, no monthly fee — just a clean listing that
                  puts your item in front of local buyers.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
