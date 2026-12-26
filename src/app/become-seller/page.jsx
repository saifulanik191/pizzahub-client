"use client";

// ============================================================
// BECOME A SELLER - BechaKena.com
// Existing buyers can apply to become sellers with their business name,
// business description and an NID/document upload. The application sets
// role=seller + sellerStatus=pending server-side (POST /seller/apply).
// Only an admin can approve the application. Pending/rejected sellers
// keep full access to the buyer dashboard while they wait.
// ============================================================

import SellerApplicationPanel from "@/app/components/buyer/SellerApplicationPanel";

const BecomeSellerPage = () => {
  return (
    <main className="relative isolate min-h-[80vh] overflow-hidden bg-paper px-4 py-12 pb-20 text-ink sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(21,73,58,0.14) 1px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <div className="mb-6 text-center">
          <p className="eyebrow">BechaKena.com Seller Program</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            Become a Seller
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
            Sell your new or used items to buyers across the BechaKena.com
            community. Every seller application is reviewed by an admin before
            listings go live.
          </p>
        </div>

        <SellerApplicationPanel />
      </div>
    </main>
  );
};

export default BecomeSellerPage;
