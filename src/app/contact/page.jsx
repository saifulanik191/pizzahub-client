import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldCheck,
} from "lucide-react";

import Reveal from "../components/motion/Reveal";
import ContactForm from "./ContactForm";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with the BechaKena.com team — questions about buying, selling, orders or payments. We're here to help.",
};

const contactChannels = [
  {
    icon: Mail,
    title: "Email us",
    description: "We usually reply within one business day.",
    lines: ["hello@bechakena.com"],
    href: "mailto:hello@bechakena.com",
  },
  {
    icon: Phone,
    title: "Call us",
    description: "Talk to our support team directly.",
    lines: ["+880 1700-000000"],
    href: "tel:+8801700000000",
  },
  {
    icon: MapPin,
    title: "Visit our office",
    description: "Drop by during support hours — tea is on us.",
    lines: ["House 12, Road 5, Dhanmondi", "Dhaka 1205, Bangladesh"],
  },
  {
    icon: Clock,
    title: "Support hours",
    description: "We're available six days a week.",
    lines: ["Saturday–Thursday", "9:00 AM – 8:00 PM (BST)"],
  },
];

const faqs = [
  {
    question: "How do I buy an item on BechaKena.com?",
    answer:
      "Create a free account, browse listings, open the item you like and follow the order steps. Once the seller confirms availability, you can complete payment securely and track everything from your dashboard.",
  },
  {
    question: "How do I become a seller?",
    answer:
      "Register with the seller option and submit your seller details. After your account is reviewed and approved, you can publish listings from your seller dashboard. Every new listing is checked before it goes live.",
  },
  {
    question: "What if an item is not as described?",
    answer:
      "Contact us through this page with your order number within 48 hours of delivery. Our team will review the order, the listing details and any photos you share, then help you arrange a return or refund where appropriate.",
  },
  {
    question: "Is my payment protected?",
    answer:
      "Yes. Payments are processed through our secure payment partner, and we never store your full card details on BechaKena.com. You'll always see a clear payment summary before confirming.",
  },
  {
    question: "Can I edit or delete a listing?",
    answer:
      "Absolutely. Go to your seller dashboard, open My Listings and choose the item you want to update. You can edit details, pause a listing or remove it at any time — though listings with active orders may need to stay visible until the order is complete.",
  },
];

export default function ContactPage() {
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
        <div className="container-page relative py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <p className="eyebrow justify-center">
                <MessageSquareText aria-hidden="true" className="h-3.5 w-3.5" />
                Contact us
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[56px]">
                Questions? We&apos;re{" "}
                <span className="text-brand-700">happy to help.</span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted">
                Whether you&apos;re buying your first item or setting
                up your seller account, our team is here to make it easy.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ CHANNELS ============ */}
      <section className="container-page py-12 sm:py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {contactChannels.map((channel, index) => {
            const Icon = channel.icon;

            const body = (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-lg font-extrabold text-ink">
                  {channel.title}
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {channel.description}
                </p>
                <p className="mt-3 text-sm font-semibold leading-6 text-brand-700">
                  {channel.lines.map((line, lineIndex) => (
                    <span key={line} className="block">
                      {lineIndex === 0 && channel.href ? (
                        <span className="underline-offset-4 group-hover:underline">
                          {line}
                        </span>
                      ) : (
                        line
                      )}
                    </span>
                  ))}
                </p>
              </>
            );

            return (
              <Reveal key={channel.title} delay={index * 0.05}>
                {channel.href ? (
                  <a
                    href={channel.href}
                    className="group flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="flex h-full flex-col rounded-3xl border border-line bg-white p-6">
                    {body}
                  </div>
                )}
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ============ FORM + FAQ ============ */}
      <section className="container-page grid gap-8 pb-16 sm:pb-20 lg:grid-cols-[1fr_0.95fr] lg:gap-10">
        {/* FORM CARD */}
        <Reveal>
          <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <p className="eyebrow">Send a message</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-ink">
              Tell us what you need.
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Fill in the form and we&apos;ll help you get back to buying and
              selling with confidence.
            </p>

            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </Reveal>

        {/* FAQ */}
        <Reveal delay={0.08}>
          <div id="faq" className="scroll-mt-28">
            <p className="eyebrow">
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
              Quick answers
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-ink">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              The fastest answers to the things people ask us most.
            </p>

            <div className="mt-6 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-line bg-white px-5 open:border-brand-200 open:shadow-card"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <ChevronDown
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p className="pb-4 text-sm leading-6 text-muted">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-brand-900 p-5 text-paper sm:p-6">
              <p className="text-sm font-bold">Still stuck?</p>
              <p className="mt-1 text-sm leading-6 text-paper/65">
                Send us a message and include your order or listing reference
                so we can help faster.
              </p>
              <Link
                href="/about"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-accent-300 transition hover:text-accent-200"
              >
                Learn more about BechaKena.com
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
