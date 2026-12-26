"use client";

// ============================================================
// BUYER DASHBOARD — ORDER DETAILS  (/dashboard/user/orders/[id])
// GET  /orders/:id            (owner-checked detail payload)
// POST /orders/:id/deliver    (accepted -> delivered)
// POST /orders/:id/cancel     (pending only)
// POST /reviews               (delivered orders only, one per order)
// GET  /orders/:id/receipt    (downloadable receipt when available)
// Shows: product info, seller info, payment info, order timeline,
// Mark as Delivered, Leave a Review and Download Receipt.
// ============================================================

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  MessageSquareText,
  Package,
  Store,
  Tag,
  Truck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  buyerFetch,
  downloadOrderReceipt,
  formatDate,
  formatDateTime,
  shortOrderId,
  useBuyerData,
} from "@/app/lib/buyer";
import { formatTaka } from "@/app/lib/currency";
import { formatCondition } from "@/app/lib/marketplace";
import { createOrderCheckout } from "@/app/lib/payment";
import {
  BuyerErrorState,
  BuyerLoading,
  BuyerPageHeader,
  RatingStars,
  StatusBadge,
} from "@/app/components/buyer/BuyerUI";
import {
  ConfirmModal,
  ErrorBanner,
  InfoItem,
} from "@/app/components/admin/AdminUI";

const TIMELINE_DOT = {
  placed: "bg-amber-400",
  paid: "bg-emerald-500",
  confirmed: "bg-emerald-500",
  accepted: "bg-emerald-500",
  shipped: "bg-indigo-500",
  rejected: "bg-rose-500",
  cancelled: "bg-slate-400",
  delivered: "bg-teal-600",
  refund_requested: "bg-sky-500",
  refund_approved: "bg-emerald-500",
  refund_rejected: "bg-rose-500",
};

