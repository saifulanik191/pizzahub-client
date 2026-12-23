"use client";

// ============================================================
// BECOME A SELLER - BechaKena.com
// Existing buyers can apply to become sellers. The application sets
// role=seller + sellerStatus=pending server-side (POST /seller/apply).
// Only an admin can approve the application. Pending/rejected sellers
// can log in but cannot list items or use seller-only APIs.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "@/app/lib/roles";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const BecomeSellerPage = () => {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userRole = normalizeRole(user?.role);
  const sellerStatus = normalizeSellerStatus(user);
  const approved = isApprovedSeller(user);
  const isPendingSeller = userRole === "seller" && sellerStatus === "pending";
  const isRejectedSeller = userRole === "seller" && sellerStatus === "rejected";
  const isAdmin = userRole === "admin";
  const canApply =
    user &&
    !isAdmin &&
    (userRole === "user" || isRejectedSeller) &&
    !isPendingSeller &&
    !approved;

  // Proxy already redirects logged-out visitors; this is a client fallback.
  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/login");
  }, [isPending, user, router]);

  const handleApply = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please sign in again.");
      }

      const res = await fetch(`${SERVER_URL}/seller/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({ note: note.trim() }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        // Already pending inline (e.g. application submitted in another tab).
        if (data.code === "SELLER_APPLICATION_PENDING") {
          await refetch?.();
        }
        throw new Error(data.message || "Could not submit your application.");
      }

      setSuccess(
        data.message ||
          "Seller application submitted. An admin will review it shortly.",
      );
      setNote("");
      await refetch?.();
      router.refresh();
    } catch (err) {
      console.error("Seller Apply Error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !user) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4">
        <div className="text-center">
          <Loader2
            aria-hidden="true"
            className="mx-auto h-8 w-8 animate-spin text-brand-700"
          />
          <p className="mt-4 text-sm font-medium text-muted">
            Loading your account...
          </p>
        </div>
      </main>
    );
  }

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

        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
          <div className="h-1.5 w-full bg-brand-700" />

          <div className="space-y-6 p-6 sm:p-8">
            {/* ACCOUNT SUMMARY */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-line-soft bg-paper/70 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-subtle">
                  Signed in as
                </p>
                <p className="truncate text-sm font-extrabold text-ink">
                  {user.name || user.email}
                </p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-800 ring-1 ring-line">
                {isAdmin
                  ? "Admin"
                  : approved
                    ? "Seller"
                    : isPendingSeller
                      ? "Seller (Pending)"
                      : isRejectedSeller
                        ? "Seller (Rejected)"
                        : "Buyer"}
              </span>
            </div>

            {/* SUCCESS MESSAGE */}
            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium leading-6 text-emerald-800"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                {success}
              </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-red-200 bg-danger-soft px-4 py-3 text-sm font-medium leading-6 text-danger"
              >
                <XCircle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                {error}
              </div>
            )}

            {/* PENDING SELLER */}
            {isPendingSeller && (
              <div className="rounded-2xl border border-accent-200 bg-accent-50 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-400 text-ink">
                    <Clock aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">
                      Application pending admin approval
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-ink/75">
                      Your seller application has been received. You can log in
                      and browse BechaKena.com, but you cannot create listings or
                      use seller-only tools until an admin approves your
                      account.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/dashboard/vendor"
                    className="btn btn-primary h-11 px-5 text-sm"
                  >
                    Go to dashboard
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/menu"
                    className="btn btn-secondary h-11 px-5 text-sm"
                  >
                    Browse listings
                  </Link>
                </div>
              </div>
            )}

            {/* REJECTED SELLER */}
            {isRejectedSeller && !success && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-red-600 ring-1 ring-red-200">
                    <XCircle aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">
                      Your previous application was not approved
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-ink/75">
                      You can update your details below and re-apply. Seller
                      tools stay locked until an admin approves your new
                      application.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* APPROVED SELLER */}
            {approved && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">
                      Your seller account is approved
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-ink/75">
                      Seller tools are unlocked. Create listings, manage
                      availability and handle incoming buyer orders from your
                      seller dashboard.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/dashboard/vendor"
                    className="btn btn-primary h-11 px-5 text-sm"
                  >
                    Open seller dashboard
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/dashboard/vendor/add-menu-item"
                    className="btn btn-secondary h-11 px-5 text-sm"
                  >
                    Add a listing
                  </Link>
                </div>
              </div>
            )}

            {/* ADMIN */}
            {isAdmin && (
              <div className="rounded-2xl border border-line bg-paper/70 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-brand-700 ring-1 ring-line">
                    <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">
                      Admin accounts cannot apply as sellers
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-muted">
                      Admin access is separate from buying and selling. Review
                      seller applications from the Manage Users page in your
                      admin dashboard.
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard/admin/users"
                  className="btn btn-primary mt-5 h-11 px-5 text-sm"
                >
                  Manage seller applications
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            )}

            {/* APPLICATION FORM (buyer or rejected seller) */}
            {canApply && (
              <form onSubmit={handleApply} className="space-y-5">
                <div className="rounded-2xl border border-line-soft bg-paper/60 p-4 text-sm leading-6 text-muted">
                  <p className="flex items-start gap-2">
                    <Store
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-700"
                    />
                    When you submit, your account role changes to{" "}
                    <strong className="text-ink">seller</strong> and your status
                    becomes{" "}
                    <strong className="text-ink">pending</strong>. An admin
                    reviews it before you can create listings.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="sellerNote"
                    className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/70"
                  >
                    Tell us what you plan to sell{" "}
                    <span className="font-semibold normal-case tracking-normal text-subtle">
                      (optional)
                    </span>
                  </label>

                  <textarea
                    id="sellerNote"
                    name="note"
                    rows={4}
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Example: Electronics, furniture, books and fashion accessories."
                    className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-6 text-ink outline-none transition placeholder:text-subtle focus:border-brand-600"
                  />
                  <p className="mt-1.5 text-right text-[11px] text-subtle">
                    {note.length}/500
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary h-12 w-full text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                      Submitting application...
                    </>
                  ) : (
                    <>
                      {isRejectedSeller
                        ? "Re-submit seller application"
                        : "Submit seller application"}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* FOOTER LINKS */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5 text-xs font-semibold text-muted">
              <Link
                href="/dashboard"
                className="transition hover:text-brand-700"
              >
                Back to dashboard
              </Link>
              <Link href="/menu" className="transition hover:text-brand-700">
                Browse marketplace
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default BecomeSellerPage;
