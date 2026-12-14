"use client";

// ============================================================
// HOME — "CUSTOMER TESTIMONIALS" SECTION
// Three review cards: star rating, quote, avatar + name + role.
// Cream band (#FAF6EE) so it sits between the white "Why choose"
// section and the dark CTA.
// ============================================================

import { Star } from "lucide-react";

import Reveal from "../motion/Reveal";

const testimonials = [
  {
    quote:
      "The Margherita arrived bubbling hot in under twenty minutes. Best pizza in Dhanmondi, no contest.",
    name: "Rafi Ahmed",
    role: "Regular customer · Dhanmondi",
    initials: "RA",
    avatar: "bg-[#f12f2b] text-white",
  },
  {
    quote:
      "I run a small shop and PizzaHub put my menu in front of hundreds of hungry customers in a single week.",
    name: "Nusrat Karim",
    role: "Vendor · Gulshan",
    initials: "NK",
    avatar: "bg-[#FFC107] text-[#141414]",
  },
  {
    quote:
      "Order tracking is the best part — I always know exactly when dinner is arriving, right from my dashboard.",
    name: "Tanvir Hasan",
    role: "Food blogger · Banani",
    initials: "TH",
    avatar: "bg-[#141414] text-white",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#FAF6EE] py-16 sm:py-20">
      <div className="mx-auto container px-4 sm:px-6 lg:px-8">
        {/* ============ SECTION HEADER ============ */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f12f2b]">
            Customer testimonials
          </p>

          <h2 className="mt-4 text-4xl font-black leading-[1.08] tracking-[-0.04em] text-[#141414] sm:text-5xl">
            Pizza people <span className="text-[#f12f2b]">talk about us.</span>
          </h2>

          <p className="mt-4 text-[#77716C]">
            Real orders, real reviews — straight from the customers and vendors
            who use PizzaHub every day.
          </p>
        </div>

        {/* ============ REVIEW CARDS ============ */}
        <Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col rounded-xl border border-[#E9DDCA] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* STAR RATING */}
                <div className="flex gap-1" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className="h-4 w-4 fill-[#FFC107] text-[#FFC107]"
                    />
                  ))}
                </div>

                {/* QUOTE */}
                <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-[#242424]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>

                {/* AUTHOR */}
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#EDE3D9] pt-5">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${item.avatar}`}
                  >
                    {item.initials}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#141414]">
                      {item.name}
                    </p>

                    <p className="truncate text-xs text-[#A39A8F]">
                      {item.role}
                    </p>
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
