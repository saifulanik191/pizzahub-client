import Link from "next/link";
import { ArrowRight, ShoppingCart, XCircle } from "lucide-react";

// ============ PAYMENT CANCEL PAGE ============
// Stripe checkout theke user "cancel" click korle ei page e ashe.
// Ekhane kono charge hoy na — abar plan page theke start korte pare.
const CancelPage = () => (
  <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF6EE] px-4 py-12">
    <div className="w-full max-w-lg rounded-3xl border border-[#E9DDCA] bg-white p-8 text-center shadow-[0_24px_60px_rgba(36,36,36,0.10)]">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FCE8E5] text-[#B92D24]">
        <XCircle className="h-7 w-7" />
      </span>

      <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
        Checkout cancelled
      </p>

      <h1 className="mt-3 font-serif text-3xl font-bold text-[#242424]">
        Payment canceled
      </h1>

      <p className="mt-3 text-sm leading-6 text-[#77716C]">
        You left the Stripe checkout page before paying, so{" "}
        <strong className="text-[#242424]">no money was taken</strong> and your
        plan has not changed. You can restart the upgrade whenever you&apos;re
        ready.
      </p>

      <div className="mt-6 rounded-xl border border-[#E9DDCA] bg-[#FAF6EE] px-4 py-3 text-left text-sm leading-6 text-[#77716C]">
        <span className="font-bold text-[#242424]">Tip:</span> Premium is only
        activated after our server confirms the payment with Stripe — a
        cancelled checkout never activates it.
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard/vendor/subscription"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#B92D24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#98231D]"
        >
          Back to plans
          <ArrowRight className="h-4 w-4" />
        </Link>

        <Link
          href="/menu"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#DCCDB8] px-5 py-3 text-sm font-bold text-[#242424] transition hover:border-[#B92D24] hover:text-[#B92D24]"
        >
          <ShoppingCart className="h-4 w-4" />
          Browse menu
        </Link>
      </div>
    </div>
  </main>
);

export default CancelPage;
