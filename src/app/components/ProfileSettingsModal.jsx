"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";

import { authClient } from "../lib/auth-client";
import {
  ROLE_BADGE_STYLES,
  ROLE_LABELS,
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "../lib/roles";

// ============ IMAGE VALIDATION ============
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ProfileSettingsModal = ({ user, onClose }) => {
  // ============ FORM STATES ============
  const [name, setName] = useState(user?.name || "");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: "error" | "success", message }

  const closeTimerRef = useRef(null);

  // ============ USER DETAILS ============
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

  // ============ ESCAPE KEY TO CLOSE ============
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  // ============ LOCK BACKGROUND SCROLL ============
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // ============ CLEAN UP PENDING CLOSE TIMER ============
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // ============ CLEAN UP PREVIEW OBJECT URL ============
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // ============ IMAGE SELECTION ============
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
    setImagePreview(URL.createObjectURL(file));
  };

  // ============ SAVE PROFILE ============
  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setStatus({ type: "error", message: "Please enter your name." });
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      let imageUrl = user?.image || "";

      // ============ UPLOAD NEW IMAGE TO IMGBB ============
      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", imageFile);

        const uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: uploadFormData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          setStatus({
            type: "error",
            message: uploadResult.message || "Profile image upload failed.",
          });
          return;
        }

        imageUrl = uploadResult.imageUrl;
      }

      // ============ BETTER AUTH PROFILE UPDATE ============
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: imageUrl,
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

      closeTimerRef.current = setTimeout(() => onClose(), 900);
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
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px]"
      onClick={() => !saving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profile settings"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-white shadow-2xl"
      >
        {/* ============ HEADER ============ */}
        <div className="flex items-start justify-between gap-4 border-b border-line-soft px-6 py-5">
          <div>
            <p className="eyebrow">Your account</p>

            <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink">
              Profile Settings
            </h3>

            <p className="mt-1 text-sm text-muted">
              Update your name and profile picture.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close profile settings"
            className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ============ FORM ============ */}
        <form onSubmit={handleSubmit} className="px-6 py-5">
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
                <Image
                  width={80}
                  height={80}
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
          <div className="mt-5">
            <label
              htmlFor="profileName"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
            >
              Full name
            </label>

            <input
              id="profileName"
              type="text"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
              placeholder="Your full name"
              className="field"
            />
          </div>

          {/* EMAIL (READ ONLY) */}
          <div className="mt-4">
            <label
              htmlFor="profileEmail"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
            >
              Email address
            </label>

            <input
              id="profileEmail"
              type="email"
              name="email"
              value={user?.email || ""}
              readOnly
              disabled
              className="field cursor-not-allowed bg-paper text-muted"
            />

            <p className="mt-2 text-[11px] text-subtle">
              Your login email can&apos;t be changed here.
            </p>
          </div>

          {/* ACCOUNT TYPE (READ ONLY) */}
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3">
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
              className={`mt-5 rounded-2xl px-4 py-3 text-sm font-medium leading-6 ${
                status.type === "success"
                  ? "border border-brand-200 bg-brand-50 text-brand-800"
                  : "border border-red-200 bg-danger-soft text-danger"
              }`}
            >
              {status.message}
            </p>
          )}

          {/* ACTIONS */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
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

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn btn-secondary h-12 flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettingsModal;
