"use client";

// Shared visual building blocks for the Phase 07 buyer dashboard pages.
// Matches the BechaKena palette (#15493A / #14201C / #E3DCD0) and keeps
// loading, error, empty and success states consistent across sections.

import { AlertCircle, Loader2, Star } from "lucide-react";

export const ORDER_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  delivered: "bg-teal-50 text-teal-700 ring-teal-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

export const PAYMENT_STATUS_STYLES = {
  unpaid: "bg-slate-100 text-slate-600 ring-slate-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  refunded: "bg-sky-50 text-sky-700 ring-sky-100",
  failed: "bg-rose-50 text-rose-700 ring-rose-100",
  requested: "bg-amber-50 text-amber-700 ring-amber-100",
  refund_requested: "bg-amber-50 text-amber-700 ring-amber-100",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
};

export const APPLICATION_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
};

export function StatusBadge({
  status,
  kind = "order",
  className = "",
}) {
  const styles =
    kind === "payment"
      ? PAYMENT_STATUS_STYLES
      : kind === "application"
        ? APPLICATION_STATUS_STYLES
        : ORDER_STATUS_STYLES;
  const value = status || (kind === "payment" ? "unpaid" : "pending");

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${
        styles[value] || ORDER_STATUS_STYLES.pending
      } ${className}`}
    >
      {String(value).replace(/_/g, " ")}
    </span>
  );
}

export function RatingStars({
  rating = 0,
  size = "h-4 w-4",
  label = true,
}) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={label ? `${value} out of 5 stars` : undefined}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          className={`${size} ${
            star <= value
              ? "fill-[#F59E0B] text-[#F59E0B]"
              : "text-[#D8D2C6]"
          }`}
        />
      ))}
    </span>
  );
}

export function BuyerPageHeader({
  eyebrow = "Buyer Dashboard",
  title,
  description,
  children,
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-[#15493A]">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold text-[#14201C]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[#5C6B65]">{description}</p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  );
}

export function BuyerLoading({ label = "Loading..." }) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center py-32">
      <Loader2
        aria-hidden="true"
        className="h-8 w-8 animate-spin text-[#15493A]"
      />
      <p className="mt-3 text-sm text-[#5C6B65]">{label}</p>
    </div>
  );
}

export function BuyerErrorState({ title, message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-200 bg-white p-8 text-center"
    >
      <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
      <h2 className="mt-3 font-bold text-[#14201C]">
        {title || "Something went wrong"}
      </h2>
      {message && <p className="mt-2 text-sm text-[#5C6B65]">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
        >
          Try again
        </button>
      )}
    </div>
  );
}
