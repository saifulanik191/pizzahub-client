"use client";

// ============================================================
// CHECKOUT PAGE — /checkout/[id]
// Reached from "Buy now" on the listing details page.
// Collects buyer details and places the order via POST /orders.
// Buyer-only: sellers and admins can't place orders (server too).
// ============================================================

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Phone,
  ShoppingBag,
  Tag,
  User,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { isApprovedSeller, normalizeRole } from "@/app/lib/roles";
import { formatTaka } from "@/app/lib/currency";
import { createOrderCheckout } from "@/app/lib/payment";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// Today's date in Bangladesh (YYYY-MM-DD) — the order's base delivery date.
const getTodayDhakaDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// Accept 017XXXXXXXX as well as +8801XXXXXXXXX / 8801XXXXXXXXX.
const normalizeBdPhone = (value) => {
  let digits = String(value || "").replace(/[\s-]/g, "");
  if (digits.startsWith("+880")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("880")) digits = `0${digits.slice(3)}`;
  return digits;
};

const inputClass = (hasError) =>
  `h-12 w-full rounded-xl border bg-white px-4 text-sm text-ink outline-none transition placeholder:text-subtle focus:ring-4 ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/10"
      : "border-line focus:border-brand-500 focus:ring-brand-500/10"
  }`;

