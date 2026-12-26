"use client";

// ============================================================
// CHECKOUT PAYMENT SUCCESS — /checkout/success?session_id=...
// Stripe redirects here after payment. The backend re-verifies the
// session with Stripe before the order is confirmed as paid.
// ============================================================

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { verifyOrderPayment } from "@/app/lib/payment";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const orderId = searchParams.get("order_id") || "";
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;

  const [result, setResult] = useState({
    status: "loading",
    message: "",
    order: null,
  });
  const startedRef = useRef(false);

  useEffect(() => {
    if (isPending || !user || !sessionId || startedRef.current) return;
    startedRef.current = true;

    (async () => {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();
        if (tokenError || !tokenData?.token) {
          setResult({
            status: "error",
            message: "Your session expired. Please sign in and check your orders.",
            order: null,
          });
          return;
        }

        const verification = await verifyOrderPayment(sessionId, tokenData.token);
        const order = verification.order || null;
        if (verification.verified) {
          setResult({
            status: "success",
            message: verification.message || "Payment verified. Your order is confirmed.",
            order,
          });
        } else {
          const retryable = Boolean(order?._id || orderId);
          setResult({
            status: "error",
            message:
              verification.message ||
              "We couldn't verify this payment yet. If money was deducted it will be refunded or confirmed shortly.",
            order,
            retryable,
          });
        }
      } catch (error) {
        setResult({
          status: "error",
          message: error.message || "Payment verification failed.",
          order: null,
        });
      }
    })();
  }, [isPending, user, sessionId, orderId]);

  const wrapClass =
    "flex min-h-[70vh] items-center justify-center bg-paper px-4 py-14";

  if (isPending) {
    return (
      <main className={wrapClass}>
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className={wrapClass}>
        <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <AlertCircle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">
            Sign in to verify your payment
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Payments are always verified against your own account. Sign in and
            open your orders to check the status.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!sessionId) {
    return (
      <main className={wrapClass}>
        <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <AlertCircle className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">
            Missing payment session
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            We couldn&apos;t find a payment reference. Check your orders to see
            the latest payment status.
          </p>
          <Link
            href="/dashboard/user/orders"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            My Orders
          </Link>
        </div>
      </main>
    );
  }

  const isLoading = result.status === "loading";
  const isSuccess = result.status === "success";
  const orderLink = result.order?._id
    ? `/dashboard/user/orders/${result.order._id}`
    : orderId
      ? `/dashboard/user/orders/${orderId}`
      : "/dashboard/user/orders";

  return (
    <main className={wrapClass}>
      <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <span
          className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${
            isSuccess
              ? "bg-brand-50 text-brand-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {isLoading ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : isSuccess ? (
            <CheckCircle2 className="h-7 w-7" />
          ) : (
            <AlertCircle className="h-7 w-7" />
          )}
        </span>

        <h1 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] text-ink">
          {isLoading
            ? "Verifying your payment..."
            : isSuccess
              ? "Payment successful!"
              : "Payment not verified"}
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          {isLoading
            ? "Please wait while we confirm the payment securely with Stripe."
            : result.message ||
              "We couldn't verify this payment yet. Please check your orders."}
        </p>

        {!isLoading && (
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={orderLink}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
            >
              {isSuccess ? "View my order" : "Open order"}
            </Link>
            <Link
              href="/dashboard/user/orders"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
            >
              My Orders
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-14">
          <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
        </main>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
