import { cache } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Eye,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Star,
  Tag,
} from "lucide-react";

import { formatTaka } from "@/app/lib/currency";
import {
  formatCondition,
  formatListingDate,
  getListingCategory,
  getListingDescription,
  getListingImages,
  getListingLocation,
  getListingSellerName,
  getListingTitle,
  getPublicListing,
  getPublicListingReviews,
} from "@/app/lib/marketplace";

import ListingActions from "./ListingActions";
import ListingGallery from "./ListingGallery";

// ============================================================
// LISTING DETAILS PAGE — /alllisting/[id] (PUBLIC)
// Fetches one approved listing from GET /listings/:id and its
// public reviews from GET /listings/:id/reviews. Pending, rejected
// and inactive listings are never returned by the public API.
// ============================================================

const loadListing = cache((id) => getPublicListing(id));

export async function generateMetadata({ params }) {
  const { id } = await params;

  try {
    const item = await loadListing(id);
    const title = getListingTitle(item);
    const description =
      getListingDescription(item).slice(0, 160) ||
      `View ${title} on BechaKena.com — approved new and used listings from local sellers.`;

    return {
      title,
      description,
      openGraph: { title, description },
    };
  } catch {
    return {
      title: "Listing Details",
      description:
        "View approved new and used product listings from local sellers on BechaKena.com.",
    };
  }
}

function ListingUnavailable({ message }) {
  return (
    <div className="min-h-[70vh] bg-paper px-4 py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <AlertCircle aria-hidden="true" className="h-7 w-7" />
        </span>

        <h1 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
          Listing not available
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>

        <Link
          href="/alllisting"
          className="btn btn-primary mt-6 h-11 px-5"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to Listings
        </Link>
      </div>
    </div>
  );
}

