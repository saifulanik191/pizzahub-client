"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

import Logo from "./brand/Logo";

// ============================================================
// BECHAKENA.COM — SITE FOOTER
// Newsletter UI + navigation + contact info + social links.
// ============================================================

const exploreLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/menu" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const marketplaceLinks = [
  { name: "Start Selling", href: "/signup" },
  { name: "Become a Seller", href: "/become-seller" },
  { name: "Seller Dashboard", href: "/dashboard/vendor" },
  { name: "My Orders", href: "/dashboard/customer" },
  { name: "Help & FAQ", href: "/contact#faq" },
];

const contactInfo = [
  {
    icon: MapPin,
    label: "Visit us",
    lines: ["House 12, Road 5, Dhanmondi", "Dhaka 1205, Bangladesh"],
  },
  {
    icon: Phone,
    label: "Call us",
    lines: ["+880 1700-000000"],
    href: "tel:+8801700000000",
  },
  {
    icon: Mail,
    label: "Email us",
    lines: ["hello@bechakena.com"],
    href: "mailto:hello@bechakena.com",
  },
  {
    icon: Clock,
    label: "Support hours",
    lines: ["Sat–Thu · 9:00 AM – 8:00 PM"],
  },
];

const socials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/bechakena",
    icon: FaFacebookF,
  },
  { name: "X", href: "https://x.com/bechakena", icon: FaXTwitter },
  {
    name: "Instagram",
    href: "https://www.instagram.com/bechakena",
    icon: FaInstagram,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/bechakena",
    icon: FaLinkedinIn,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@bechakena",
    icon: FaYoutube,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Footer() {
  const pathname = usePathname();
  const onDashboard = pathname?.startsWith("/dashboard") ?? false;

  const [email, setEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  const handleSubscribe = (event) => {
    event.preventDefault();
    const value = email.trim();

    if (!EMAIL_PATTERN.test(value)) {
      setNewsletterStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setNewsletterStatus({
      type: "success",
      message: "You're on the list! Look out for our next edit of finds and tips.",
    });
    setEmail("");
  };

  return (
    <footer
      className={`relative isolate overflow-hidden bg-brand-900 text-paper${onDashboard ? " lg:ml-72" : ""}`}
    >
      {/* Subtle dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, #ffffff 1px, transparent 1.2px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-accent-400/20"
      />

      <div className="container-page relative pb-8 pt-14 lg:pt-16">
        {/* ============ NEWSLETTER ============ */}
        <section
          aria-labelledby="newsletter-heading"
          className="grid gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-10"
        >
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent-300">
              <Mail aria-hidden="true" className="h-3.5 w-3.5" />
              The BechaKena edit
            </p>

            <h2
              id="newsletter-heading"
              className="mt-3 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-paper sm:text-3xl"
            >
              Fresh finds and smart selling tips, straight to your inbox.
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-paper/65">
              New categories, local picks and simple ways to sell more — no
              spam, unsubscribe whenever you like.
            </p>
          </div>

          <form onSubmit={handleSubscribe} noValidate className="w-full">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/40"
                />

                <input
                  id="newsletter-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (newsletterStatus?.type === "error") {
                      setNewsletterStatus(null);
                    }
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-describedby="newsletter-status"
                  aria-invalid={newsletterStatus?.type === "error"}
                  className="h-12 w-full rounded-full border border-white/15 bg-white/10 pl-11 pr-4 text-sm text-paper outline-none transition placeholder:text-paper/40 hover:border-white/25 focus:border-accent-400 focus:bg-white/15 focus:ring-4 focus:ring-accent-400/15"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-accent-400 px-6 text-sm font-bold text-ink transition hover:bg-accent-300"
              >
                Subscribe
                <Send aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div
              id="newsletter-status"
              aria-live="polite"
              className="min-h-[22px]"
            >
              {newsletterStatus && (
                <p
                  className={`mt-2 flex items-start gap-1.5 text-xs font-medium leading-5 ${
                    newsletterStatus.type === "success"
                      ? "text-accent-200"
                      : "text-red-300"
                  }`}
                >
                  {newsletterStatus.type === "success" && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    />
                  )}
                  {newsletterStatus.message}
                </p>
              )}
            </div>
          </form>
        </section>

        {/* ============ MAIN FOOTER COLUMNS ============ */}
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.85fr_0.95fr_1.3fr] lg:gap-8">
          {/* BRAND + SOCIALS */}
          <div>
            <Link
              href="/"
              aria-label="BechaKena.com — home"
              className="inline-flex rounded-xl"
            >
              <Logo theme="dark" size="md" withTagline />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-6 text-paper/65">
              BechaKena.com is a community marketplace for new and used
              products — a simple, trustworthy place to buy and sell quality
              things and find something you&apos;ll love for less.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {socials.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`BechaKena.com on ${social.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[15px] text-paper/80 transition hover:border-accent-400 hover:bg-accent-400 hover:text-ink"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* EXPLORE */}
          <nav aria-labelledby="footer-explore-heading">
            <h2
              id="footer-explore-heading"
              className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-300"
            >
              Explore
            </h2>

            <ul className="mt-5 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-paper/75 transition hover:text-paper"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-accent-400 transition group-hover:translate-x-0.5"
                    />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* MARKETPLACE */}
          <nav aria-labelledby="footer-marketplace-heading">
            <h2
              id="footer-marketplace-heading"
              className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-300"
            >
              Marketplace
            </h2>

            <ul className="mt-5 space-y-3">
              {marketplaceLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-paper/75 transition hover:text-paper"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-accent-400 transition group-hover:translate-x-0.5"
                    />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* CONTACT */}
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-300">
              Contact info
            </h2>

            <ul className="mt-5 space-y-4">
              {contactInfo.map((item) => {
                const Icon = item.icon;

                const body = (
                  <>
                    <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-paper/45">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-sm leading-6 text-paper/75">
                      {item.lines.map((line, index) => (
                        <React.Fragment key={line}>
                          {index > 0 && <br />}
                          {line}
                        </React.Fragment>
                      ))}
                    </span>
                  </>
                );

                return (
                  <li key={item.label} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-accent-300">
                      <Icon aria-hidden="true" className="h-4 w-4" />
                    </span>

                    {item.href ? (
                      <a
                        href={item.href}
                        className="transition hover:text-accent-200"
                      >
                        {body}
                      </a>
                    ) : (
                      <div>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ============ BOTTOM BAR ============ */}
        <div className="mt-12 flex flex-col items-center gap-4 border-t border-white/10 pt-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-[13px] text-paper/55">
            © 2026{" "}
            <span className="font-bold text-paper">
              BechaKena<span className="text-accent-300">.com</span>
            </span>
            . All rights reserved.
          </p>

          <p className="text-[13px] text-paper/55">
            Buy smart. Sell easy. Love it twice.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs font-bold text-paper/75 transition hover:border-accent-400 hover:text-accent-300"
          >
            Back to top
            <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
