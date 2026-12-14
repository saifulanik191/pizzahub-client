"use client";

// ============================================================
// HOME — "WHY CHOOSE PIZZAHUB?" SECTION
// Six reason cards in the site's own style: white band, cream
// cards (#FAF6EE), red accents (#f12f2b), font-black headline.
// ============================================================

import { Bike, Flame, MapPin, ShieldCheck, Store, Zap } from "lucide-react";

import Reveal from "../motion/Reveal";

const reasons = [
  {
    icon: Flame,
    title: "Baked Fresh, Always",
    desc: "Every pizza goes into the oven only after you order — nothing ever sits under a heat lamp.",
  },
  {
    icon: Bike,
    title: "Free Delivery, 24 Hours",
    desc: "Free home delivery around the clock, seven days a week — day or night.",
  },
  {
    icon: Store,
    title: "Real Neighborhood Shops",
    desc: "Every menu comes from a local pizzeria that mixes and bakes its own dough.",
  },
  {
    icon: Zap,
    title: "Order in Three Taps",
    desc: "Pick a pizza, tap Order Now, confirm your quantity — dinner is on the way.",
  },
  {
    icon: MapPin,
    title: "Track Every Order",
    desc: "Watch your order move from pending to accepted right inside your dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "No Hidden Fees",
    desc: "Clear prices on every card, and a free plan that stays free for every vendor.",
  },
];

export default function WhyChoose() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto container px-4 sm:px-6 lg:px-8">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f12f2b]">
              The PizzaHub difference
            </p>

            <h2 className="mt-4 text-4xl font-black leading-[1.08] tracking-[-0.04em] text-[#141414] sm:text-5xl">
              Why choose <span className="text-[#f12f2b]">PizzaHub?</span>
            </h2>

            <p className="mt-4 text-[#77716C]">
              Fresh dough, honest prices and a delivery rider who never sleeps —
              here is what makes the difference.
            </p>
          </div>
        </Reveal>

        {/* ============ REASON CARDS ============ */}
        <Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason) => {
              const Icon = reason.icon;

              return (
                <article
                  key={reason.title}
                  className="group rounded-xl border border-[#E9DDCA] bg-[#FAF6EE] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#f12f2b] hover:bg-white hover:shadow-lg"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-[#f12f2b] ring-1 ring-[#E9DDCA] transition group-hover:bg-[#f12f2b] group-hover:text-white group-hover:ring-[#f12f2b]">
                    <Icon className="h-6 w-6" />
                  </span>

                  <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#141414]">
                    {reason.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#77716C]">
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
