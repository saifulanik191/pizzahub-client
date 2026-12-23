"use client";

// ============================================================
// HOME — "WHY BECHAKENA.COM?" SECTION
// Six marketplace trust cards in the site's clean card style.
// ============================================================

import {
  BadgeCheck,
  MapPin,
  MessageSquareText,
  Recycle,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import Reveal from "../motion/Reveal";

const reasons = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    desc: "Every seller is reviewed before their listings go live, so you always know who you're buying from.",
  },
  {
    icon: BadgeCheck,
    title: "Clear, honest listings",
    desc: "Photos, condition, price and location are up front — no fine print and no surprises.",
  },
  {
    icon: Wallet,
    title: "Protected payments",
    desc: "Pay securely through BechaKena.com and keep a clear record of every order in one place.",
  },
  {
    icon: MapPin,
    title: "Local & convenient",
    desc: "Buy from people nearby for quick handovers, shorter delivery trips and fewer miles.",
  },
  {
    icon: MessageSquareText,
    title: "Real conversations",
    desc: "Ask questions, agree on pickup or delivery, and keep every order update in one thread.",
  },
  {
    icon: Recycle,
    title: "Better for the planet",
    desc: "Every item bought or sold on BechaKena gives a quality product a second life and keeps it out of landfill.",
  },
];

export default function WhyChoose() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Why BechaKena.com</p>

            <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
              Marketplace convenience,{" "}
              <span className="text-brand-700">neighbourly trust.</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-muted">
              Second-hand shopping should feel exciting, not risky. Here is how
              we make every exchange feel safe and simple.
            </p>
          </div>
        </Reveal>

        {/* ============ REASON CARDS ============ */}
        <Reveal delay={0.05}>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {reasons.map((reason, index) => {
              const Icon = reason.icon;

              return (
                <article
                  key={reason.title}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-card sm:p-7"
                >
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-subtle">
                    0{index + 1}
                  </span>

                  <span className="mt-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand-700 text-white shadow-[0_10px_20px_-12px_rgba(21,73,58,0.8)]">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>

                  <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                    {reason.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    {reason.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
