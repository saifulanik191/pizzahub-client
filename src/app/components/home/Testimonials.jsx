"use client";

// ============================================================
// HOME — "COMMUNITY STORIES" SECTION
// Three review cards: star rating, quote, avatar + name + role.
// ============================================================

import { Star } from "lucide-react";

import Reveal from "../motion/Reveal";

const testimonials = [
  {
    quote:
      "I found a barely-used camera for half the price of a new one — and it was a ten-minute bike ride away. It felt like a proper find.",
    name: "Rafi Ahmed",
    role: "Buyer · Dhanmondi, Dhaka",
    initials: "RA",
    avatar: "bg-brand-700 text-white",
  },
  {
    quote:
      "My old bookshelves were taking up space. I listed them on a Sunday and they were gone by Wednesday — to a student two streets over.",
    name: "Nusrat Karim",
    role: "Seller · Gulshan, Dhaka",
    initials: "NK",
    avatar: "bg-accent-400 text-ink",
  },
  {
    quote:
      "The order updates are clear and the seller answered every question before I paid. That is exactly how second-hand shopping should feel.",
    name: "Tanvir Hasan",
    role: "Buyer · Banani, Dhaka",
    initials: "TH",
    avatar: "bg-brand-900 text-paper",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="container-page">
        {/* ============ SECTION HEADER ============ */}
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Community stories</p>

            <h2 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-4xl lg:text-[44px]">
              Loved once. <span className="text-brand-700">Loved again.</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-muted">
              Real finds, real handovers — straight from the buyers and sellers
              who make BechaKena.com feel like a neighbourhood.
            </p>
          </div>
        </Reveal>

        {/* ============ REVIEW CARDS ============ */}
        <Reveal delay={0.05}>
          <div className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-6">
            {testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(20,32,28,0.03)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card sm:p-7"
              >
                {/* STAR RATING */}
                <div className="flex gap-1" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      aria-hidden="true"
                      className="h-4 w-4 fill-accent-400 text-accent-400"
                    />
                  ))}
                </div>

                {/* QUOTE */}
                <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-ink/85">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                {/* AUTHOR */}
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line-soft pt-5">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${item.avatar}`}
                  >
                    {item.initials}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-ink">
                      {item.name}
                    </p>

                    <p className="truncate text-xs text-muted">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
