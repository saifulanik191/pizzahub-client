"use client";

// ============================================================
// HOME — COMMUNITY REVIEWS
// Loads real reviews from GET /listings/:id/reviews for the newest
// approved listings. The section only renders when genuine reviews
// with written feedback are available.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Star } from "lucide-react";

import Reveal from "../motion/Reveal";
import {
  formatListingDate,
  getListingId,
  getListingTitle,
  getPublicListingReviews,
  getPublicListings,
} from "@/app/lib/marketplace";

const MAX_LISTINGS_TO_SCAN = 8;
const MAX_TESTIMONIALS = 3;

const AVATAR_STYLES = [
  "bg-brand-700 text-white",
  "bg-accent-400 text-ink",
  "bg-brand-900 text-paper",
];

const getInitials = (name) =>
  String(name || "Verified buyer")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | empty

  useEffect(() => {
    let cancelled = false;

    const loadReviews = async () => {
      try {
        const listings = await getPublicListings();
        if (cancelled) return;

        const ordered = [...listings]
          .sort(
            (a, b) =>
              Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)),
          )
          .slice(0, MAX_LISTINGS_TO_SCAN);

        if (ordered.length === 0) {
          setStatus("empty");
          return;
        }

        const results = await Promise.allSettled(
          ordered.map((listing) =>
            getPublicListingReviews(getListingId(listing)).then((data) => ({
              listing,
              reviews: data.reviews,
            })),
          ),
        );

        if (cancelled) return;

        const collected = [];

        results.forEach((result) => {
          if (result.status !== "fulfilled") return;
          const { listing, reviews: listingReviews } = result.value;
          const listingTitle = getListingTitle(listing);
          const listingId = getListingId(listing);

          listingReviews.forEach((review) => {
            const comment = String(review.comment || "").trim();
            const rating = Number(review.rating) || 0;
            if (!comment || rating <= 0) return;

            collected.push({
              ...review,
              comment,
              rating,
              listingTitle,
              listingId,
            });
          });
        });

        collected.sort((a, b) => {
          const byRating = Number(b.rating) - Number(a.rating);
          if (byRating !== 0) return byRating;
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        });

        setReviews(collected.slice(0, MAX_TESTIMONIALS));
        setStatus(collected.length > 0 ? "ready" : "empty");
      } catch (error) {
        console.error("Testimonials fetch error:", error);
        if (!cancelled) setStatus("empty");
      }
    };

    loadReviews();

    return () => {
      cancelled = true;
    };
  }, []);

  // Only show this section when real customer reviews exist.
  if (status !== "ready" || reviews.length === 0) return null;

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
              Real reviews from verified buyers on BechaKena.com — straight from
              the people who found their next favourite thing.
            </p>
          </div>
        </Reveal>

        {/* ============ REVIEW CARDS ============ */}
        <Reveal delay={0.05}>
          <div className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-6">
            {reviews.map((review, index) => {
              const reviewerName = review.reviewerName || "Verified buyer";
              const roundedRating = Math.max(
                0,
                Math.min(5, Math.round(review.rating)),
              );
              const dateLabel = formatListingDate(review.createdAt);

              return (
                <figure
                  key={review._id || `${review.listingId}-${index}`}
                  className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(20,32,28,0.03)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card sm:p-7"
                >
                  {/* STAR RATING */}
                  <div
                    className="flex gap-1"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        aria-hidden="true"
                        className={`h-4 w-4 ${
                          starIndex < roundedRating
                            ? "fill-accent-400 text-accent-400"
                            : "fill-transparent text-line"
                        }`}
                      />
                    ))}
                  </div>

                  {/* QUOTE */}
                  <blockquote className="mt-4 flex-1 text-[15px] leading-7 text-ink/85">
                    &ldquo;{review.comment}&rdquo;
                  </blockquote>

                  {/* AUTHOR */}
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-line-soft pt-5">
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                        AVATAR_STYLES[index % AVATAR_STYLES.length]
                      }`}
                    >
                      {getInitials(reviewerName)}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-ink">
                        {reviewerName}
                      </p>

                      <p className="flex items-center gap-1.5 truncate text-xs text-muted">
                        {review.verifiedPurchase && (
                          <BadgeCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 text-brand-600"
                          />
                        )}
                        <span className="truncate">
                          {review.verifiedPurchase
                            ? "Verified buyer"
                            : "Community member"}
                          {dateLabel ? ` · ${dateLabel}` : ""}
                        </span>
                      </p>
                    </div>
                  </figcaption>

                  {review.listingId && (
                    <Link
                      href={`/alllisting/${review.listingId}`}
                      className="group mt-4 inline-flex items-center gap-1.5 truncate text-xs font-bold text-brand-700 transition hover:text-brand-900"
                    >
                      <span className="truncate">
                        From {review.listingTitle}
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-0.5"
                      />
                    </Link>
                  )}
                </figure>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
