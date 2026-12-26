import Link from "next/link";
import {
  ArrowRight,
  Heart,
  MessageSquareText,
  Search,
  ShieldCheck,
} from "lucide-react";

import Reveal from "../motion/Reveal";

// ============================================================
// HOME — HOW BECHAKENA WORKS
// Four simple steps that explain the buyer + seller journey.
// ============================================================

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Find something you love",
    description:
      "Browse approved listings by category, search by name or description, and compare condition, price and location in one place.",
  },
  {
    number: "02",
    icon: MessageSquareText,
    title: "Connect with the seller",
    description:
      "Ask questions and agree on the handover or delivery details with a verified local seller before you commit.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Pay and order securely",
    description:
      "Complete your purchase through our protected checkout, then follow every update from your buyer dashboard.",
  },
  {
    number: "04",
    icon: Heart,
    title: "Enjoy it — or pass it on",
    description:
      "Receive your find, leave a review, and list it again when you're ready so quality things keep circulating.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-32 bg-paper py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">How BechaKena works</p>

            <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
              From first browse to{" "}
              <span className="text-brand-700">happy handover.</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-muted">
              Buying and selling locally should feel simple and safe. Here is
              how the marketplace works, whether you&apos;re hunting for a find
              or clearing some space.
            </p>
          </div>
        </Reveal>

        {/* ============ STEPS ============ */}
        <Reveal delay={0.05}>
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <li key={step.number} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card sm:p-7">
                    <div className="flex items-center justify-between gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-700 text-white shadow-[0_10px_20px_-12px_rgba(21,73,58,0.8)] transition group-hover:bg-brand-800">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>

                      <span className="font-mono text-[11px] font-semibold tracking-widest text-subtle">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-extrabold leading-snug tracking-[-0.02em] text-ink">
                      {step.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-6 text-muted">
                      {step.description}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </Reveal>

        {/* ============ QUICK LINK ============ */}
        <Reveal delay={0.08}>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 text-sm sm:flex-row">
            <Link
              href="/alllisting"
              className="group inline-flex items-center gap-2 font-bold text-brand-700 transition hover:text-brand-900"
            >
              Start browsing listings
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition group-hover:translate-x-1"
              />
            </Link>

            <span aria-hidden="true" className="hidden text-line sm:inline">
              •
            </span>

            <Link
              href="/about#how-it-works"
              className="font-bold text-brand-700 transition hover:text-brand-900"
            >
              Read more about BechaKena.com
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
