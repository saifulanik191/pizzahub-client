"use client";

// ============================================================
// SUBSCRIPTION PAGE (vendor)
// Reference layout: plan cards — The Starter (Free) / The Full
// Oven (Premium, Most Popular). UI tokens match the rest of the
// site (#FAF6EE bg, #B92D24 red, #E9DDCA border, rounded-2xl
// cards). DEMO ONLY: no payment happens. The plan is saved in
// localStorage, so it survives a refresh.
// ============================================================

import { useState, useSyncExternalStore } from "react";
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

const PLAN_KEY = "pizzahub-plan";

const PLANS = {
  free: {
    id: "free",
    label: "The Starter",
    name: "Free",
    price: "$0",
    period: "/ forever",
    description: "For the neighborhood shop getting started.",
    features: [
      "Up to 3 active menu items",
      "Vendor dashboard",
      "Order management",
    ],
  },
  premium: {
    id: "premium",
    label: "The Full Oven",
    name: "Premium",
    price: "$19",
    period: "/ month",
    description: "For the shop ready to serve a little more.",
    features: [
      "Unlimited active menu items",
      "Premium vendor badge",
      "Featured menu placement",
      "Everything in Free",
    ],
  },
};

// ============ PLAN STORE ============
// localStorage is an external system, so state comes from
// useSyncExternalStore instead of useState.
// (React Compiler rule: setState directly inside an effect is
// not allowed.)
const listeners = new Set();

const readPlan = () => {
  try {
    return window.localStorage.getItem(PLAN_KEY) === "premium"
      ? "premium"
      : "free";
  } catch {
    // localStorage blocked hole Free-i default
    return "free";
  }
};

const subscribeToPlan = (listener) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// SSR has no window — the server always renders "free", and the
// real plan appears after the client mounts (no hydration mismatch).
const getServerPlan = () => "free";

const writePlan = (value) => {
  try {
    window.localStorage.setItem(PLAN_KEY, value);
  } catch {
    // ignore — the UI still updates (listeners below)
  }

  listeners.forEach((listener) => listener());
};

