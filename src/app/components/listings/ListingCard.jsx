import Link from "next/link";
import { ArrowRight, MapPin, Tag } from "lucide-react";

import { formatTaka } from "@/app/lib/currency";
import {
  formatCondition,
  getListingCategory,
  getListingDescription,
  getListingId,
  getListingImage,
  getListingLocation,
  getListingTitle,
} from "@/app/lib/marketplace";

// ============================================================
// PUBLIC LISTING CARD
// Used on the homepage and Browse Listings so every marketplace
// card shows the same fields in the same order:
// image, title, short description, price (BDT), category,
// condition, seller location and a View Details button.
// ============================================================

export default function ListingCard({ item }) {
  const id = getListingId(item);
  const href = `/alllisting/${id}`;
  const title = getListingTitle(item);
  const description = getListingDescription(item);
  const image = getListingImage(item);
  const category = getListingCategory(item);
  const condition = formatCondition(item?.condition);
  const location = getListingLocation(item);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_0_rgba(20,32,28,0.03)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
      {/* IMAGE + BADGES */}
      <Link
        href={href}
        aria-label={`View details for ${title}`}
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-paper"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-brand-50">
            <Tag aria-hidden="true" className="h-12 w-12 text-brand-300" />
          </span>
        )}

        <span className="absolute left-3 top-3 max-w-[62%] truncate rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-brand-800 shadow-sm">
          {category}
        </span>

        <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold text-paper shadow-sm">
          {condition}
        </span>
      </Link>

      {/* BODY */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-brand-700">
          <Link href={href}>{title}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
          {description || "A quality find from the BechaKena.com community."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Tag aria-hidden="true" className="h-3.5 w-3.5 text-brand-600" />
            {category}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-brand-600" />
            {location || "Location not specified"}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-line-soft pt-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-subtle">
              Price
            </p>
            <p className="mt-0.5 text-xl font-extrabold tracking-[-0.02em] text-brand-700">
              {formatTaka(item?.price)}
            </p>
          </div>

          <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-bold text-ink/75 ring-1 ring-line">
            {condition}
          </span>
        </div>

        <Link
          href={href}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-brand-700"
        >
          View Details
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
