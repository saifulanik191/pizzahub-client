"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pizza, MapPin, Phone, Mail } from "lucide-react";
import {
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa6";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Menu", href: "/menu" },
  // CHANGED: "All Groups" (/groups) ar "My Groups" (/my-groups) link duti
  // remove kora hoise — karon ekhon /groups route-i nei (menu hoye geche),
  // ar /my-groups page ta age thekei chilo na (404 dito).
  { name: "Dashboard", href: "/dashboard" },
  { name: "Sign In", href: "/login" },
];

const contactInfo = [
  {
    icon: MapPin,
    label: "Address",
    lines: ["128 6th Ave, New York, NY 10015", "United States, Dcca-1212"],
  },
  {
    icon: Phone,
    label: "Phone",
    lines: ["+1 (212) 555-0128"],
    href: "tel:+12125550128",
  },
  {
    icon: Mail,
    label: "Email",
    lines: ["hello@pizzahub.com"],
    href: "mailto:hello@pizzahub.com",
  },
];

const socials = [
  { name: "Facebook", href: "https://www.facebook.com/pizzahub", icon: FaFacebookF },
  // Doc: "Use the new X logo instead of the old Twitter bird" — FaXTwitter ✓
  { name: "X", href: "https://x.com/pizzahub", icon: FaXTwitter },
  { name: "Instagram", href: "https://www.instagram.com/pizzahub", icon: FaInstagram },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/pizzahub", icon: FaLinkedinIn },
  { name: "YouTube", href: "https://www.youtube.com/@pizzahub", icon: FaYoutube },
];

export default function Footer() {
  // ============ DASHBOARD ALIGNMENT ============
  // Sidebar ta fixed (w-72 = 18rem) ar full height e chole — tai dashboard
  // route e footer ke lg:ml-72 diye content column er sathe align korte hobe,
  // na hole footer er left side sidebar er niche chole jay.
  const pathname = usePathname();
  const onDashboard = pathname?.startsWith("/dashboard") ?? false;

  return (
    <footer
      className={`relative isolate overflow-hidden border-t border-[#E9DDCA] bg-[#F5EDDF] text-[#242424]${onDashboard ? " lg:ml-72" : ""}`}
    >
      {/* Subtle food accents, matching the hero banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 top-16 select-none text-[150px] opacity-[0.05] grayscale"
      >
        🍕
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 bottom-24 hidden select-none text-[110px] opacity-[0.05] grayscale lg:block"
      >
        🍔
      </div>

      <div className="relative mx-auto container px-4 pb-8 pt-14 sm:px-6 lg:px-10 lg:pt-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.15fr] lg:gap-[58px]">
          {/* ============ LOGO + SHORT DESCRIPTION + SOCIALS ============ */}
          <div>
            <Link href="/" aria-label="PizzaHub home" className="inline-flex items-center gap-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFC107] text-[#B92D24] shadow-sm">
                <Pizza className="h-7 w-7" strokeWidth={2.2} />
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-[#242424] sm:text-3xl">
                Pizza<span className="text-[#B92D24]">Hub</span>
              </span>
            </Link>

            <p className="mt-6 max-w-[330px] text-[15px] leading-[1.9] text-[#77716C]">
              Hot, cheesy pizzas baked fresh in a wood-fired oven and delivered
              to your door — fast, hot, and free 24 hours a day.
            </p>

            {/* Social media links */}
            <div className="mt-7 flex items-center gap-2.5">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[15px] text-[#242424] shadow-sm ring-1 ring-[#E9DDCA] transition hover:bg-[#B92D24] hover:text-white hover:ring-[#B92D24]"
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          {/* ============ IMPORTANT NAVIGATION LINKS ============ */}
          <div>
            <h2 className="text-lg font-extrabold uppercase tracking-wide text-[#242424]">
              Quick Links
            </h2>
            <span
              aria-hidden="true"
              className="mt-3 mb-6 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[#B92D24] via-[#B92D24] to-[#FFC107]"
            />
            <ul className="space-y-[14px]">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-[#242424] transition-colors duration-200 hover:text-[#B92D24]"
                  >
                    <span className="text-[#B92D24]">▸</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ============ CONTACT INFORMATION ============ */}
          <div>
            <h2 className="text-lg font-extrabold uppercase tracking-wide text-[#242424]">
              Contact Info
            </h2>
            <span
              aria-hidden="true"
              className="mt-3 mb-6 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[#B92D24] via-[#B92D24] to-[#FFC107]"
            />
            <ul className="space-y-5">
              {contactInfo.map((item) => {
                const Icon = item.icon;
                const body = (
                  <>
                    <span className="text-[13px] font-bold uppercase tracking-wide text-[#B92D24]">
                      {item.label}
                    </span>
                    <span className="mt-1 block text-[15px] leading-[1.7] text-[#77716C]">
                      {item.lines.map((line, i) => (
                        <React.Fragment key={line}>
                          {i > 0 && <br />}
                          {line}
                        </React.Fragment>
                      ))}
                    </span>
                  </>
                );

                return (
                  <li key={item.label} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#B92D24] shadow-sm ring-1 ring-[#E9DDCA]">
                      <Icon className="h-4 w-4" />
                    </span>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="transition hover:text-[#B92D24]"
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

        {/* ============ COPYRIGHT ============ */}
        <div className="mt-14 flex flex-col items-center gap-4 border-t border-[#E9DDCA] pt-7 text-center sm:mt-16 sm:flex-row sm:gap-7 sm:text-left">
          <p className="text-[14px] text-[#77716C]">
            © 2026{" "}
            <span className="font-bold text-[#242424]">
              Pizza<span className="text-[#B92D24]">Hub</span>
            </span>
            . All Rights Reserved.
          </p>
          <span className="hidden h-px flex-1 bg-[#E9DDCA] sm:block" />
          <p className="text-[14px] text-[#77716C]">
            Fresh pizzas. Fast delivery. Free 24 Hours.
          </p>
        </div>
      </div>
    </footer>
  );
}