const CheckoutPage = () => {
  const { id } = useParams();
  const router = useRouter();

  // ============ SESSION ============
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user || null;
  const currentRole = currentUser ? normalizeRole(currentUser.role) : null;
  // Pending/rejected seller applicants are still buyers until approved.
  const canBuy =
    currentRole === "user" ||
    (currentRole === "seller" && !isApprovedSeller(currentUser));

  // ============ ITEM ============
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============ FORM ============
  // null until the buyer edits it, so the account name prefills naturally.
  const [fullNameInput, setFullNameInput] = useState(null);
  const fullName = fullNameInput ?? currentUser?.name ?? "";
  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentError, setPaymentError] = useState("");

  // ============ LISTING FETCH (public) ============
  useEffect(() => {
    if (sessionPending) return;

    // Only buyers (and pending seller applicants) can check out; the guard
    // below renders for other roles.
    if (!currentUser || !canBuy) return;

    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${SERVER_URL}/menu-items/${id}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to fetch listing");

        setItem(data);
      } catch (err) {
        console.error("Checkout Listing Fetch Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchItem();
  }, [id, sessionPending, currentUser, canBuy]);

  // ============ VALIDATION ============
  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!shippingAddress.trim()) {
      nextErrors.shippingAddress = "Please enter your shipping address.";
    }

    const cleanPhone = normalizeBdPhone(phone);
    if (!cleanPhone) {
      nextErrors.phone = "Please enter your phone number.";
    } else if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid 11-digit phone number like 017XXXXXXXX.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // ============ PLACE ORDER ============
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || placedOrder) return;

    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        toast.error("Your session expired. Please sign in again.");
        router.push("/login");
        return;
      }

      const cleanPhone = normalizeBdPhone(phone);
      const accountName = String(currentUser?.name || "").trim();
      const recipientName = fullName.trim();

      // Existing order contract: Phone + recipient go in the order message
      // so the seller can see them alongside the delivery address.
      const messageParts = [];
      if (recipientName && recipientName !== accountName) {
        messageParts.push(`Recipient: ${recipientName}`);
      }
      messageParts.push(`Phone: ${cleanPhone}`);

      const res = await fetch(`${SERVER_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({
          itemId: item._id,
          quantity: 1,
          deliveryDate: getTodayDhakaDate(),
          deliveryAddress: shippingAddress.trim(),
          message: messageParts.join("\n"),
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to place your order.");
      }

      const order = data.order || null;
      setPlacedOrder(order || { itemId: item._id });

      if (!order?._id) {
        throw new Error("Order was created but its id is missing.");
      }

      // Step 5: initialize Stripe Checkout for the freshly created pending
      // order using the server-calculated amount, then redirect to Stripe.
      const payment = await createOrderCheckout(order._id, tokenData.token);
      if (!payment.ok || !payment.url) {
        setPaymentError(payment.message || "Could not start the payment.");
        toast.error(payment.message || "Could not start the payment.");
        return;
      }

      toast.success("Redirecting to secure Stripe checkout...");
      window.location.assign(payment.url);
    } catch (err) {
      console.error("Place Order Error:", err);
      toast.error(err.message || "Failed to place your order.");
    } finally {
      setSubmitting(false);
    }
  };

  // ============ SESSION LOADING ============
  if (sessionPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-paper">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      </div>
    );
  }

  // ============ SIGNED OUT ============
  if (!currentUser) {
    return (
      <div className="min-h-[70vh] bg-paper px-4 py-16 text-ink">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Lock className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            Sign in to continue
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Please sign in with your buyer account to complete this order.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  // ============ BUYER-ONLY GUARD ============
  if (!canBuy) {
    return (
      <div className="min-h-[70vh] bg-paper px-4 py-16 text-ink">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <AlertCircle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            Checkout is for buyers only
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            {currentRole === "seller"
              ? "Approved seller accounts can't place buyer orders. Manage your listings and buyer orders from the Seller Dashboard."
              : "Admin accounts can't place orders."}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={
                currentRole === "seller" ? "/dashboard/vendor" : "/dashboard/admin"
              }
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              Go to Dashboard
            </Link>

            <Link
              href="/alllisting"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ============ ITEM LOADING ============
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-paper">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      </div>
    );
  }

  // ============ ITEM ERROR ============
  if (error || !item) {
    return (
      <div className="min-h-[70vh] bg-paper px-4 py-16 text-ink">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <AlertCircle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            Listing not available
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            {error || "We couldn't find this listing."}
          </p>

          <Link
            href="/alllisting"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  // Only approved + active listings are orderable (server enforces too).
  const orderable = !item.status || item.status === "approved";
  const isOwnListing =
    Boolean(item.vendorEmail) && item.vendorEmail === currentUser.email;

  if (!orderable || isOwnListing) {
    return (
      <div className="min-h-[70vh] bg-paper px-4 py-16 text-ink">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <AlertCircle className="h-7 w-7" />
          </span>

          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            {isOwnListing
              ? "You can't order your own listing"
              : "This listing isn't available for ordering right now"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            {isOwnListing
              ? "Your own listings can't be purchased from your buyer account."
              : "It may be pending review or inactive. Please explore other listings."}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={`/alllisting/${item._id}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to item
            </Link>

            <Link
              href="/alllisting"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-6 text-ink sm:py-8 lg:py-10">
      <Toaster position="top-center" />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ============ BACK LINK ============ */}
        <Link
          href={`/alllisting/${id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to item
        </Link>

        {/* ============ PAGE HEADER ============ */}
        <div className="mt-6">
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl">
            Checkout
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            Almost there! Where should your find go?
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-start lg:gap-8">
          {/* ============ LEFT: BUYER DETAILS ============ */}
          {placedOrder ? (
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <CheckCircle2 className="h-6 w-6" />
              </span>

              <h2 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] text-ink">
                {paymentError ? "Order created — payment not started" : "Order created!"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted">
                {paymentError
                  ? `${paymentError} Your order is saved as pending. Open it to retry payment securely.`
                  : "Complete your payment on Stripe to confirm this order. Your order stays pending until payment is verified."}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={
                    placedOrder?._id
                      ? `/dashboard/user/orders/${placedOrder._id}`
                      : "/dashboard/user/orders"
                  }
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-extrabold text-white shadow-[0_12px_24px_-16px_rgba(21,73,58,0.9)] transition hover:bg-brand-800"
                >
                  {paymentError ? "Retry payment" : "View my order"}
                </Link>

                <Link
                  href="/alllisting"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 text-sm font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
                >
                  Continue browsing
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Full name */}
                <div>
                  <label
                    htmlFor="full-name"
                    className="mb-2 block text-sm font-bold text-ink"
                  >
                    Full name
                  </label>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                    />
                    <input
                      id="full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullNameInput(e.target.value);
                        clearFieldError("fullName");
                      }}
                      placeholder="Your full name"
                      aria-invalid={fieldErrors.fullName ? "true" : undefined}
                      aria-describedby={
                        fieldErrors.fullName ? "full-name-error" : undefined
                      }
                      className={`${inputClass(Boolean(fieldErrors.fullName))} pl-11`}
                    />
                  </div>
                  {fieldErrors.fullName && (
                    <p
                      id="full-name-error"
                      className="mt-1.5 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Shipping address */}
                <div>
                  <label
                    htmlFor="shipping-address"
                    className="mb-2 block text-sm font-bold text-ink"
                  >
                    Shipping address
                  </label>
                  <div className="relative">
                    <MapPin
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-subtle"
                    />
                    <textarea
                      id="shipping-address"
                      name="shippingAddress"
                      rows={4}
                      autoComplete="street-address"
                      value={shippingAddress}
                      onChange={(e) => {
                        setShippingAddress(e.target.value);
                        clearFieldError("shippingAddress");
                      }}
                      placeholder="Street address, city and postal code"
                      aria-invalid={
                        fieldErrors.shippingAddress ? "true" : undefined
                      }
                      aria-describedby={
                        fieldErrors.shippingAddress
                          ? "shipping-address-error"
                          : undefined
                      }
                      className={`min-h-[120px] w-full resize-y rounded-xl border bg-white py-3 pl-11 pr-4 text-sm leading-6 text-ink outline-none transition placeholder:text-subtle focus:ring-4 ${
                        fieldErrors.shippingAddress
                          ? "border-danger focus:border-danger focus:ring-danger/10"
                          : "border-line focus:border-brand-500 focus:ring-brand-500/10"
                      }`}
                    />
                  </div>
                  {fieldErrors.shippingAddress && (
                    <p
                      id="shipping-address-error"
                      className="mt-1.5 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.shippingAddress}
                    </p>
                  )}
                </div>

                {/* Phone number */}
                <div>
                  <label
                    htmlFor="phone-number"
                    className="mb-2 block text-sm font-bold text-ink"
                  >
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                    />
                    <input
                      id="phone-number"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError("phone");
                      }}
                      placeholder="01XXXXXXXXX"
                      aria-invalid={fieldErrors.phone ? "true" : undefined}
                      aria-describedby={
                        fieldErrors.phone ? "phone-number-error" : undefined
                      }
                      className={`${inputClass(Boolean(fieldErrors.phone))} pl-11`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p
                      id="phone-number-error"
                      className="mt-1.5 text-xs font-semibold text-danger"
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-extrabold text-white shadow-[0_12px_24px_-16px_rgba(21,73,58,0.9)] transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Preparing secure checkout…
                    </>
                  ) : (
                    <>
                      Continue to payment
                      <Lock className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ============ RIGHT: ORDER SUMMARY ============ */}
          <aside className="rounded-3xl border border-line bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em] text-ink">
              <ShoppingBag
                aria-hidden="true"
                className="h-4 w-4 text-brand-700"
              />
              Order summary
            </h2>

            <div className="mt-5 flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-brand-50">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Tag aria-hidden="true" className="h-8 w-8 text-brand-300" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-bold leading-6 text-ink">
                  {item.name}
                </p>
                {item.location && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-muted">
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                    {item.location}
                  </p>
                )}
              </div>
            </div>

            <hr className="my-5 border-line" />

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-muted">Total</span>
              <span className="text-xl font-extrabold tracking-[-0.02em] text-ink">
                {formatTaka(item.price)}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
