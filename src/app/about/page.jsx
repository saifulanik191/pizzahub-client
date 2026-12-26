import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  Heart,
  Leaf,
  MessageSquareText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Wallet,
} from "lucide-react";

import Logo from "../components/brand/Logo";
import Reveal from "../components/motion/Reveal";

export const metadata = {
  title: "About Us",
  description:
    "Learn about BechaKena.com — a trusted community marketplace to buy and sell new and used products, built around fair prices, verified sellers and sustainable shopping.",
};

const howItWorks = [
  {
    step: "01",
    title: "Discover something you love",
    description:
      "Search by keyword, browse categories or filter by location, condition and price to find the right item nearby.",
    icon: Search,
  },
  {
    step: "02",
    title: "Connect with the seller",
    description:
      "Every seller on BechaKena.com is reviewed before listings go live, so you always know who you are buying from.",
    icon: MessageSquareText,
  },
  {
    step: "03",
    title: "Pay securely",
    description:
      "Complete your purchase through a protected payment flow, with a clear receipt and order updates in your dashboard.",
    icon: Wallet,
  },
  {
    step: "04",
    title: "Enjoy it — or pass it on",
    description:
      "Receive your item, leave a review, and when you are ready, list it again so it keeps on circulating.",
    icon: Heart,
  },
];

const values = [
  {
    title: "Trust comes first",
    description:
      "Verified sellers, clear listing details and transparent order updates. No surprises, no hidden fees.",
    icon: ShieldCheck,
  },
  {
    title: "Honest condition labels",
    description:
      "Every item is described as it really is — so buyers know exactly what they are getting and sellers build a reputation they can be proud of.",
    icon: BadgeCheck,
  },
  {
    title: "Community over clutter",
    description:
      "We connect neighbours, not anonymous warehouses. Local deals mean shorter trips, faster handovers and real conversations.",
    icon: Handshake,
  },
  {
    title: "Less waste, more value",
    description:
      "The most sustainable product is the one already made. Every second-hand purchase keeps useful things out of landfill.",
    icon: Leaf,
  },
];

const sellerPoints = [
  "Create a free account and choose the seller option",
  "List your item with clear photos and an honest description",
  "Set your own price and respond to buyer questions",
  "Hand over or ship once the order is confirmed",
];

const buyerPoints = [
  "Browse approved listings from local sellers",
  "Compare condition, price and location in one place",
  "Pay securely and track every order in your dashboard",
  "Leave a review to help the community shop with confidence",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(21,73,58,0.12) 1px, transparent 1.2px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="container-page relative grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <Reveal>
            <p className="eyebrow">About BechaKena.com</p>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[58px]">
              A simpler way to buy and sell{" "}
              <span className="text-brand-700">locally.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
              BechaKena.com started with a simple idea: the things we no longer
              need are often exactly what someone else is looking for. We bring
              those two people together in one clean, trustworthy marketplace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/alllisting" className="btn btn-primary h-12 px-6">
                Browse Listings
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link href="/signup" className="btn btn-secondary h-12 px-6">
                <Store aria-hidden="true" className="h-4 w-4" />
                Start Selling
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-[2rem] bg-brand-900 p-7 text-paper shadow-lift sm:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-accent-400/10"
              />

              <div className="relative">
                <Logo theme="dark" size="lg" withTagline />

                <p className="mt-8 max-w-md font-display text-2xl font-bold leading-snug tracking-[-0.02em] text-paper sm:text-[28px]">
                  &ldquo;Buy smart. Sell easy. Love it twice.&rdquo;
                </p>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                    <ShoppingBag
                      aria-hidden="true"
                      className="h-5 w-5 text-accent-300"
                    />
                    <p className="mt-3 text-sm font-bold text-paper">
                      For buyers
                    </p>
                    <p className="mt-1 text-xs leading-5 text-paper/60">
                      Great finds, fair prices and clear listings.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                    <Tag
                      aria-hidden="true"
                      className="h-5 w-5 text-accent-300"
                    />
                    <p className="mt-3 text-sm font-bold text-paper">
                      For sellers
                    </p>
                    <p className="mt-1 text-xs leading-5 text-paper/60">
                      A free shopfront for the things you no longer use.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how-it-works" className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow justify-center">How it works</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
                Four simple steps from &ldquo;maybe&rdquo; to{" "}
                <span className="text-brand-700">&ldquo;mine.&rdquo;</span>
              </h2>
              <p className="mt-4 text-muted">
                Whether you are clearing space or hunting for a bargain, the
                whole journey stays transparent from first click to handover.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {howItWorks.map((item, index) => (
              <Reveal key={item.step} delay={index * 0.06}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-paper p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-700 text-white">
                      <item.icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold tracking-widest text-subtle">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold leading-snug text-ink">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ BUYER / SELLER SPLIT ============ */}
      <section className="container-page py-14 sm:py-16 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <article className="h-full rounded-3xl border border-line bg-white p-7 shadow-[0_1px_0_rgba(20,32,28,0.03)] sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800">
                <ShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
                For buyers
              </span>

              <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.035em] text-ink">
                Better things, for less.
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted">
                Skip the markup of new. Find well-cared-for items from people
                in your community and make them yours with confidence.
              </p>

              <ul className="mt-6 space-y-3">
                {buyerPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm leading-6 text-ink/85"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                      <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                href="/alllisting"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
              >
                Browse Listings
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </article>
          </Reveal>

          <Reveal delay={0.08}>
            <article className="h-full rounded-3xl border border-line bg-white p-7 shadow-[0_1px_0_rgba(20,32,28,0.03)] sm:p-9">
              <span className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1.5 text-xs font-bold text-accent-600">
                <Store aria-hidden="true" className="h-3.5 w-3.5" />
                For sellers
              </span>

              <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.035em] text-ink">
                Make room. Make a little income.
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted">
                Turn the things gathering dust into someone else&apos;s
                favourite find. Listing is free and takes just a few minutes.
              </p>

              <ul className="mt-6 space-y-3">
                {sellerPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm leading-6 text-ink/85"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-600">
                      <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-900"
              >
                Become a seller
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ============ VALUES ============ */}
      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="container-page">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow justify-center">What we stand for</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
                Built on trust, not guesswork.
              </h2>
              <p className="mt-4 text-muted">
                A marketplace only works when both sides feel safe. These are
                the principles behind every decision we make.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.05}>
                <article className="flex h-full gap-4 rounded-3xl border border-line bg-paper p-6 sm:p-7">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-white">
                    <value.icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-ink">
                      {value.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted">
                      {value.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="container-page pb-16 pt-2 sm:pb-20">
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-brand-900 px-6 py-10 text-center text-paper sm:px-10 sm:py-12">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent-300">
              Ready when you are
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl">
              Give your things a second story.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-paper/65">
              Join BechaKena.com today — browse thousands of new and used finds or
              open your own seller account in minutes.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="btn btn-accent h-12 px-6">
                Create your account
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="btn h-12 border border-white/15 bg-white/5 px-6 text-paper hover:border-white/30 hover:bg-white/10"
              >
                Talk to our team
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
