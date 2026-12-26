"use client";

// Shared visual building blocks for the Phase 08 admin pages.
// Matches the existing dashboard palette (#15493A / #14201C / #E3DCD0) and
// keeps loading, error, empty and confirmation states consistent.

import { useEffect } from "react";
import {
  AlertTriangle,
  Inbox,
  Loader2,
  Search,
  X,
} from "lucide-react";

export const inputClass =
  "h-12 w-full rounded-xl border border-[#E3DCD0] bg-white px-4 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]";

export const selectClass =
  "h-12 w-full rounded-xl border border-[#E3DCD0] bg-white px-4 text-sm font-bold text-[#14201C] outline-none transition focus:border-[#15493A] sm:w-auto";

export const primaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#14201C] hover:text-[#14201C] disabled:cursor-not-allowed disabled:opacity-60";

export const dangerButton =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60";

export const tableCardClass =
  "overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white shadow-sm";

export function Spinner({ className = "h-4 w-4" }) {
  return <Loader2 aria-hidden="true" className={`${className} animate-spin`} />;
}

export function AdminHeader({ title, description, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-[#15493A]">Admin Dashboard</p>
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

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
    >
      <span className="flex items-start gap-2">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, children }) {
  return (
    <div className="rounded-2xl border border-[#E3DCD0] bg-white p-10 text-center shadow-sm">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F7F4EE] text-[#15493A]">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-serif text-2xl font-bold text-[#14201C]">
        {title}
      </h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5C6B65]">
          {description}
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className={`${tableCardClass} p-5`}>
      <div className="animate-pulse space-y-3">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: cols }).map((__, colIndex) => (
              <div
                key={colIndex}
                className="h-9 rounded-lg bg-[#F1EDE5]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchField({ value, onChange, placeholder }) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9691]"
      />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-12 w-full rounded-xl border border-[#E3DCD0] bg-white pl-11 pr-4 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
      />
    </div>
  );
}

export function FilterSelect({ value, onChange, label, children, className = "" }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      className={`${selectClass} ${className}`}
    >
      {children}
    </select>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = "max-w-2xl",
}) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#14201C]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-2xl border border-[#E3DCD0] bg-white shadow-2xl sm:rounded-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EFEBE3] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#14201C]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-sm text-[#5C6B65]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 rounded-full p-2 text-[#5C6B65] transition hover:bg-[#F7F4EE] hover:text-[#14201C]"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EFEBE3] bg-[#FBFAF8] px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  tone = "danger",
  onConfirm,
  onCancel,
  children,
}) {
  const confirmClass =
    tone === "danger" ? dangerButton : primaryButton;

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onCancel}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className={`${secondaryButton} px-4 py-2`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`${confirmClass} px-4 py-2`}
          >
            {loading && <Spinner />}
            {confirmLabel}
          </button>
        </>
      }
    >
      {message && (
        <p className="text-sm leading-6 text-[#5C6B65]">{message}</p>
      )}
      {children && <div className="mt-4 space-y-3">{children}</div>}
    </Modal>
  );
}

export function InfoItem({ label, children }) {
  return (
    <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-3.5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
        {label}
      </p>
      <div className="mt-1 break-words text-sm font-semibold text-[#14201C]">
        {children ?? "—"}
      </div>
    </div>
  );
}