const SubscriptionPage = () => {
  // ============ CURRENT PLAN (localStorage theke load) ============
  const plan = useSyncExternalStore(subscribeToPlan, readPlan, getServerPlan);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const isPremium = plan === "premium";

  // ============ DEMO CHECKOUT (no real payment) ============
  const confirmUpgrade = async () => {
    setProcessing(true);

    // Fake processing delay — gives the demo checkout a real feel
    await new Promise((resolve) => setTimeout(resolve, 800));

    writePlan("premium");

    setProcessing(false);
    setCheckoutOpen(false);
    toast.success("You're on Premium now! (Demo — no payment taken)");
  };

  const handleDowngrade = () => {
    writePlan("free");
    toast.success("Switched back to the Free plan.");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER (same pattern as the other pages) ============ */}
      <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
            Your Pizzeria
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#242424] sm:text-5xl">
            Subscription
          </h1>

          <p className="mt-2 text-[#77716C]">
            Here&apos;s what&apos;s happening at your shop today.
          </p>
        </div>

        {/* NOTE: there is no profile page yet — this goes to /dashboard */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E9DDCA] bg-white px-5 py-3 text-sm font-bold text-[#242424] shadow-sm transition hover:border-[#B92D24] hover:text-[#B92D24]"
        >
          <Settings className="h-4 w-4" />
          Edit profile
        </Link>
      </div>

      {/* ============ SECTION INTRO ============ */}
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
          Plans that rise with you
        </p>

        <h2 className="mt-4 font-serif text-4xl font-bold text-[#242424] sm:text-5xl">
          Make room for <em className="italic text-[#B92D24]">more.</em>
        </h2>

        <p className="mt-3 text-[#77716C]">
          Choose a plan that fits your shop. Demo checkout — no payment is
          collected.
        </p>
      </div>

      {/* ============ CURRENT PLAN SUMMARY ============ */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E9DDCA] bg-white px-4 py-2 text-sm font-bold text-[#242424]">
          <Crown
            className={`h-4 w-4 ${isPremium ? "text-[#B07C00]" : "text-[#A39A8F]"}`}
          />
          Current plan:{" "}
          <span className={isPremium ? "text-[#B92D24]" : "text-[#77716C]"}>
            {isPremium ? "Premium" : "Free"}
          </span>
        </span>
      </div>

      {/* ============ PLAN CARDS ============ */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- THE STARTER (FREE) ---------- */}
        <div className="flex flex-col rounded-2xl border border-[#E9DDCA] bg-white p-7 shadow-sm sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
            {PLANS.free.label}
          </p>

          <h3 className="mt-4 font-serif text-4xl font-bold text-[#242424]">
            {PLANS.free.name}
          </h3>

          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-[#242424]">
              {PLANS.free.price}
            </span>
            <span className="text-sm text-[#A39A8F]">{PLANS.free.period}</span>
          </p>

          <p className="mt-1 text-sm text-[#77716C]">
            {PLANS.free.description}
          </p>

          <ul className="mt-6 flex-1 space-y-4">
            {PLANS.free.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#157F3D]" />

                <span className="text-sm leading-6 text-[#242424]">
                  {feature}
                </span>
              </li>
            ))}
          </ul>

          {/* CTA — shown while Free is the current plan */}
          {!isPremium ? (
            <button
              type="button"
              disabled
              className="mt-7 w-full rounded-lg border border-[#E9DDCA] bg-white px-5 py-3.5 text-sm font-bold text-[#A39A8F]"
            >
              Current plan
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDowngrade}
              className="mt-7 w-full rounded-lg border border-[#E9DDCA] bg-white px-5 py-3.5 text-sm font-bold text-[#242424] transition hover:border-[#B92D24] hover:text-[#B92D24]"
            >
              Downgrade to Free
            </button>
          )}
        </div>

        {/* ---------- THE FULL OVEN (PREMIUM) ---------- */}
        <div className="relative flex flex-col rounded-2xl bg-[#B92D24] p-7 text-white shadow-lg sm:p-8">
          {/* MOST POPULAR BADGE */}
          <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-[#FFC107] px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wide text-[#B92D24]">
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

          {/* CTA — shown while Premium is NOT the current plan */}
          {!isPremium ? (
            <>
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FAF6EE] px-5 py-3.5 text-sm font-bold text-[#B92D24] transition hover:bg-white"
              >
                Upgrade to Premium
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-4 text-center text-xs text-[#FFD9D6]">
                Demo only. No actual payment is processed.
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="mt-7 w-full rounded-lg border border-[#FFD9D6]/40 bg-[#A2271F] px-5 py-3.5 text-sm font-bold text-[#FFD9D6]"
              >
                Current plan
              </button>

              <p className="mt-4 text-center text-xs text-[#FFD9D6]">
                You&apos;re on Premium — unlimited menu items unlocked.
              </p>
            </>
          )}
        </div>
      </div>

      {/* ============ FAQ / NOTE ============ */}
      <div className="mt-8 rounded-2xl border border-[#E9DDCA] bg-white p-6 text-sm text-[#77716C] shadow-sm">
        <p>
          <span className="font-bold text-[#242424]">Demo checkout:</span> this
          plan change is stored on this device only — no card details are asked
          for and no money is charged. Premium unlocks unlimited active menu
          items, a premium badge, and featured placement.
        </p>
      </div>

      {/* ============ DEMO CHECKOUT MODAL ============ */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !processing && setCheckoutOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Demo checkout"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#E9DDCA] bg-white p-6 shadow-2xl"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#FCE8E5] text-[#B92D24]">
              <Crown className="h-6 w-6" />
            </span>

            <h3 className="mt-4 font-serif text-2xl font-bold text-[#242424]">
              Upgrade to Premium
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#77716C]">
              You&apos;re switching to{" "}
              <span className="font-bold text-[#242424]">
                The Full Oven — $19 / month
              </span>
              . This is a demo checkout: no payment is collected.
            </p>

            <div className="mt-5 rounded-xl bg-[#FAF6EE] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#77716C]">Plan</span>
                <span className="font-bold text-[#242424]">Premium</span>
              </div>

              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-[#77716C]">Due today</span>
                <span className="font-bold text-[#157F3D]">$0.00 (demo)</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
              <button
                type="button"
                onClick={confirmUpgrade}
                disabled={processing}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#B92D24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#98231D] disabled:opacity-60"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Confirm demo upgrade
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                disabled={processing}
                className="rounded-lg border border-[#E9DDCA] bg-white px-5 py-3 text-sm font-bold text-[#242424] transition hover:border-[#B92D24] hover:text-[#B92D24] disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
