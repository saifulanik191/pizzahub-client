import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { stripe } from "../lib/stripe";
import { checkoutVerify } from "../lib/payment";
import { getTokenFromServer } from "../lib/getTokenFromServer";

// ============ SMALL PIECES ============
const Row = ({ label, value, mono = false }) => (
  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEBE3] py-3 last:border-b-0">
    <span className="text-sm text-[#5C6B65]">{label}</span>
    <span
      className={`max-w-[60%] break-all text-right text-sm font-bold text-[#14201C] ${
        mono ? "font-mono text-[12px]" : ""
      }`}
    >
      {value}
    </span>
  </div>
);

const NoticeCard = ({ tone, icon: Icon, title, children, actions }) => (
  <main className="flex min-h-[70vh] items-center justify-center bg-[#F7F4EE] px-4 py-12">
    <div className="w-full max-w-lg rounded-3xl border border-[#E3DCD0] bg-white p-8 text-center shadow-[0_24px_60px_rgba(36,36,36,0.10)]">
      <span
        className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${
          tone === "success"
            ? "bg-[#E8F6EE] text-[#1D7A4C]"
            : "bg-[#EEF5F2] text-[#15493A]"
        }`}
      >
        <Icon className="h-7 w-7" />
      </span>

      <h1 className="mt-5 font-serif text-3xl font-bold text-[#14201C]">
        {title}
      </h1>

      <div className="mt-3 text-sm leading-6 text-[#5C6B65]">{children}</div>

      {actions && <div className="mt-7 flex flex-col gap-3 sm:flex-row">{actions}</div>}
    </div>
  </main>
);

// ============ PAYMENT SUCCESS PAGE (Step 5 + 9 + 15) ============
export default async function SuccessPage({ searchParams }) {
  const { session_id } = await searchParams;

  if (!session_id) {
    return (
      <NoticeCard
        tone="error"
        icon={XCircle}
        title="Missing payment session"
        actions={
          <Link
            href="/dashboard/vendor/subscription"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15493A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            Back to plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      >
        We couldn&apos;t find a <code>session_id</code>. If you completed a
        payment, your Premium access is still activated automatically.
      </NoticeCard>
    );
  }

  // ============ 1. STRIPE THEKE SESSION RETRIEVE (server-side) ============
  let session = null;
  let retrieveError = "";

  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    });
  } catch (err) {
    console.error("Checkout session retrieve error:", err);
    retrieveError = err.message;
  }

  if (!session) {
    return (
      <NoticeCard
        tone="error"
        icon={XCircle}
        title="Payment session not found"
        actions={
          <Link
            href="/dashboard/vendor/subscription"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15493A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            Back to plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      >
        {retrieveError || "This session doesn't exist or has expired."}
      </NoticeCard>
    );
  }

  // ============ 2. BACKEND E PAYMENT VERIFY (Step 15) ============
  // Frontend er redirect ke trust kora hoy na — backend Stripe diye
  // abar verify kore, transaction save kore ar premium on kore.
  let verification = { ok: false, verified: false, message: "" };

  try {
    const token = await getTokenFromServer();
    verification = await checkoutVerify(session_id, token);
  } catch (err) {
    console.error("Payment verify call failed:", err);
    verification = { ok: false, verified: false, message: err.message };
  }

  const verified = verification.verified === true;
  const paid = session.payment_status === "paid";

  // ============ STEP 9: PAYMENT INFORMATION ============
  const status = session.status; // complete / open / expired
  const customerEmail =
    session.customer_details?.email || session.customer_email || "—";
  const metadata = session.metadata || {};
  const paymentIntent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || "—";
  const paymentStatus = session.payment_status; // paid / unpaid / no_payment_required

  const amount = (session.amount_total ?? 0) / 100;
  const currency = (session.currency || "usd").toUpperCase();
  const amountLabel = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toLowerCase() === "usd" ? "usd" : currency.toLowerCase(),
  }).format(amount);

  // ============ ERROR / PENDING STATES ============
  if (!paid) {
    return (
      <NoticeCard
        tone="error"
        icon={XCircle}
        title="Payment not completed"
        actions={
          <>
            <Link
              href="/dashboard/vendor/subscription"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15493A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F]"
            >
              Try again
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/cancel"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E3DCD0] px-5 py-3 text-sm font-bold text-[#14201C] transition hover:border-[#15493A] hover:text-[#15493A]"
            >
              What happened?
            </Link>
          </>
        }
      >
        Stripe reported this payment as <strong>{paymentStatus}</strong>. No
        Premium access was activated.
      </NoticeCard>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#F7F4EE] px-4 py-12">
      <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E3DCD0] bg-white shadow-[0_24px_60px_rgba(36,36,36,0.10)]">
        {/* ACCENT STRIP */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1D7A4C] via-[#3FA76A] to-[#E39A3B]" />

        <div className="px-6 py-8 sm:px-8">
          {/* ============ HEADER ============ */}
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[#E8F6EE] text-[#1D7A4C]">
            <CheckCircle2 className="h-7 w-7" />
          </span>

          <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#1D7A4C]">
            {verified ? "Payment verified" : "Payment received"}
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#14201C]">
            You&apos;re on Premium!
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#5C6B65]">
            {verified
              ? "Your payment was confirmed by our server and saved to your account. Unlimited listings, the Premium badge and featured placement are unlocked."
              : "Your payment went through. We are confirming it with Stripe right now — Premium activates automatically once confirmed."}
          </p>

          {/* ============ VERIFY NOTICE ============ */}
          <div
            className={`mt-5 flex items-start gap-3 rounded-xl px-4 py-3 text-sm ${
              verified
                ? "border border-[#B5D4C8] bg-[#E8F6EE] text-[#1D7A4C]"
                : "border border-[#F0E0BC] bg-[#FFF9E8] text-[#8A6D00]"
            }`}
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {verified
                ? verification.message ||
                  "Verified server-side against Stripe — the frontend redirect alone was not trusted."
                : verification.message ||
                  "Waiting for server-side confirmation (webhook or verify call)."}
            </span>
          </div>

          {/* ============ PAYMENT INFORMATION (Step 9) ============ */}
          <div className="mt-6 rounded-2xl border border-[#E3DCD0] bg-[#F7F4EE] px-5 py-2">
            <p className="pb-2 pt-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#15493A]">
              Payment information
            </p>

            <Row label="Status" value={status} />
            <Row label="Billing email" value={customerEmail} />
            <Row label="Payment intent" value={paymentIntent} mono />
            <Row label="Payment status" value={paymentStatus} />
            <Row label="Amount" value={`${amountLabel} ${currency}`} />
            <Row
              label="Metadata (userId)"
              value={
                Object.keys(metadata).length
                  ? Object.entries(metadata)
                      .map(([key, value]) => `${key}: ${value}`)
                      .join(" · ")
                  : "—"
              }
              mono
            />
            <Row
              label="Session ID"
              value={session.id}
              mono
            />
          </div>

          {/* ============ PREMIUM PERKS ============ */}
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#FFF9E8] px-4 py-3">
            <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[#AD661C]" />
            <p className="text-sm leading-6 text-[#5C6B65]">
              <span className="font-bold text-[#14201C]">
                Premium seller badge
              </span>{" "}
              now shows on your store, and you can publish unlimited active
              listings.
            </p>
          </div>

          {/* ============ ACTIONS ============ */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/vendor/subscription"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15493A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F]"
            >
              View my plan
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/dashboard/vendor"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E3DCD0] px-5 py-3 text-sm font-bold text-[#14201C] transition hover:border-[#15493A] hover:text-[#15493A]"
            >
              Open seller dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
