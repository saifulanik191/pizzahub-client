"use client";

// ============================================================
// SUBSCRIPTION PAGE (vendor) — REAL STRIPE CHECKOUT
// "Upgrade to Premium" click → Next.js route handler
// (/api/checkout_sessions) Stripe Checkout Session banay →
// user Stripe-hosted payment page e redirect hoy → success
// (/success) e backend abar verify kore premium on kore.
// Plan status localStorage theke NA — backend (DB) theke ashe,
// karon better-auth session cookie-cache stale hote pare.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Settings,
  Sparkles,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { authClient } from "@/app/lib/auth-client";
import { getSubscriptionStatus } from "@/app/lib/payment";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const PLANS = {
  free: {
    id: "free",
    label: "The Starter",
    name: "Free",
    price: "$0",
    period: "/ forever",
    description: "For the neighborhood seller getting started.",
    features: [
      "Up to 3 active listings",
      "Seller dashboard",
      "Order management",
    ],
  },
  premium: {
    id: "premium",
    label: "The Growth Plan",
    name: "Premium",
    price: "$19",
    period: "/ month",
    description: "For the seller ready to reach a little more.",
    features: [
      "Unlimited active listings",
      "Premium seller badge",
      "Featured listing placement",
      "Everything in Free",
    ],
  },
};

const SubscriptionPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // ============ REAL PLAN STATUS (backend theke) ============
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startingCheckout, setStartingCheckout] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const isPremium = status?.premium === true;

  // ============ SUBSCRIPTION STATUS FETCH ============
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const data = await getSubscriptionStatus(tokenData.token);

        setStatus(data);
        setError("");
      } catch (err) {
        console.error("Subscription status error:", err);
        setError(err.message || "Failed to load your plan.");
      } finally {
        setLoading(false);
      }
    };

    if (isPending) return;
    if (!user) return;

    fetchStatus();
  }, [user, isPending]);

  // ============ STRIPE CHECKOUT (real payment) ============
  // Form er default submit o /api/checkout_sessions e jay (JS off holeo
  // kaj korbe), but JS thakle loading state + JSON redirect use korbo.
  const handleUpgrade = async (event) => {
    event.preventDefault();

    if (startingCheckout) return;
    setStartingCheckout(true);

    const toastId = toast.loading("Redirecting to Stripe...");

    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { Accept: "application/json" },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Could not start the checkout.");
      }

      // Stripe-hosted checkout page
      window.location.href = data.url;
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error(err.message || "Something went wrong", { id: toastId });
      setStartingCheckout(false);
    }
  };

  // ============ SUBSCRIPTION CANCEL (vendor nijer subscription) ============
  const handleCancelSubscription = async () => {
    if (cancelling) return;
    setCancelling(true);

    const toastId = toast.loading("Cancelling subscription...");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const response = await fetch(`${SERVER_URL}/payments/cancel-subscription`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel subscription.");
      }

      setStatus((previous) => ({
        ...previous,
        premium: false,
        plan: "free",
        planLabel: "Free",
        subscriptionStatus: "",
        currentPeriodEnd: null,
      }));

      toast.success(data.message || "Subscription cancelled.", {
        id: toastId,
      });
    } catch (err) {
      console.error("Cancel subscription error:", err);
      toast.error(err.message || "Something went wrong", { id: toastId });
    } finally {
      setCancelling(false);
    }
  };

  const renewLabel = status?.currentPeriodEnd
    ? new Date(status.currentPeriodEnd).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="mx-auto max-w-5xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER (same pattern as the other pages) ============ */}
      <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#15493A]">
            Seller Hub
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#14201C] sm:text-5xl">
            Subscription
          </h1>

          <p className="mt-2 text-[#5C6B65]">
            Here&apos;s what&apos;s happening with your seller plan today.
          </p>
        </div>

        {/* NOTE: there is no profile page yet — this goes to /dashboard */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E3DCD0] bg-white px-5 py-3 text-sm font-bold text-[#14201C] shadow-sm transition hover:border-[#15493A] hover:text-[#15493A]"
        >
          <Settings className="h-4 w-4" />
          Edit profile
        </Link>
      </div>

      {/* ============ SECTION INTRO ============ */}
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#15493A]">
          Plans that rise with you
        </p>

        <h2 className="mt-4 font-serif text-4xl font-bold text-[#14201C] sm:text-5xl">
          Make room for <em className="italic text-[#15493A]">more.</em>
        </h2>

        <p className="mt-3 text-[#5C6B65]">
          Choose a plan that fits your store. Payments are handled securely by
          Stripe Checkout.
        </p>
      </div>

      {/* ============ STATUS ERROR ============ */}
      {error && (
        <div className="mb-6 rounded-xl border border-[#FECACA] bg-[#EEF5F2] px-4 py-3 text-sm font-medium text-[#15493A]">
          {error}
        </div>
      )}

      {/* ============ CURRENT PLAN SUMMARY ============ */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-sm font-bold text-[#14201C]">
          <Crown
            className={`h-4 w-4 ${isPremium ? "text-[#AD661C]" : "text-[#8A9691]"}`}
          />
          Current plan:{" "}
          <span className={isPremium ? "text-[#15493A]" : "text-[#5C6B65]"}>
            {loading ? "Loading..." : isPremium ? "Premium" : "Free"}
          </span>
        </span>

        {isPremium && status?.subscriptionStatus && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-sm text-[#5C6B65]">
            Stripe status:{" "}
            <span className="font-bold text-[#14201C]">
              {status.subscriptionStatus}
            </span>
          </span>
        )}

        {isPremium && renewLabel && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-sm text-[#5C6B65]">
            Renews on{" "}
            <span className="font-bold text-[#14201C]">{renewLabel}</span>
          </span>
        )}
      </div>

      {/* ============ PLAN CARDS ============ */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- THE STARTER (FREE) ---------- */}
        <div className="flex flex-col rounded-2xl border border-[#E3DCD0] bg-white p-7 shadow-sm sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#15493A]">
            {PLANS.free.label}
          </p>

          <h3 className="mt-4 font-serif text-4xl font-bold text-[#14201C]">
            {PLANS.free.name}
          </h3>

          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-[#14201C]">
              {PLANS.free.price}
            </span>
            <span className="text-sm text-[#8A9691]">{PLANS.free.period}</span>
          </p>

          <p className="mt-1 text-sm text-[#5C6B65]">
            {PLANS.free.description}
          </p>

          <ul className="mt-6 flex-1 space-y-4">
            {PLANS.free.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1D7A4C]" />

                <span className="text-sm leading-6 text-[#14201C]">
                  {feature}
                </span>
              </li>
            ))}
          </ul>

          {/* CTA — Free current hole disabled, premium hole cancel option */}
          {!isPremium ? (
            <button
              type="button"
              disabled
              className="mt-7 w-full rounded-lg border border-[#E3DCD0] bg-white px-5 py-3.5 text-sm font-bold text-[#8A9691]"
            >
              {loading ? "Loading..." : "Current plan"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelSubscription}
              disabled={cancelling}
              className="mt-7 w-full rounded-lg border border-[#E3DCD0] bg-white px-5 py-3.5 text-sm font-bold text-[#14201C] transition hover:border-[#15493A] hover:text-[#15493A] disabled:opacity-60"
            >
              {cancelling ? "Cancelling..." : "Cancel subscription & downgrade"}
            </button>
          )}
        </div>

        {/* ---------- PREMIUM PLAN ---------- */}
        <div className="relative flex flex-col rounded-2xl bg-[#15493A] p-7 text-white shadow-lg sm:p-8">
          {/* MOST POPULAR BADGE */}
          <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-[#E39A3B] px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wide text-[#15493A]">
            <Sparkles className="h-3.5 w-3.5" />
            Most Popular
          </span>

          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFD9D6]">
            {PLANS.premium.label}
          </p>

          <h3 className="mt-4 font-serif text-4xl font-bold">
            {PLANS.premium.name}
          </h3>

          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold">
              {PLANS.premium.price}
            </span>
            <span className="text-sm text-[#FFD9D6]">
              {PLANS.premium.period}
            </span>
          </p>

          <p className="mt-1 text-sm text-[#FFD9D6]">
            {PLANS.premium.description}
          </p>

          <ul className="mt-6 flex-1 space-y-4">
            {PLANS.premium.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD9D6]" />

                <span className="text-sm leading-6 text-white">{feature}</span>
              </li>
            ))}
          </ul>

          {/* CTA — Free current hole Stripe checkout form, premium hole disabled */}
          {!isPremium ? (
            <>
              {/* CHECKOUT BUTTON FORM (Stripe quickstart pattern) */}
              <form
                action="/api/checkout_sessions"
                method="POST"
                onSubmit={handleUpgrade}
              >
                <button
                  type="submit"
                  disabled={startingCheckout}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F7F4EE] px-5 py-3.5 text-sm font-bold text-[#15493A] transition hover:bg-white disabled:opacity-60"
                >
                  {startingCheckout ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Redirecting to Stripe...
                    </>
                  ) : (
                    <>
                      Upgrade to Premium
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-[#FFD9D6]">
                Secure payment by Stripe. Premium activates only after the
                server verifies your payment.
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="mt-7 w-full rounded-lg border border-[#FFD9D6]/40 bg-[#A2271F] px-5 py-3.5 text-sm font-bold text-[#FFD9D6]"
              >
                {loading ? "Loading..." : "Current plan"}
              </button>

              <p className="mt-4 text-center text-xs text-[#FFD9D6]">
                You&apos;re on Premium — unlimited listings unlocked.
              </p>
            </>
          )}
        </div>
      </div>

      {/* ============ FAQ / NOTE ============ */}
      <div className="mt-8 rounded-2xl border border-[#E3DCD0] bg-white p-6 text-sm text-[#5C6B65] shadow-sm">
        <p>
          <span className="font-bold text-[#14201C]">How it works:</span> you
          are sent to Stripe&apos;s hosted checkout page. After payment, our
          server retrieves the session from Stripe, saves the transaction and
          only then unlocks Premium — the redirect alone never activates it.
          Free plan keeps up to 3 active listings.
        </p>
      </div>
    </div>
  );
};

export default SubscriptionPage;