const BuyerOrderDetailsPage = () => {
  const params = useParams();
  const orderId = String(params?.id || "");

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending && Boolean(orderId);

  const { data, loading, error, reload, setData } = useBuyerData(
    `/orders/${orderId}`,
    { enabled },
  );

  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(""); // "deliver" | "receipt" | "cancel" | "review"
  const [confirm, setConfirm] = useState({ open: false, kind: "" });

  // Review form
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  if (isPending || loading) {
    return <BuyerLoading label="Loading order details..." />;
  }

  if (error) {
    const notFound = error.includes("not found") || /\(404\)/.test(error);
    return (
      <div className="mx-auto max-w-7xl">
        <BuyerPageHeader
          title={notFound ? "Order not found" : "Order details"}
          description="View product, seller, payment and delivery information for your order."
        >
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#15493A] transition hover:border-[#15493A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to orders
          </Link>
        </BuyerPageHeader>
        <BuyerErrorState
          title={
            notFound ? "We couldn't find this order" : "We couldn't load this order"
          }
          message={
            notFound
              ? "This order doesn't exist or doesn't belong to your account."
              : error
          }
          onRetry={notFound ? undefined : reload}
        />
      </div>
    );
  }

  const detail = data || {};
  const order = detail.order || {};
  const product = detail.product || {};
  const seller = detail.seller || {};
  const payment = detail.payment || {};
  const timeline = Array.isArray(detail.timeline) ? detail.timeline : [];
  const eligibility = detail.eligibility || {};
  const review = detail.review || null;

  const status = order.status || "pending";
  const canDeliver = Boolean(eligibility.canMarkDelivered);
  const canCancel = Boolean(eligibility.canCancel);
  const canPay = Boolean(eligibility.canPay);
  const canReview = Boolean(eligibility.canReview);
  const receiptAvailable = Boolean(eligibility.receiptAvailable);
  const hasReview = Boolean(eligibility.hasReview || review);

  const openConfirm = (kind) => setConfirm({ open: true, kind });
  const closeConfirm = () => {
    if (busy) return;
    setConfirm({ open: false, kind: "" });
  };

  const handlePay = async () => {
    if (busy) return;
    setBusy("pay");
    setActionError("");
    const toastId = toast.loading("Starting secure Stripe checkout...");
    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Your session expired. Please sign in again.");
      }
      const payment = await createOrderCheckout(order._id, tokenData.token);
      if (!payment.ok || !payment.url) {
        throw new Error(payment.message || "Could not start the payment.");
      }
      toast.success("Redirecting to secure Stripe checkout...", { id: toastId });
      window.location.assign(payment.url);
    } catch (err) {
      toast.error(err.message || "Could not start the payment.", { id: toastId });
      setActionError(err.message || "Could not start the payment.");
      setBusy("");
    }
  };

  const handleDeliver = async () => {
    if (busy) return;
    setBusy("deliver");
    setActionError("");
    const toastId = toast.loading("Marking order as delivered...");
    try {
      const result = await buyerFetch(`/orders/${orderId}/deliver`, {
        method: "POST",
      });
      setData(result);
      toast.success("Order marked as delivered.", { id: toastId });
      setConfirm({ open: false, kind: "" });
    } catch (err) {
      toast.error(err.message || "Could not mark the order as delivered.", {
        id: toastId,
      });
      setActionError(err.message || "Could not mark the order as delivered.");
      setConfirm({ open: false, kind: "" });
    } finally {
      setBusy("");
    }
  };

  const handleCancel = async () => {
    if (busy) return;
    setBusy("cancel");
    setActionError("");
    const toastId = toast.loading("Cancelling order...");
    try {
      await buyerFetch(`/orders/${orderId}/cancel`, { method: "POST" });
      toast.success("Order cancelled.", { id: toastId });
      setConfirm({ open: false, kind: "" });
      await reload();
    } catch (err) {
      toast.error(err.message || "Could not cancel the order.", {
        id: toastId,
      });
      setActionError(err.message || "Could not cancel the order.");
      setConfirm({ open: false, kind: "" });
    } finally {
      setBusy("");
    }
  };

  const handleReceipt = async () => {
    if (busy) return;
    setBusy("receipt");
    const toastId = toast.loading("Preparing your receipt...");
    try {
      await downloadOrderReceipt(orderId);
      toast.success("Receipt downloaded.", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Could not download the receipt.", {
        id: toastId,
      });
    } finally {
      setBusy("");
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();

    if (!rating) {
      setReviewError("Please choose a star rating from 1 to 5.");
      return;
    }

    setReviewError("");
    setBusy("review");
    setActionError("");
    const toastId = toast.loading("Submitting your review...");

    try {
      const result = await buyerFetch("/reviews", {
        method: "POST",
        body: {
          orderId,
          rating,
          comment: comment.trim(),
        },
      });

      setData((prev) => ({
        ...prev,
        review: result.review,
        eligibility: {
          ...(prev?.eligibility || {}),
          canReview: false,
          hasReview: true,
        },
      }));

      setRating(0);
      setComment("");
      toast.success("Review submitted. Thank you!", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Could not submit your review.", {
        id: toastId,
      });
      setReviewError(err.message || "Could not submit your review.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      <BuyerPageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <Link
              href="/dashboard/user/orders"
              className="transition hover:text-[#103A2F] hover:underline"
            >
              My Orders
            </Link>
            <span aria-hidden="true">/</span>
            <span>Order {shortOrderId(order._id)}</span>
          </span>
        }
        title="Order Details"
        description={`Placed on ${formatDate(order.createdAt)} · ${
          order.listingTitle || product.title || "Listing"
        }`}
      >
        {receiptAvailable && (
          <button
            type="button"
            onClick={handleReceipt}
            disabled={busy === "receipt"}
            className="inline-flex items-center gap-2 rounded-full border border-[#15493A] bg-white px-5 py-2.5 text-sm font-bold text-[#15493A] transition hover:bg-[#EEF5F2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === "receipt" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {busy === "receipt" ? "Preparing..." : "Download Receipt"}
          </button>
        )}
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-5 py-2.5 text-sm font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
        >
          <ArrowLeft className="h-4 w-4" />
          All orders
        </Link>
      </BuyerPageHeader>

      <ErrorBanner message={actionError} onRetry={() => setActionError("")} />

      {/* ============ STATUS SUMMARY ============ */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E3DCD0] bg-white px-5 py-4">
        <span className="text-sm font-semibold text-[#5C6B65]">
          Order status
        </span>
        <StatusBadge status={status} />
        <span className="ml-2 text-sm font-semibold text-[#5C6B65]">
          Payment
        </span>
        <StatusBadge status={payment.status || "unpaid"} kind="payment" />
        <span className="ml-auto font-mono text-xs font-bold text-[#8A9691]">
          {order._id}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-start">
        {/* ============ LEFT COLUMN ============ */}
        <div className="space-y-6">
          {/* PRODUCT INFO */}
          <section className="overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Product Information
            </h2>

            <div className="flex flex-col gap-5 p-5 sm:flex-row">
              <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#F7F4EE] sm:h-32 sm:w-32">
                {product.image || order.listingImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image || order.listingImage}
                    alt={product.title || "Ordered listing"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Tag className="h-8 w-8 text-[#15493A]/40" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold text-[#14201C]">
                      {product.title || order.listingTitle || "Listing"}
                    </h3>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8A9691]">
                      {product.categoryName && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EE] px-2.5 py-1">
                          <Tag className="h-3 w-3" />
                          {product.categoryName}
                        </span>
                      )}
                      {product.condition && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EE] px-2.5 py-1">
                          <Package className="h-3 w-3" />
                          {formatCondition(product.condition)}
                        </span>
                      )}
                      {product.location && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EE] px-2.5 py-1">
                          <MapPin className="h-3 w-3" />
                          {product.location}
                        </span>
                      )}
                    </p>
                  </div>

                  <StatusBadge status={status} />
                </div>

                {product.description && (
                  <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-6 text-[#5C6B65]">
                    {product.description}
                  </p>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <InfoItem label="Unit price">
                    {formatTaka(product.unitPrice ?? order.unitPrice)}
                  </InfoItem>
                  <InfoItem label="Quantity">
                    {product.quantity ?? order.quantity ?? 1}
                  </InfoItem>
                  <InfoItem label="Total amount">
                    <span className="text-[#15493A]">
                      {formatTaka(product.amount ?? order.amount)}
                    </span>
                  </InfoItem>
                </div>

                {product.id && (
                  <Link
                    href={`/alllisting/${product.id}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#15493A] transition hover:underline"
                  >
                    View listing page
                    <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                  </Link>
                )}
              </div>
            </div>
          </section>

          {/* DELIVERY DETAILS */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Delivery Details
            </h2>
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              <InfoItem label="Shipping address">
                {order.shippingAddress || order.deliveryAddress || "—"}
              </InfoItem>
              <InfoItem label="Expected delivery date">
                {order.deliveryDate ? formatDate(order.deliveryDate) : "—"}
              </InfoItem>
              <InfoItem label="Buyer name">
                {order.buyerName || order.customerName || "—"}
              </InfoItem>
              <InfoItem label="Contact message">
                {order.message || "—"}
              </InfoItem>
            </div>
          </section>

          {/* ORDER TIMELINE */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Order Timeline
            </h2>

            <div className="p-5">
              {timeline.length === 0 ? (
                <p className="text-sm text-[#8A9691]">
                  No timeline events yet.
                </p>
              ) : (
                <ol className="relative space-y-5 border-l-2 border-[#EFEBE3] pl-6">
                  {timeline.map((event, index) => {
                    const isLatest = index === timeline.length - 1;
                    return (
                      <li key={`${event.key}-${index}`} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full ring-4 ring-white ${
                            TIMELINE_DOT[event.key] || "bg-[#15493A]"
                          } ${isLatest ? "scale-110" : ""}`}
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p
                            className={`text-sm font-extrabold ${
                              isLatest ? "text-[#15493A]" : "text-[#14201C]"
                            }`}
                          >
                            {event.label}
                          </p>
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A9691]">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDateTime(event.at)}
                          </p>
                        </div>
                        {event.description && (
                          <p className="mt-1 text-sm leading-6 text-[#5C6B65]">
                            {event.description}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>

          {/* REVIEW SECTION */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="flex items-center gap-2 border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              <MessageSquareText className="h-4 w-4" />
              Your Review
            </h2>

            <div className="p-5">
              {hasReview && review ? (
                <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <RatingStars rating={review.rating} />
                    <span className="text-xs font-semibold text-[#8A9691]">
                      {formatDateTime(review.updatedAt || review.createdAt)}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#14201C]">
                    {review.comment || "No written comment."}
                  </p>
                  <Link
                    href="/dashboard/user/reviews"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#15493A] transition hover:underline"
                  >
                    Manage in My Reviews
                    <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                  </Link>
                </div>
              ) : canReview ? (
                <form onSubmit={submitReview} className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-[#14201C]">
                      How was this purchase?
                    </p>
                    <p className="mt-1 text-xs text-[#8A9691]">
                      Reviews can only be left for delivered orders, and each
                      order can be reviewed once.
                    </p>

                    <div
                      className="mt-3 flex items-center gap-1"
                      role="radiogroup"
                      aria-label="Star rating"
                    >
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoverRating || rating);
                        return (
                          <button
                            key={star}
                            type="button"
                            role="radio"
                            aria-checked={rating === star}
                            aria-label={`${star} star${star > 1 ? "s" : ""}`}
                            onClick={() => {
                              setRating(star);
                              setReviewError("");
                            }}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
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
                        {rating ? `${rating} / 5` : "Select a rating"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reviewComment"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                    >
                      Comment{" "}
                      <span className="font-semibold normal-case tracking-normal text-[#8A9691]">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="reviewComment"
                      rows={4}
                      maxLength={1000}
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Tell other buyers about your experience with this item and seller."
                      className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm leading-6 text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
                    />
                    <p className="mt-1 text-right text-[11px] text-[#8A9691]">
                      {comment.length}/1000
                    </p>
                  </div>

                  {reviewError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                    >
                      {reviewError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy === "review"}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy === "review" && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {busy === "review" ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              ) : (
                <div className="rounded-xl border border-dashed border-[#E3DCD0] bg-[#F7F4EE] px-5 py-6 text-center">
                  <MessageSquareText className="mx-auto h-8 w-8 text-[#D9C9B0]" />
                  <p className="mt-3 text-sm font-semibold text-[#14201C]">
                    {status === "delivered"
                      ? "This order already has a review."
                      : "Reviews unlock once this order is delivered."}
                  </p>
                  <p className="mt-1 text-xs text-[#8A9691]">
                    {status === "accepted"
                      ? "Confirm delivery with “Mark as Delivered” above to leave your review."
                      : status === "pending"
                        ? "The seller still needs to accept this order. Once accepted and delivered, you can review it."
                        : "Only delivered orders can be reviewed."}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ============ RIGHT COLUMN ============ */}
        <aside className="space-y-6">
          {/* BUYER ACTIONS */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Actions
            </h2>

            <div className="mt-4 space-y-2.5">
              {canPay && (
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={Boolean(busy)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15493A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy === "pay" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  {busy === "pay" ? "Starting checkout..." : "Pay Now"}
                </button>
              )}

              {canDeliver && (
                <button
                  type="button"
                  onClick={() => openConfirm("deliver")}
                  disabled={Boolean(busy)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15493A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Truck className="h-4 w-4" />
                  Mark as Delivered
                </button>
              )}

              {receiptAvailable ? (
                <button
                  type="button"
                  onClick={handleReceipt}
                  disabled={busy === "receipt"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy === "receipt" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {busy === "receipt"
                    ? "Preparing receipt..."
                    : "Download Receipt"}
                </button>
              ) : (
                <p className="rounded-xl bg-[#F7F4EE] px-4 py-3 text-xs leading-5 text-[#8A9691]">
                  Your receipt becomes available once the order is delivered or
                  marked as paid.
                </p>
              )}

              {canReview && (
                <a
                  href="#reviewComment"
                  onClick={(event) => {
                    event.preventDefault();
                    document
                      .getElementById("reviewComment")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" });
                    document.getElementById("reviewComment")?.focus();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
                >
                  <MessageSquareText className="h-4 w-4" />
                  Leave a Review
                </a>
              )}

              {canCancel && (
                <button
                  type="button"
                  onClick={() => openConfirm("cancel")}
                  disabled={Boolean(busy)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Order
                </button>
              )}

              {!canDeliver && !canCancel && !canReview && !canPay && (
                <p className="rounded-xl bg-[#F7F4EE] px-4 py-3 text-xs leading-5 text-[#8A9691]">
                  {status === "pending" &&
                    "Waiting for payment confirmation."}
                  {status === "confirmed" &&
                    "Payment received. Waiting for the seller to ship your order."}
                  {status === "shipped" &&
                    "Your order has been shipped. Mark it as delivered once you receive it."}
                  {status === "accepted" &&
                    "Once your item arrives, mark it as delivered to unlock reviews and receipts."}
                  {status === "delivered" &&
                    "This order is complete. You can download your receipt" +
                      (hasReview ? "." : " and leave a review above.")}
                  {status === "rejected" &&
                    "The seller declined this order. You can browse other listings to find a similar item."}
                  {status === "cancelled" &&
                    "This order was cancelled. You can place a new order from the listing page."}
                </p>
              )}
            </div>
          </section>

          {/* SELLER INFO */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="flex items-center gap-2 border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              <Store className="h-4 w-4" />
              Seller Information
            </h2>

            <div className="space-y-3 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF5F2] text-[#15493A]">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#14201C]">
                    {seller.name || "Seller"}
                    {seller.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-100">
                        <BadgeCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </p>
                  {seller.businessName && (
                    <p className="mt-0.5 text-xs font-semibold text-[#5C6B65]">
                      {seller.businessName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-3">
                <InfoItem label="Email">
                  {seller.email ? (
                    <a
                      href={`mailto:${seller.email}`}
                      className="text-[#15493A] hover:underline"
                    >
                      {seller.email}
                    </a>
                  ) : (
                    "—"
                  )}
                </InfoItem>
                <InfoItem label="Member since">
                  {seller.memberSince ? formatDate(seller.memberSince) : "—"}
                </InfoItem>
              </div>
            </div>
          </section>

          {/* PAYMENT INFO */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white">
            <h2 className="flex items-center gap-2 border-b border-[#EFEBE3] px-5 py-4 text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              <CreditCard className="h-4 w-4" />
              Payment Information
            </h2>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between rounded-xl bg-[#F7F4EE] px-4 py-3">
                <span className="text-sm font-semibold text-[#5C6B65]">
                  Amount
                </span>
                <span className="text-lg font-extrabold text-[#15493A]">
                  {formatTaka(payment.amount ?? order.amount)}
                </span>
              </div>

              <div className="grid gap-3">
                <InfoItem label="Payment status">
                  <StatusBadge
                    status={payment.status || "unpaid"}
                    kind="payment"
                  />
                </InfoItem>
                <InfoItem label="Payment method">
                  {payment.method
                    ? String(payment.method).toUpperCase()
                    : "Not specified"}
                </InfoItem>
                <InfoItem label="Paid at">
                  {payment.paidAt ? formatDateTime(payment.paidAt) : "—"}
                </InfoItem>

                {payment.refundStatus && payment.refundStatus !== "none" && (
                  <>
                    <InfoItem label="Refund status">
                      <StatusBadge
                        status={payment.refundStatus}
                        kind="payment"
                      />
                    </InfoItem>
                    {payment.refundAmount > 0 && (
                      <InfoItem label="Refund amount">
                        {formatTaka(payment.refundAmount)}
                      </InfoItem>
                    )}
                    {payment.refundReason && (
                      <InfoItem label="Refund reason">
                        {payment.refundReason}
                      </InfoItem>
                    )}
                    {payment.refundNote && (
                      <InfoItem label="Refund note">
                        {payment.refundNote}
                      </InfoItem>
                    )}
                  </>
                )}
              </div>

              {receiptAvailable ? (
                <button
                  type="button"
                  onClick={handleReceipt}
                  disabled={busy === "receipt"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E3DCD0] bg-white px-4 py-2.5 text-xs font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Receipt
                </button>
              ) : (
                <p className="flex items-start gap-2 text-xs leading-5 text-[#8A9691]">
                  <Wallet className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  A receipt will be available once payment is confirmed or the
                  order is delivered.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>

      {/* ============ CONFIRM MODALS ============ */}
      <ConfirmModal
        open={confirm.open && confirm.kind === "deliver"}
        title="Mark this order as delivered?"
        message="Confirm that you have received this item. This completes the order and unlocks reviews and your receipt."
        confirmLabel={busy === "deliver" ? "Marking delivered..." : "Yes, mark delivered"}
        cancelLabel="Not yet"
        loading={busy === "deliver"}
        tone="primary"
        onConfirm={handleDeliver}
        onCancel={closeConfirm}
      >
        <div className="flex items-start gap-2 rounded-xl bg-[#EEF5F2] px-4 py-3 text-xs leading-5 text-[#15493A]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          This action can&apos;t be undone.
        </div>
      </ConfirmModal>

      <ConfirmModal
        open={confirm.open && confirm.kind === "cancel"}
        title="Cancel this order?"
        message={`This will cancel your order for "${
          order.listingTitle || product.title || "this listing"
        }". Cancelled orders can't be restored.`}
        confirmLabel={busy === "cancel" ? "Cancelling..." : "Cancel order"}
        cancelLabel="Keep order"
        loading={busy === "cancel"}
        tone="danger"
        onConfirm={handleCancel}
        onCancel={closeConfirm}
      />

      {/* Keep an accessible live region while the review modal state exists */}
      <span className="sr-only" aria-live="polite">
        {hasReview ? "Review submitted." : ""}
      </span>
    </div>
  );
};

export default BuyerOrderDetailsPage;
