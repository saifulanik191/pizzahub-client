"use client";

// ============================================================
// ADMIN — MANAGE REVIEWS (Phase 08)
// GET    /admin/reviews?search=&rating=&sort=
// GET    /admin/reviews/stats       (backend aggregation)
// DELETE /admin/reviews/:id         (remove abusive reviews)
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  MessageSquareText,
  ShieldCheck,
  Star,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import StatCard from "../../StatCard";
import { CountBars } from "../../Charts";
import {
  AdminHeader,
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  FilterSelect,
  SearchField,
  TableSkeleton,
  tableCardClass,
} from "@/app/components/admin/AdminUI";
import {
  adminFetch,
  formatDate,
  useAdminData,
  useDebouncedValue,
} from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";

const LISTING_STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const RATING_COLORS = {
  5: "#1D7A4C",
  4: "#3E9B6B",
  3: "#F59E0B",
  2: "#F97316",
  1: "#E11D48",
};

const Stars = ({ rating }) => (
  <span
    className="inline-flex items-center gap-0.5"
    aria-label={`${rating} out of 5 stars`}
  >
    {[1, 2, 3, 4, 5].map((value) => (
      <Star
        key={value}
        aria-hidden="true"
        className={`h-3.5 w-3.5 ${
          value <= rating
            ? "fill-[#F59E0B] text-[#F59E0B]"
            : "text-[#D8D2C6]"
        }`}
      />
    ))}
  </span>
);

const ManageReviewsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [rating, setRating] = useState("");
  const [sort, setSort] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (rating) params.set("rating", rating);
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, rating, sort]);

  const { data, loading, error, reload, setData } = useAdminData(
    `/admin/reviews${query}`,
    { enabled },
  );
  const reviews = Array.isArray(data) ? data : [];

  const {
    data: stats,
    loading: statsLoading,
    reload: reloadStats,
  } = useAdminData("/admin/reviews/stats", { enabled });

  const [removing, setRemoving] = useState({
    open: false,
    review: null,
    loading: false,
    error: "",
  });

  const askDelete = (review) =>
    setRemoving({ open: true, review, loading: false, error: "" });

  const closeDelete = () => {
    if (removing.loading) return;
    setRemoving({ open: false, review: null, loading: false, error: "" });
  };

  const handleDelete = async () => {
    if (!removing.review || removing.loading) return;
    setRemoving((prev) => ({ ...prev, loading: true, error: "" }));
    const toastId = toast.loading("Removing review...");

    try {
      const result = await adminFetch(`/admin/reviews/${removing.review._id}`, {
        method: "DELETE",
      });
      setData((prev) =>
        Array.isArray(prev)
          ? prev.filter((row) => row._id !== removing.review._id)
          : prev,
      );
      toast.success(result?.message || "Review removed.", { id: toastId });
      setRemoving({ open: false, review: null, loading: false, error: "" });
      reload();
      reloadStats();
    } catch (err) {
      console.error("Review delete failed:", err);
      const message = err.message || "Could not remove review.";
      setRemoving((prev) => ({ ...prev, loading: false, error: message }));
      toast.error(message, { id: toastId });
    }
  };

  const hasFilters = Boolean(search || rating || sort);
  const lowRatings = stats?.lowRatings ?? 0;

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Reviews"
        description="Moderate marketplace reviews, inspect ratings and remove abusive, spam or policy-violating comments."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <MessageSquareText aria-hidden="true" className="h-3.5 w-3.5" />
          {loading
            ? "Loading..."
            : `Showing ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}
        </span>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* BACKEND AGGREGATED REVIEW STATS */}
      <div className="mb-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={MessageSquareText}
          label="Total Reviews"
          value={statsLoading && !stats ? "—" : stats?.totalReviews ?? 0}
          hint="Across all listings"
          tone="dark"
        />
        <StatCard
          icon={Star}
          label="Average Rating"
          value={
            statsLoading && !stats
              ? "—"
              : `${Number(stats?.averageRating || 0).toFixed(1)} / 5`
          }
          hint="Mean of every review rating"
          tone="amber"
        />
        <StatCard
          icon={TriangleAlert}
          label="Low Ratings (1–2★)"
          value={statsLoading && !stats ? "—" : lowRatings}
          hint="May need moderation attention"
          tone="red"
        />
        <StatCard
          icon={ShieldCheck}
          label="Verified Purchases"
          value={statsLoading && !stats ? "—" : stats?.verifiedReviews ?? 0}
          hint="Reviews linked to an order"
          tone="green"
        />
      </div>

      {stats?.ratingDistribution && (
        <div className="mb-6">
          <CountBars
            title="Rating distribution"
            data={stats.ratingDistribution.map((row) => ({
              name: `${row.rating} star${row.rating === 1 ? "" : "s"}`,
              value: row.count,
              color: RATING_COLORS[row.rating] || "#15493A",
            }))}
            height={220}
          />
        </div>
      )}

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search comment, buyer name or email..."
        />

        <FilterSelect value={rating} onChange={setRating} label="Filter by rating">
          <option value="">All ratings</option>
          <option value="5">5 stars</option>
          <option value="4">4 stars</option>
          <option value="3">3 stars</option>
          <option value="2">2 stars</option>
          <option value="1">1 star</option>
        </FilterSelect>

        <FilterSelect value={sort} onChange={setSort} label="Sort reviews">
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="rating_desc">Rating: high to low</option>
          <option value="rating_asc">Rating: low to high</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : !error && reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Reviews appear here once verified buyers rate their accepted orders."
          }
        />
      ) : reviews.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-4 py-4 font-bold">Reviewer</th>
                  <th className="px-4 py-4 font-bold">Listing</th>
                  <th className="px-4 py-4 font-bold">Rating</th>
                  <th className="px-4 py-4 font-bold">Comment</th>
                  <th className="px-4 py-4 font-bold">Seller</th>
                  <th className="px-4 py-4 font-bold">Date</th>
                  <th className="px-4 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {reviews.map((review) => (
                  <tr key={review._id} className="align-top">
                    <td className="px-4 py-4">
                      <p
                        className="max-w-[140px] truncate font-bold text-[#14201C]"
                        title={review.reviewerName || review.buyerName || "Verified buyer"}
                      >
                        {review.reviewerName ||
                          review.buyerName ||
                          "Verified buyer"}
                      </p>
                      <p
                        className="mt-0.5 max-w-[140px] truncate text-xs text-[#5C6B65]"
                        title={review.buyerEmail || ""}
                      >
                        {review.buyerEmail || "—"}
                      </p>
                      {review.verifiedPurchase && (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-100">
                          <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                          Verified purchase
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-start gap-2.5">
                        {review.listingImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={review.listingImage}
                            alt={review.listingTitle || "listing"}
                            className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-[#E3DCD0]"
                          />
                        ) : (
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F7F4EE] text-[#15493A]">
                            <MessageSquareText
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p
                            className="max-w-[140px] truncate font-semibold text-[#14201C]"
                            title={review.listingTitle || "Deleted listing"}
                          >
                            {review.listingTitle || "Deleted listing"}
                          </p>
                          {review.listingStatus && (
                            <span
                              className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ring-1 ${
                                LISTING_STATUS_STYLES[review.listingStatus] ||
                                LISTING_STATUS_STYLES.inactive
                              }`}
                            >
                              {review.listingStatus}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <Stars rating={Number(review.rating) || 0} />
                      <p className="mt-1 text-xs font-bold text-[#5C6B65]">
                        {review.rating} / 5
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="max-w-[230px] whitespace-pre-line break-words text-sm leading-6 text-[#14201C]">
                        {review.comment || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p
                        className="max-w-[130px] truncate font-semibold text-[#14201C]"
                        title={review.sellerName || "Seller"}
                      >
                        {review.sellerName || "Seller"}
                      </p>
                      <p
                        className="mt-0.5 max-w-[130px] truncate text-xs text-[#5C6B65]"
                        title={review.sellerEmail || ""}
                      >
                        {review.sellerEmail || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[#5C6B65]">
                      {formatDate(review.createdAt)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => askDelete(review)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ============ REMOVE REVIEW CONFIRMATION ============ */}
      <ConfirmModal
        open={removing.open}
        title="Remove this review?"
        message="The review will be permanently deleted from the listing and can no longer be viewed or edited by the buyer."
        confirmLabel="Remove review"
        tone="danger"
        loading={removing.loading}
        onCancel={closeDelete}
        onConfirm={handleDelete}
      >
        {removing.error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {removing.error}
          </div>
        )}

        {removing.review && (
          <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Stars rating={Number(removing.review.rating) || 0} />
              <span className="text-xs font-bold text-[#5C6B65]">
                {removing.review.rating} / 5
              </span>
              <span className="text-xs text-[#8A9691]">
                by {removing.review.reviewerName || "Verified buyer"}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[#14201C]">
              {removing.review.comment || "(no comment)"}
            </p>
            <p className="mt-2 text-xs text-[#5C6B65]">
              Listing: {removing.review.listingTitle || "Deleted listing"}
            </p>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};

export default ManageReviewsPage;
