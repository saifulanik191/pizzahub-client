"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { ArrowRight, Heart } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { buyerFetch } from "@/app/lib/buyer";
import {
  getListingId,
  getListingSellerEmail,
  getListingTitle,
} from "@/app/lib/marketplace";
import { isApprovedSeller, normalizeRole } from "@/app/lib/roles";

const WISHLIST_KEY = "bechakena_wishlist";

// ============================================================
// LISTING DETAILS — BUYER ACTIONS
// Public visitors can view every listing. Buying still requires a
// buyer account and sends the user to /checkout/[id].
// ============================================================

export default function ListingActions({ item }) {
  const router = useRouter();
  const listingId = getListingId(item);
  const listingTitle = getListingTitle(item);
  const orderable = !item?.status || item.status === "approved";

  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  // Read saved wishlist state just after mount so SSR and hydration match.
  // Signed-in users are backed by the server-side wishlist (so the buyer
  // dashboard shows an accurate Wishlist Count); guests keep using the
  // localStorage list.
  useEffect(() => {
    if (!listingId) return undefined;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      let signedIn = false;
      try {
        const { data: sessionData } = await authClient.getSession();
        signedIn = Boolean(sessionData?.user);
      } catch {
        signedIn = false;
      }

      if (signedIn) {
        try {
          const result = await buyerFetch("/wishlist");
          if (cancelled) return;
          const items = Array.isArray(result?.items) ? result.items : [];
          setWishlisted(
            items.some((entry) => String(entry.listingId) === listingId),
          );
          return;
        } catch {
          // Fall through to the localStorage fallback below.
        }
      }

      if (cancelled) return;
      try {
        const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
        setWishlisted(
          Array.isArray(saved) && saved.map(String).includes(listingId),
        );
      } catch {
        setWishlisted(false);
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [listingId]);

  const toggleWishlist = async () => {
    if (!listingId || wishlistBusy) return;

    setWishlistBusy(true);

    try {
      const { data: sessionData } = await authClient.getSession();
      const currentUser = sessionData?.user;

      if (currentUser) {
        const result = wishlisted
          ? await buyerFetch(`/wishlist/${listingId}`, { method: "DELETE" })
          : await buyerFetch("/wishlist", {
              method: "POST",
              body: { listingId },
            });
        const next = Boolean(result?.wishlisted ?? !wishlisted);
        setWishlisted(next);
        toast.success(
          next ? "Saved to your wishlist." : "Removed from your wishlist.",
        );
        return;
      }

      // Guest fallback: localStorage-only wishlist.
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      const list = Array.isArray(saved) ? saved.map(String) : [];
      const next = wishlisted
        ? list.filter((entry) => entry !== listingId)
        : [...new Set([...list, listingId])];

      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setWishlisted(!wishlisted);
      toast.success(
        wishlisted ? "Removed from your wishlist." : "Saved to your wishlist.",
      );
    } catch (err) {
      toast.error(err?.message || "Couldn't update your wishlist.");
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleBuyNow = async () => {
    if (!item) return;

    const { data: sessionData } = await authClient.getSession();
    const currentUser = sessionData?.user;

    if (!currentUser) {
      toast.error("Please sign in before buying.");
      router.push("/login");
      return;
    }

    const role = normalizeRole(currentUser.role);

    if (role === "admin") {
      toast.error("Admin accounts can't place orders.");
      return;
    }

    // Pending/rejected seller applicants are still buyers until approved.
    if (role === "seller" && isApprovedSeller(currentUser)) {
      toast.error("Seller accounts can't place buyer orders.");
      return;
    }

    const sellerEmail = getListingSellerEmail(item).toLowerCase();
    if (
      sellerEmail &&
      currentUser.email &&
      sellerEmail === currentUser.email.toLowerCase()
    ) {
      toast.error("You can't order your own listing.");
      return;
    }

    router.push(`/checkout/${listingId}`);
  };

  const reportHref = `mailto:hello@bechakena.com?subject=${encodeURIComponent(
    `Report listing: ${listingTitle}`,
  )}&body=${encodeURIComponent(
    `Hi BechaKena team,\n\nI'd like to report this listing:\n${listingTitle}\nListing ID: ${listingId}\n\nReason: `,
  )}`;

  return (
    <>
      <Toaster position="top-center" />

      {orderable ? (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-extrabold text-white shadow-[0_12px_24px_-16px_rgba(21,73,58,0.9)] transition hover:bg-brand-800"
          >
            Buy now
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleWishlist}
            disabled={wishlistBusy}
            aria-pressed={wishlisted}
            aria-busy={wishlistBusy}
            className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl border bg-white px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
              wishlisted
                ? "border-brand-700 text-brand-700 ring-1 ring-brand-700/10"
                : "border-line text-ink hover:border-brand-300 hover:text-brand-700"
            }`}
          >
            <Heart
              aria-hidden="true"
              className={`h-4 w-4 ${wishlisted ? "fill-brand-700" : ""}`}
            />
            {wishlisted ? "Wishlisted" : "Wishlist"}
          </button>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-line bg-white px-4 py-4 text-sm font-medium text-muted">
          This listing isn&apos;t available for ordering right now.
        </div>
      )}

      <div className="mt-4">
        <a
          href={reportHref}
          className="text-xs font-semibold text-muted underline underline-offset-4 transition hover:text-brand-700"
        >
          Report this listing
        </a>
      </div>
    </>
  );
}