export default async function ListingDetailsPage({ params }) {
  const { id } = await params;

  let item = null;
  let unavailableMessage = "";

  try {
    item = await loadListing(id);
  } catch (error) {
    unavailableMessage =
      error?.status === 404
        ? "This listing may have been removed, paused, or is still awaiting approval. Only approved and available listings are shown publicly."
        : "We couldn't reach the marketplace right now. Please try again in a moment.";
  }

  if (!item) {
    return <ListingUnavailable message={unavailableMessage} />;
  }

  let reviewData = { reviews: [], count: 0, averageRating: 0 };
  try {
    reviewData = await getPublicListingReviews(id);
  } catch (error) {
    console.error("Listing reviews fetch error:", error);
  }

  const title = getListingTitle(item);
  const description = getListingDescription(item);
  const images = getListingImages(item);
  const category = getListingCategory(item);
  const condition = formatCondition(item?.condition);
  const location = getListingLocation(item);
  const sellerName = getListingSellerName(item);
  const sellerInitial = sellerName.trim().charAt(0).toUpperCase() || "B";
  const views = Number(item.views) || 0;
  const listedOn = formatListingDate(item.createdAt);
  const reviews = reviewData.reviews || [];
  const reviewCount = Number(reviewData.count) || reviews.length;
  const averageRating = Number(reviewData.averageRating) || 0;

  return (
    <div className="min-h-screen bg-paper py-6 text-ink sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ============ BACK LINK ============ */}
        <Link
          href="/alllisting"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand-700"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to listings
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-14">
          {/* ============ IMAGE GALLERY ============ */}
          <ListingGallery images={images} title={title} />

          {/* ============ LISTING INFO ============ */}
          <div className="min-w-0 lg:pt-1">
            {/* Category + condition badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand-800 ring-1 ring-brand-100">
                <Tag aria-hidden="true" className="h-3.5 w-3.5" />
                {category}
              </span>

              <span className="inline-flex items-center rounded-full bg-paper px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink/75 ring-1 ring-line">
                {condition}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[42px]">
              {title}
            </h1>

            {/* Price in BDT */}
            <p className="mt-4 text-3xl font-extrabold tracking-[-0.02em] text-brand-700 sm:text-[34px]">
              {formatTaka(item.price)}
            </p>

            {/* Location, views and listed date */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
              {location && (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      aria-hidden="true"
                      className="h-4 w-4 text-brand-600"
                    />
                    {location}
                  </span>
                  <span aria-hidden="true" className="text-line">
                    •
                  </span>
                </>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Eye aria-hidden="true" className="h-4 w-4 text-brand-600" />
                {views.toLocaleString("en-IN")}{" "}
                {views === 1 ? "view" : "views"}
              </span>

              {listedOn && (
                <>
                  <span aria-hidden="true" className="text-line">
                    •
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      aria-hidden="true"
                      className="h-4 w-4 text-brand-600"
                    />
                    Listed {listedOn}
                  </span>
                </>
              )}
            </div>

            <hr className="mt-7 border-line" />

            {/* About this item */}
            <section className="mt-7">
              <h2 className="text-[15px] font-extrabold text-ink">
                About this item
              </h2>

              <p className="mt-2 whitespace-pre-line text-[15px] leading-7 text-muted">
                {description || "The seller hasn't added a description yet."}
              </p>
            </section>

            {/* Seller card */}
            <div className="mt-7 flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-4 sm:px-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-extrabold text-white">
                {sellerInitial}
              </span>

              <div className="min-w-0">
                <p className="text-xs font-medium text-muted">Listed by</p>
                <p className="truncate text-sm font-extrabold text-ink">
                  {sellerName}
                </p>
              </div>

              {reviewCount > 0 ? (
                <div className="ml-auto flex shrink-0 items-center gap-1.5 text-[13px] font-bold text-accent-600">
                  <Star
                    aria-hidden="true"
                    className="h-4 w-4 fill-accent-400 text-accent-400"
                  />
                  <span>{averageRating.toFixed(1)}</span>
                  <span className="font-semibold text-muted">
                    ({reviewCount})
                  </span>
                </div>
              ) : (
                <div className="ml-auto flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted">
                  <ShieldCheck
                    aria-hidden="true"
                    className="h-4 w-4 text-brand-600"
                  />
                  Community seller
                </div>
              )}
            </div>

            {/* Buyer actions (client component) */}
            <ListingActions item={item} />
          </div>
        </div>

        {/* ============ PUBLIC REVIEWS ============ */}
        <section
          aria-labelledby="listing-reviews-heading"
          className="mt-14 border-t border-line pt-10"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <MessageSquareText aria-hidden="true" className="h-3.5 w-3.5" />
                Buyer reviews
              </p>
              <h2
                id="listing-reviews-heading"
                className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl"
              >
                What buyers say
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                Only buyers with an accepted order can leave a review.
              </p>
            </div>

            {reviewCount > 0 && (
              <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-bold text-ink">
                <Star
                  aria-hidden="true"
                  className="h-4 w-4 fill-accent-400 text-accent-400"
                />
                {averageRating.toFixed(1)}
                <span className="font-semibold text-muted">
                  · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                </span>
              </div>
            )}
          </div>

          {reviews.length > 0 ? (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review, index) => {
                const rating = Math.max(
                  0,
                  Math.min(5, Math.round(Number(review.rating) || 0)),
                );
                const reviewerName = review.reviewerName || "Verified buyer";
                const dateLabel = formatListingDate(review.createdAt);
                const comment = String(review.comment || "").trim();

                return (
                  <article
                    key={review._id || index}
                    className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-[0_1px_0_rgba(20,32,28,0.03)]"
                  >
                    <div
                      className="flex gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          aria-hidden="true"
                          className={`h-4 w-4 ${
                            starIndex < rating
                              ? "fill-accent-400 text-accent-400"
                              : "fill-transparent text-line"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-4 flex-1 text-sm leading-7 text-ink/85">
                      {comment ? (
                        <>&ldquo;{comment}&rdquo;</>
                      ) : (
                        <span className="text-muted">
                          Rating only — no written comment.
                        </span>
                      )}
                    </p>

                    <footer className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4 text-xs">
                      <span className="truncate font-bold text-ink">
                        {reviewerName}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-muted">
                        {review.verifiedPurchase && (
                          <ShieldCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5 text-brand-600"
                          />
                        )}
                        {review.verifiedPurchase ? "Verified buyer" : "Buyer"}
                        {dateLabel ? ` · ${dateLabel}` : ""}
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-7 rounded-3xl border border-line bg-white p-8 text-center">
              <p className="text-sm font-bold text-ink">No reviews yet</p>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted">
                This listing hasn&apos;t been reviewed yet. Reviews appear here
                once a buyer completes an order and shares their experience.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
