"use client";

// ============================================================
// CHECKOUT PAYMENT CANCELLED — /checkout/cancel
// Buyer left Stripe Checkout without paying. The backend marks the
// payment attempt as failed/cancelled while the order stays pending,
// so the buyer can retry payment safely.
// ============================================================

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { cancelOrderPayment } from "@/app/lib/payment";

function CheckoutCancelContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const orderId = searchParams.get("order_id") || "";
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;

  const [state, setState] = useState({ loading: true, message: "" });
  const startedRef = useRef(false);

  useEffect(() => {
    if (isPending || !user || (!sessionId && !orderId) || startedRef.current) return;
    startedRef.current = true;

    (async () => {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();
        if (tokenError || !tokenData?.token) {
          setState({
            loading: false,
            message: "Your payment was not completed. Sign in to retry from your order.",
          });
          return;
        }
        const result = await cancelOrderPayment(
          sessionId,
          orderId,
          tokenData.token,
        );
        setState({
          loading: false,
          message:
            result.message ||
            "Payment cancelled. No money was taken and your order is still pending.",
        });
      } catch (error) {
        setState({
          loading: false,
          message:
            error.message ||
            "Payment was not completed. You can retry from your order.",
        });
      }
    })();
  }, [isPending, user, sessionId, orderId]);

  const wrapClass =
    "flex min-h-[70vh] items-center justify-center bg-paper px-4 py-14";

  return (
    <main className={wrapClass}>
      <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-600">
          {isPending || state.loading ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <XCircle className="h-7 w-7" />
          )}
        </span>

        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-700">
          Checkout cancelled
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] text-ink">
          Payment cancelled
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {state.loading
            ? "Updating your payment status..."
            : state.message ||
              "You left the payment page before paying, so no money was taken. Your order is still pending and can be paid again."}
        </p>

        <div className="mt-6 rounded-xl border border-line bg-paper px-4 py-3 text-left text-xs leading-5 text-muted">
          Order status and payment status are tracked separately. A cancelled or
          failed payment never confirms an order — the order is only confirmed
          after Stripe payment is verified by our server.
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            Retry payment
          </Link>
          <Link
            href="/alllisting"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-white px-5 text-sm font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
          >
            Browse listings
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutCancelPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-14">
          <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
        </main>
      }
    >
      <CheckoutCancelContent />
    </Suspense>
  );
}
