"use client";

// ============================================================
// BECOME A SELLER — shared application panel
// Used by /become-seller and /dashboard/user/become-seller.
// GET  /seller/application   (current user's latest application)
// POST /seller/apply         (business name, description, NID/document)
// The server sets role=seller + sellerStatus=pending on submit; only an
// admin can approve. Shows pending / approved / rejected status with the
// submitted business details.
// ============================================================

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Store,
  Upload,
  XCircle,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { buyerFetch, formatDateTime, useBuyerData } from "@/app/lib/buyer";
import {
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "@/app/lib/roles";
import { StatusBadge } from "@/app/components/buyer/BuyerUI";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

const inputClass =
  "h-12 w-full rounded-xl border border-[#E3DCD0] bg-white px-4 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]";

const SellerApplicationPanel = () => {
  const { data: session, isPending, refetch } = authClient.useSession();
  const sessionUser = session?.user;

  const {
    data,
    loading,
    error,
    reload,
  } = useBuyerData("/seller/application", {
    enabled: Boolean(sessionUser) && !isPending,
  });

  // ============ FORM STATE ============
  // `draft` stays null until the applicant edits a field; while null the
  // inputs show the rejected application's previous details (or blanks).
  const [draft, setDraft] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [documentPreview, setDocumentPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState("");

  const fileInputRef = useRef(null);

  // Revoke preview object URL on change/unmount.
  useEffect(() => {
    return () => {
      if (documentPreview) URL.revokeObjectURL(documentPreview);
    };
  }, [documentPreview]);

  const application = data?.application || null;
  const prefill = application?.status === "rejected" ? application : null;

  const businessName = draft ? draft.businessName : prefill?.businessName || "";
  const businessDescription = draft
    ? draft.businessDescription
    : prefill?.businessDescription || "";
  const note = draft ? draft.note : prefill?.note || "";

  const updateDraft = (patch) => {
    setDraft((previous) => ({
      businessName: previous
        ? previous.businessName
        : prefill?.businessName || "",
      businessDescription: previous
        ? previous.businessDescription
        : prefill?.businessDescription || "",
      note: previous ? previous.note : prefill?.note || "",
      ...patch,
    }));
  };

  // ============ DERIVED ROLE / STATUS ============
  // Prefer the server answer from /seller/application (fresh), fall back to
  // the session user so the panel still renders if the API is slow.
  const role = normalizeRole(data?.role ?? sessionUser?.role);
  const statusSource = {
    role: data?.role ?? sessionUser?.role,
    sellerStatus: data?.sellerStatus ?? sessionUser?.sellerStatus,
  };
  const sellerStatus =
    typeof data?.sellerStatus === "string"
      ? data.sellerStatus
      : normalizeSellerStatus(statusSource);

  const approved =
    role === "seller" && sellerStatus === "approved" && isApprovedSeller(statusSource);
  const isPendingSeller = role === "seller" && sellerStatus === "pending";
  const isRejectedSeller = role === "seller" && sellerStatus === "rejected";
  const isAdmin = role === "admin";
  const canApply =
    Boolean(sessionUser) &&
    !isAdmin &&
    (role === "user" || isRejectedSeller) &&
    !isPendingSeller &&
    !approved;

  const displayStatus = approved
    ? "approved"
    : isPendingSeller
      ? "pending"
      : isRejectedSeller
        ? "rejected"
        : role === "user"
          ? "not_applied"
          : "";

  // ============ DOCUMENT PICKER ============
  const handleDocumentChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError("Only JPG, PNG and WEBP documents are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      setFormError("Document size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setFormError("");
    setDocumentFile(file);
    setDocumentPreview(URL.createObjectURL(file));
  };

  const clearDocument = () => {
    setDocumentFile(null);
    if (documentPreview) URL.revokeObjectURL(documentPreview);
    setDocumentPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ============ SUBMIT APPLICATION ============
  const handleApply = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = businessName.trim();
    const trimmedDescription = businessDescription.trim();

    if (!trimmedName) {
      setFormError("Please enter your business name.");
      return;
    }
    if (trimmedName.length > 120) {
      setFormError("Business name must be 120 characters or fewer.");
      return;
    }
    if (!trimmedDescription) {
      setFormError("Please describe your business.");
      return;
    }
    if (trimmedDescription.length > 1000) {
      setFormError("Business description must be 1000 characters or fewer.");
      return;
    }
    if (!documentFile) {
      setFormError("Please upload a clear photo of your NID or business document.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    setJustSubmitted("");
    const toastId = toast.loading("Uploading document...");

    try {
      // 1) Upload the NID/document image to ImgBB via the Next route.
      const uploadFormData = new FormData();
      uploadFormData.append("image", documentFile);

      let uploadResponse;
      try {
        uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: uploadFormData,
        });
      } catch {
        throw new Error("Could not upload the document. Check your connection and try again.");
      }

      const uploadResult = await uploadResponse.json().catch(() => ({}));
      if (!uploadResponse.ok || !uploadResult.success || !uploadResult.imageUrl) {
        throw new Error(uploadResult.message || "Document upload failed.");
      }

      // 2) Submit the application with the uploaded document URL.
      toast.loading("Submitting your application...", { id: toastId });

      const result = await buyerFetch("/seller/apply", {
        method: "POST",
        body: {
          businessName: trimmedName,
          businessDescription: trimmedDescription,
          documentUrl: uploadResult.imageUrl,
          documentType: documentFile.type,
          documentName: documentFile.name,
          note: note.trim(),
        },
      });

      toast.success(
        result.message || "Seller application submitted successfully.",
        { id: toastId },
      );

      setJustSubmitted(
        result.message ||
          "Seller application submitted. An admin will review it shortly.",
      );
      setDraft({ businessName: "", businessDescription: "", note: "" });
      clearDocument();

      // Refresh both the panel data and the session role badge.
      await Promise.allSettled([reload(), refetch?.()]);
    } catch (err) {
      if (err.code === "SELLER_APPLICATION_PENDING") {
        await Promise.allSettled([reload(), refetch?.()]);
      }
      toast.error(err.message || "Could not submit your application.", {
        id: toastId,
      });
      setFormError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // ============ LOADING / ERROR ============
  if (isPending || !sessionUser || (loading && !data)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E3DCD0] bg-white py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#15493A]" />
        <p className="mt-3 text-sm text-[#5C6B65]">
          Loading your seller application...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-white p-8 text-center"
      >
        <XCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 font-bold text-[#14201C]">
          We couldn&apos;t load your application status
        </h2>
        <p className="mt-2 text-sm text-[#5C6B65]">{error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster position="top-center" />

      {/* ============ ACCOUNT SUMMARY ============ */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3DCD0] bg-white px-5 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
            Signed in as
          </p>
          <p className="truncate text-sm font-extrabold text-[#14201C]">
            {sessionUser.name || sessionUser.email}
          </p>
          <p className="truncate text-xs text-[#5C6B65]">
            {sessionUser.email}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#F7F4EE] px-3 py-1 text-xs font-bold text-[#15493A] ring-1 ring-[#E3DCD0]">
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

      {/* ============ SUCCESS BANNER ============ */}
      {justSubmitted && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium leading-6 text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {justSubmitted}
        </div>
      )}

      {/* ============ ADMIN ============ */}
      {isAdmin && (
        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EEF5F2] text-[#15493A]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#14201C]">
                Admin accounts cannot apply as sellers
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-[#5C6B65]">
                Admin access is separate from buying and selling. Review seller
                applications from the Manage Sellers page in your admin
                dashboard.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/sellers"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            Manage seller applications
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* ============ APPROVED ============ */}
      {approved && (
        <>
          <ApplicationStatusCard
            status="approved"
            application={application}
            title="Your seller account is approved"
            description="Seller tools are unlocked. Create listings, manage availability and handle incoming buyer orders from your seller dashboard."
          >
            <Link
              href="/dashboard/vendor"
              className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
            >
              Open seller dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/vendor/add-menu-item"
              className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-5 py-2.5 text-sm font-bold text-[#15493A] transition hover:border-[#15493A]"
            >
              Add a listing
            </Link>
          </ApplicationStatusCard>
        </>
      )}

      {/* ============ PENDING ============ */}
      {isPendingSeller && (
        <ApplicationStatusCard
          status="pending"
          application={application}
          title="Application pending admin approval"
          description="Your seller application has been received and is waiting for an admin review. You can keep using the buyer dashboard — buying, tracking orders and leaving reviews stay available while you wait. Seller tools unlock once approved."
        />
      )}

      {/* ============ REJECTED ============ */}
      {isRejectedSeller && (
        <ApplicationStatusCard
          status="rejected"
          application={application}
          title="Your previous application was not approved"
          description="You can review the details below, update them and submit a new application. Seller tools stay locked until an admin approves your new application."
        />
      )}

      {/* ============ APPLICATION FORM (buyer or rejected seller) ============ */}
      {canApply && (
        <form
          onSubmit={handleApply}
          className="overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white"
          noValidate
        >
          <div className="h-1.5 w-full bg-[#15493A]" />

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold text-[#14201C]">
                {isRejectedSeller
                  ? "Update and re-submit your application"
                  : "Seller application"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[#5C6B65]">
                Tell us about your business and upload a clear photo of your
                National ID (NID) or a supporting business document. An admin
                reviews every application before listings go live.
              </p>
            </div>

            {/* BUSINESS NAME */}
            <div>
              <label
                htmlFor="businessName"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                Business name <span className="text-rose-500">*</span>
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                value={businessName}
                onChange={(event) => {
                  updateDraft({ businessName: event.target.value });
                  setFormError("");
                }}
                maxLength={120}
                required
                autoComplete="organization"
                placeholder="Example: Anik Electronics & Gadgets"
                className={inputClass}
              />
              <p className="mt-1 text-right text-[11px] text-[#8A9691]">
                {businessName.length}/120
              </p>
            </div>

            {/* BUSINESS DESCRIPTION */}
            <div>
              <label
                htmlFor="businessDescription"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                Business description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="businessDescription"
                name="businessDescription"
                rows={4}
                value={businessDescription}
                onChange={(event) => {
                  updateDraft({ businessDescription: event.target.value });
                  setFormError("");
                }}
                maxLength={1000}
                required
                placeholder="What do you sell, where are you located, and what makes your shop trustworthy?"
                className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm leading-6 text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
              />
              <p className="mt-1 text-right text-[11px] text-[#8A9691]">
                {businessDescription.length}/1000
              </p>
            </div>

            {/* NID / DOCUMENT UPLOAD */}
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                NID or business document <span className="text-rose-500">*</span>
              </p>

              <div className="rounded-xl border border-dashed border-[#D9D2C4] bg-[#FBFAF8] p-4">
                {documentPreview ? (
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E3DCD0] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={documentPreview}
                        alt="Document preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[#14201C]">
                        <FileText className="h-4 w-4 shrink-0 text-[#15493A]" />
                        {documentFile?.name || "Document"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#8A9691]">
                        {documentFile
                          ? `${Math.max(1, Math.round(documentFile.size / 1024))} KB · ready to upload`
                          : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <label
                          htmlFor="sellerDocumentReplace"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#15493A] transition hover:border-[#15493A]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Replace
                        </label>
                        <button
                          type="button"
                          onClick={clearDocument}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[#EEF5F2] text-[#15493A]">
                      <Upload className="h-5 w-5" />
                    </span>
                    <label
                      htmlFor="sellerDocument"
                      className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Upload NID / document
                    </label>
                    <p className="mt-2 text-[11px] text-[#8A9691]">
                      JPG, PNG or WEBP · Max 5MB
                    </p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  id="sellerDocument"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleDocumentChange}
                  className="hidden"
                />
                <input
                  id="sellerDocumentReplace"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleDocumentChange}
                  className="hidden"
                />
              </div>
              <p className="mt-1.5 text-[11px] leading-5 text-[#8A9691]">
                Your document is only used by admins to verify your identity and
                is never shown publicly.
              </p>
            </div>

            {/* OPTIONAL NOTE */}
            <div>
              <label
                htmlFor="sellerNote"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                Additional note{" "}
                <span className="font-semibold normal-case tracking-normal text-[#8A9691]">
                  (optional)
                </span>
              </label>
              <textarea
                id="sellerNote"
                name="note"
                rows={3}
                maxLength={500}
                value={note}
                onChange={(event) => updateDraft({ note: event.target.value })}
                placeholder="Example: I mainly sell used laptops, phones and accessories in Dhaka."
                className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm leading-6 text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
              />
              <p className="mt-1 text-right text-[11px] text-[#8A9691]">
                {note.length}/500
              </p>
            </div>

            {/* INFO */}
            <div className="rounded-xl border border-[#E3DCD0] bg-[#FBFAF8] p-4 text-xs leading-5 text-[#5C6B65]">
              <p className="flex items-start gap-2">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#15493A]" />
                When you submit, your account role changes to{" "}
                <strong className="text-[#14201C]">seller</strong> with status{" "}
                <strong className="text-[#14201C]">pending</strong>. You keep
                full access to your buyer dashboard while the application is
                reviewed.
              </p>
            </div>

            {/* FORM ERROR */}
            {formError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium leading-6 text-rose-700"
              >
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#15493A] px-5 text-sm font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting application...
                </>
              ) : (
                <>
                  {isRejectedSeller
                    ? "Re-submit seller application"
                    : "Submit seller application"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// Status card shown for pending / approved / rejected applications, with the
// submitted business details and document preview.
function ApplicationStatusCard({
  status,
  application,
  title,
  description,
  children,
}) {
  const tone =
    status === "approved"
      ? {
          wrap: "border-emerald-200 bg-emerald-50",
          icon: "bg-white text-emerald-700 ring-1 ring-emerald-200",
          Icon: CheckCircle2,
        }
      : status === "rejected"
        ? {
            wrap: "border-rose-200 bg-rose-50",
            icon: "bg-white text-rose-600 ring-1 ring-rose-200",
            Icon: XCircle,
          }
        : {
            wrap: "border-amber-200 bg-amber-50",
            icon: "bg-white text-amber-600 ring-1 ring-amber-200",
            Icon: Clock,
          };

  const { wrap, icon, Icon } = tone;

  return (
    <section className={`rounded-2xl border p-5 sm:p-6 ${wrap}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${icon}`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[#14201C]">{title}</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#14201C]/75">
              {description}
            </p>
          </div>
        </div>
        <StatusBadge status={status} kind="application" />
      </div>

      {application && (
        <div className="mt-5 rounded-xl border border-black/5 bg-white/80 p-4">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                Business name
              </dt>
              <dd className="mt-1 break-words text-sm font-bold text-[#14201C]">
                {application.businessName || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                Submitted
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#14201C]">
                {formatDateTime(application.createdAt)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                Business description
              </dt>
              <dd className="mt-1 whitespace-pre-line text-sm leading-6 text-[#14201C]">
                {application.businessDescription || "—"}
              </dd>
            </div>

            {application.documentUrl && (
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                  NID / business document
                </dt>
                <dd className="mt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={application.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-16 w-24 overflow-hidden rounded-lg border border-[#E3DCD0] bg-[#F7F4EE]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={application.documentUrl}
                      alt="Submitted NID or business document"
                      className="h-full w-full object-cover"
                    />
                  </a>
                  <a
                    href={application.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15493A] transition hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {application.documentName || "View uploaded document"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
            )}

            {application.reviewedAt && (
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                  Reviewed
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#14201C]">
                  {formatDateTime(application.reviewedAt)}
                </dd>
              </div>
            )}

            {application.note && (
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                  Additional note
                </dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-6 text-[#14201C]">
                  {application.note}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {children && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {children}
        </div>
      )}

      {status === "pending" && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#14201C]/70">
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Applications are usually reviewed within 1–2 business days. This page
          updates automatically when an admin approves or rejects your
          application.
        </p>
      )}
    </section>
  );
}

export default SellerApplicationPanel;
