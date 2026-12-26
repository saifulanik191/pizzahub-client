"use client";

// ============================================================
// BUYER DASHBOARD — BECOME A SELLER  (/dashboard/user/become-seller)
// Business name, business description, NID/document upload and the
// current application status (pending / approved / rejected).
// Shares the application panel with /become-seller.
// ============================================================

import { BuyerPageHeader } from "@/app/components/buyer/BuyerUI";
import SellerApplicationPanel from "@/app/components/buyer/SellerApplicationPanel";

const BuyerBecomeSellerPage = () => {
  return (
    <div className="mx-auto max-w-4xl">
      <BuyerPageHeader
        title="Become a Seller"
        description="Apply to start selling on BechaKena.com. Submit your business details and an NID or business document, then track your application status right here."
      />

      <SellerApplicationPanel />
    </div>
  );
};

export default BuyerBecomeSellerPage;
