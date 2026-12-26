"use client";

// ============================================================
// BUYER DASHBOARD — MY REVIEWS  (/dashboard/user/reviews)
// GET    /reviews/mine        (owner-scoped list)
// PUT    /reviews/:id         (edit own review)
// DELETE /reviews/:id         (delete own review)
// Reviews can only be created from delivered orders (order details page);
// duplicate reviews are blocked server-side.
// ============================================================

import { useMemo, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowRight,
  ClipboardList,
  MessageSquareText,
  Pencil,
  Star,
  Tag,
  Trash2,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { buyerFetch, formatDate, useBuyerData } from "@/app/lib/buyer";
import { formatTaka } from "@/app/lib/currency";
import {
  BuyerErrorState,
  BuyerLoading,
  BuyerPageHeader,
  RatingStars,
} from "@/app/components/buyer/BuyerUI";
import {
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  Modal,
} from "@/app/components/admin/AdminUI";

const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);

  return (
    <div
      className="flex items-center gap-1"
      role="radiogroup"
      aria-label="Star rating"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= (hover || value);
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="rounded-md p-1 transition hover:scale-110"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-7 w-7 ${
                active
                  ? "fill-[#F59E0B] text-[#F59E0B]"
                  : "fill-transparent text-[#D8D2C6]"
              }`}
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.57l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96L12 2.5z" />
            </svg>
          </button>
        );
      })}
      <span className="ml-2 text-sm font-bold text-[#5C6B65]">
        {value ? `${value} / 5` : "Select a rating"}
      </span>
    </div>
  );
};

const BuyerReviewsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const { data, loading, error, reload, setData } = useBuyerData(
    "/reviews/mine",
    { enabled },
  );

  const [actionError, setActionError] = useState("");
  const [editing, setEditing] = useState(null); // review being edited
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleting, setDeleting] = useState({
    open: false,
    review: null,
    loading: false,
  });

  const reviews = useMemo(
    () => (Array.isArray(data) ? data : []),
    [data],
  );

  const stats = useMemo(() => {
    if (reviews.length === 0) return { total: 0, average: 0 };
    const total = reviews.length;
    const average =
      Math.round(
        (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          total) *
          10,
      ) / 10;
    return { total, average };
  }, [reviews]);

  const openEdit = (review) => {
    setEditing(review);
    setEditRating(Number(review.rating) || 0);
    setEditComment(review.comment || "");
    setEditError("");
  };

  const closeEdit = () => {
    if (savingEdit) return;
    setEditing(null);
    setEditError("");
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editing || savingEdit) return;

    if (!editRating) {
      setEditError("Please choose a star rating from 1 to 5.");
      return;
    }

    setSavingEdit(true);
    setEditError("");
    setActionError("");
    const toastId = toast.loading("Updating your review...");

    try {
      const result = await buyerFetch(`/reviews/${editing._id}`, {
        method: "PUT",
        body: { rating: editRating, comment: editComment.trim() },
      });

      const updated = result.review || {};
      setData((prev) =>
        Array.isArray(prev)
          ? prev.map((row) =>
              row._id === editing._id
                ? {
                    ...row,
                    ...updated,
                    // Keep the enriched listing/order fields from the list.
                    listingTitle: row.listingTitle,
                    listingImage: row.listingImage,
                    listingAvailable: row.listingAvailable,
                    orderStatus: row.orderStatus,
                  }
                : row,
            )
          : prev,
      );

      toast.success("Review updated.", { id: toastId });
      setEditing(null);
    } catch (err) {
      toast.error(err.message || "Could not update your review.", {
        id: toastId,
      });
      setEditError(err.message || "Could not update your review.");
    } finally {
      setSavingEdit(false);
    }
  };

  const askDelete = (review) =>
    setDeleting({ open: true, review, loading: false });

  const closeDelete = () => {
    if (deleting.loading) return;
    setDeleting({ open: false, review: null, loading: false });
  };

  const handleDelete = async () => {
    if (!deleting.review || deleting.loading) return;
    const reviewId = deleting.review._id;

    setDeleting((prev) => ({ ...prev, loading: true }));
    setActionError("");
    const toastId = toast.loading("Deleting review...");

    try {
      await buyerFetch(`/reviews/${reviewId}`, { method: "DELETE" });
      setData((prev) =>
        Array.isArray(prev) ? prev.filter((row) => row._id !== reviewId) : prev,
      );
      toast.success("Review deleted.", { id: toastId });
      setDeleting({ open: false, review: null, loading: false });
    } catch (err) {
      toast.error(err.message || "Could not delete the review.", {
        id: toastId,
      });
      setActionError(err.message || "Could not delete the review.");
      setDeleting((prev) => ({ ...prev, loading: false }));
    }
  };

  if (isPending || loading) {
    return <BuyerLoading label="Loading your reviews..." />;
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      <BuyerPageHeader
        title="My Reviews"
        description="Every review you have left for delivered orders. Ratings and comments can be edited or removed at any time."
      >
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
        >
          <ClipboardList className="h-4 w-4" />
          Review a delivered order
        </Link>
      </BuyerPageHeader>

      <ErrorBanner message={actionError} onRetry={() => setActionError("")} />

      {error ? (
        <BuyerErrorState
          title="We couldn't load your reviews"
          message={error}
          onRetry={reload}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews yet"
          description="You can leave a review once an order has been marked as delivered. Open a delivered order to rate and comment on your purchase."
        >
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            View my orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </EmptyState>
      ) : (
        <>
          {/* ============ SUMMARY ============ */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
              <p className="text-sm font-semibold text-[#5C6B65]">
                Reviews written
              </p>
              <p className="mt-3 text-3xl font-extrabold text-[#14201C]">
                {stats.total}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
              <p className="text-sm font-semibold text-[#5C6B65]">
                Average rating given
              </p>
              <div className="mt-3 flex items-center gap-3">
                <p className="text-3xl font-extrabold text-[#14201C]">
                  {stats.average || 0}
                </p>
                <RatingStars rating={Math.round(stats.average)} />
              </div>
            </div>
            <div className="rounded-2xl border border-[#E3DCD0] bg-[#EEF5F2] p-5">
              <p className="text-sm font-semibold text-[#15493A]">
                How reviews work
              </p>
              <p className="mt-2 text-xs leading-5 text-[#15493A]/80">
                Reviews are only accepted for delivered orders and each order
                can be reviewed once. Duplicate reviews are blocked
                automatically.
              </p>
            </div>
          </div>

          {/* ============ REVIEW CARDS ============ */}
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {reviews.map((review) => (
              <li
                key={review._id}
                className="flex flex-col rounded-2xl border border-[#E3DCD0] bg-white p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F7F4EE]">
                    {review.listingImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.listingImage}
                        alt={review.listingTitle || "Reviewed listing"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Tag className="h-6 w-6 text-[#15493A]/40" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        {review.listingAvailable && review.listingId ? (
                          <Link
                            href={`/alllisting/${review.listingId}`}
                            className="block truncate text-sm font-extrabold text-[#14201C] transition hover:text-[#15493A]"
                          >
                            {review.listingTitle || "Listing"}
                          </Link>
                        ) : (
                          <p className="truncate text-sm font-extrabold text-[#14201C]">
                            {review.listingTitle || "Listing"}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-[#8A9691]">
                          {formatDate(review.createdAt)}
                          {!review.listingAvailable && " · Listing unavailable"}
                        </p>
                      </div>
                      <RatingStars rating={review.rating} />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-100">
                          <Star className="h-3 w-3" />
                          Verified purchase
                        </span>
                      )}
                      {review.orderId && (
                        <Link
                          href={`/dashboard/user/orders/${review.orderId}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EE] px-2.5 py-1 text-[10px] font-bold text-[#5C6B65] transition hover:text-[#15493A]"
                        >
                          Order · {formatTaka(review.orderAmount || 0)}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex-1 rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
                  {review.comment ? (
                    <p className="whitespace-pre-line text-sm leading-6 text-[#14201C]">
                      {review.comment}
                    </p>
                  ) : (
                    <p className="text-sm italic text-[#8A9691]">
                      No written comment.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(review)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit review
                  </button>
                  <button
                    type="button"
                    onClick={() => askDelete(review)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* ============ EDIT MODAL ============ */}
      <Modal
        open={Boolean(editing)}
        onClose={closeEdit}
        title="Edit your review"
        subtitle={editing?.listingTitle || "Review"}
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={closeEdit}
              disabled={savingEdit}
              className="rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="editReviewForm"
              disabled={savingEdit}
              className="rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingEdit ? "Saving..." : "Save changes"}
            </button>
          </>
        }
      >
        <form
          id="editReviewForm"
          onSubmit={handleSaveEdit}
          className="space-y-4"
        >
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
              Rating
            </p>
            <StarPicker
              value={editRating}
              onChange={(next) => {
                setEditRating(next);
                setEditError("");
              }}
            />
          </div>

          <div>
            <label
              htmlFor="editReviewComment"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
            >
              Comment{" "}
              <span className="font-semibold normal-case tracking-normal text-[#8A9691]">
                (optional)
              </span>
            </label>
            <textarea
              id="editReviewComment"
              rows={4}
              maxLength={1000}
              value={editComment}
              onChange={(event) => setEditComment(event.target.value)}
              className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm leading-6 text-[#14201C] outline-none transition focus:border-[#15493A]"
            />
            <p className="mt-1 text-right text-[11px] text-[#8A9691]">
              {editComment.length}/1000
            </p>
          </div>

          {editError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {editError}
            </p>
          )}
        </form>
      </Modal>

      {/* ============ DELETE CONFIRM ============ */}
      <ConfirmModal
        open={deleting.open}
        title="Delete this review?"
        message={
          deleting.review
            ? `Your review for "${
                deleting.review.listingTitle || "this listing"
              }" will be removed permanently.`
            : ""
        }
        confirmLabel={deleting.loading ? "Deleting..." : "Delete review"}
        cancelLabel="Keep review"
        loading={deleting.loading}
        tone="danger"
        onConfirm={handleDelete}
        onCancel={closeDelete}
      />
    </div>
  );
};

export default BuyerReviewsPage;
