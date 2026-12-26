"use client";

// ============================================================
// SHARED PROFILE FORM (Phase 07)
// Name, profile image, phone and address. Persists through Better Auth's
// authClient.updateUser (phone/address are declared as additionalFields in
// src/app/lib/auth.js). Profile images upload to ImgBB via /api/upload-image.
// Used by ProfileSettingsModal (navbar) and /dashboard/user/profile.
// ============================================================

import { useEffect, useState } from "react";
import { Loader2, Upload } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  ROLE_BADGE_STYLES,
  ROLE_LABELS,
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "@/app/lib/roles";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const PHONE_PATTERN = /^[+]?[\d\s-]{6,20}$/;

const labelClass =
  "mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70";
const fieldClass =
  "h-12 w-full rounded-xl border border-line bg-white px-4 text-sm text-ink outline-none transition placeholder:text-subtle focus:border-brand-600";

const ProfileForm = ({ user, onSaved, onCancel, cancelLabel = "Cancel" }) => {
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type, message }

  const userRole = normalizeRole(user?.role);
  const formattedRole =
    userRole === "seller" && !isApprovedSeller(user)
      ? normalizeSellerStatus(user) === "rejected"
        ? "Seller (Rejected)"
        : "Seller (Pending)"
      : ROLE_LABELS[userRole] || "Buyer";
  const roleBadgeStyle = ROLE_BADGE_STYLES[userRole] || ROLE_BADGE_STYLES.user;

  const userInitial =
    user?.name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setStatus({
        type: "error",
        message: "Only JPG, PNG and WEBP images are allowed.",
      });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatus({ type: "error", message: "Image size must be less than 5MB." });
      event.target.value = "";
      return;
    }

    setStatus(null);
    setImageFile(file);
    setImagePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setStatus({ type: "error", message: "Please enter your name." });
      return;
    }
    if (trimmedName.length > 80) {
      setStatus({
        type: "error",
        message: "Name must be 80 characters or fewer.",
      });
      return;
    }
    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      setStatus({
        type: "error",
        message: "Please enter a valid phone number (6–20 digits).",
      });
      return;
    }
    if (trimmedAddress.length > 300) {
      setStatus({
        type: "error",
        message: "Address must be 300 characters or fewer.",
      });
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      let imageUrl = user?.image || "";

      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", imageFile);

        let uploadResponse;
        try {
          uploadResponse = await fetch("/api/upload-image", {
            method: "POST",
            body: uploadFormData,
          });
        } catch {
          setStatus({
            type: "error",
            message: "Could not upload the image. Check your connection and try again.",
          });
          return;
        }

        const uploadResult = await uploadResponse.json().catch(() => ({}));
        if (!uploadResponse.ok || !uploadResult.success) {
          setStatus({
            type: "error",
            message: uploadResult.message || "Profile image upload failed.",
          });
          return;
        }

        imageUrl = uploadResult.imageUrl;
      }

      const { data: updated, error } = await authClient.updateUser({
        name: trimmedName,
        image: imageUrl,
        phone: trimmedPhone,
        address: trimmedAddress,
      });

      if (error) {
        setStatus({
          type: "error",
          message: error.message || "Could not update your profile.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Profile updated successfully!",
      });
      setImageFile(null);
      onSaved?.(updated?.user || updated || null);
    } catch (error) {
      console.error("Profile update error:", error);
      setStatus({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* PROFILE IMAGE */}
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-paper text-2xl font-bold text-brand-700">
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagePreview}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          ) : user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name || "User"}
              className="h-full w-full object-cover"
            />
          ) : (
            userInitial
          )}
        </div>

        <div className="min-w-0 flex-1">
          <label
            htmlFor="profileImage"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 ring-1 ring-brand-100 transition hover:bg-brand-100"
          >
            <Upload className="h-4 w-4" />
            {imageFile ? "Change image" : "Upload image"}
          </label>

          <input
            id="profileImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="hidden"
          />

          <p className="mt-2 truncate text-[11px] text-subtle">
            {imageFile ? imageFile.name : "JPG, PNG or WEBP (Max 5MB)"}
          </p>
        </div>
      </div>

      {/* FULL NAME */}
      <div>
        <label htmlFor="profileName" className={labelClass}>
          Full name
        </label>
        <input
          id="profileName"
          type="text"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={80}
          autoComplete="name"
          placeholder="Your full name"
          className={fieldClass}
        />
      </div>

      {/* PHONE */}
      <div>
        <label htmlFor="profilePhone" className={labelClass}>
          Phone number
        </label>
        <input
          id="profilePhone"
          type="tel"
          name="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          maxLength={20}
          autoComplete="tel"
          placeholder="Example: 01712345678"
          className={fieldClass}
        />
        <p className="mt-1.5 text-[11px] text-subtle">
          Used by sellers and delivery to reach you about your orders.
        </p>
      </div>

      {/* ADDRESS */}
      <div>
        <label htmlFor="profileAddress" className={labelClass}>
          Address
        </label>
        <textarea
          id="profileAddress"
          name="address"
          rows={2}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          maxLength={300}
          autoComplete="street-address"
          placeholder="House, Road, Area, City"
          className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm leading-6 text-ink outline-none transition placeholder:text-subtle focus:border-brand-600"
        />
        <p className="mt-1 text-right text-[11px] text-subtle">
          {address.length}/300
        </p>
      </div>

      {/* EMAIL (READ ONLY) */}
      <div>
        <label htmlFor="profileEmail" className={labelClass}>
          Email address
        </label>
        <input
          id="profileEmail"
          type="email"
          name="email"
          value={user?.email || ""}
          readOnly
          disabled
          className={`${fieldClass} cursor-not-allowed bg-paper text-muted`}
        />
        <p className="mt-1.5 text-[11px] text-subtle">
          Your login email can&apos;t be changed here.
        </p>
      </div>

      {/* ACCOUNT TYPE (READ ONLY) */}
      <div className="flex items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3">
        <span className="text-sm text-muted">Account type</span>
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${roleBadgeStyle}`}
        >
          {formattedRole}
        </span>
      </div>

      {/* STATUS MESSAGE */}
      {status && (
        <p
          role={status.type === "success" ? "status" : "alert"}
          aria-live="polite"
          className={`rounded-2xl px-4 py-3 text-sm font-medium leading-6 ${
            status.type === "success"
              ? "border border-brand-200 bg-brand-50 text-brand-800"
              : "border border-red-200 bg-danger-soft text-danger"
          }`}
        >
          {status.message}
        </p>
      )}

      {/* ACTIONS */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row-reverse">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary h-12 flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save changes"
          )}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="btn btn-secondary h-12 flex-1"
          >
            {cancelLabel}
          </button>
        )}
      </div>
    </form>
  );
};

export default ProfileForm;
