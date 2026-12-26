import Link from "next/link";
import { AlertCircle, ArrowUpRight, MapPin, Tag } from "lucide-react";

import { formatTaka } from "@/app/lib/currency";

// Compact listing card rendered inside AI Seller chat replies.
// Every value here comes from the database search response — never from
// generated model text. Links always open the public listing page.
export default function ChatListingCard({ listing, tone = "default" }) {
  const isAlternative = tone === "alternative";
  const mismatches = Array.isArray(listing?.mismatches)
    ? listing.mismatches
    : [];

  return (
    <Link
      href={listing.url}
      className={`group flex gap-2.5 rounded-2xl border p-2.5 transition duration-200 hover:shadow-card ${
        isAlternative
          ? "border-accent-200 bg-white hover:border-accent-400"
          : "border-line bg-white hover:border-brand-300"
      }`}
    >
      {/* THUMBNAIL */}
      <span className="relative block h-[60px] w-[60px] shrink-0 overflow-hidden rounded-xl bg-paper">
        {listing.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.image}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-brand-50">
            <Tag aria-hidden="true" className="h-5 w-5 text-brand-300" />
          </span>
        )}
      </span>

      {/* DETAILS */}
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-1.5">
          <span className="line-clamp-2 text-[13px] font-bold leading-snug text-ink transition-colors group-hover:text-brand-700">
            {listing.title}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700"
          />
        </span>

        <span className="mt-0.5 block text-sm font-extrabold tracking-[-0.02em] text-brand-700">
          {formatTaka(listing.price)}
        </span>

        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10.5px] font-semibold text-muted">
          <span className="rounded-full bg-paper px-1.5 py-0.5 text-ink/80 ring-1 ring-line">
            {listing.conditionLabel}
          </span>
          <span>{listing.category}</span>
          {listing.location ? (
            <span className="inline-flex items-center gap-0.5">
              <MapPin
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 text-brand-600"
              />
              {listing.location}
            </span>
          ) : null}
        </span>

        {isAlternative && mismatches.length > 0 && (
          <span className="mt-1.5 flex items-start gap-1 text-[10.5px] font-semibold leading-4 text-accent-600">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 h-3 w-3 shrink-0"
            />
            <span className="block first-letter:uppercase">
              {mismatches.join("; ")}
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}
