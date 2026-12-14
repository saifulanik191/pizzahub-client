"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";

import { authClient } from "../lib/auth-client";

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
  const userRole = user?.role || "customer";
  const formattedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  const roleBadgeStyle =
    userRole === "vendor"
      ? "bg-orange-100 text-orange-700"
      : userRole === "admin"
        ? "bg-red-100 text-red-700"
        : "bg-green-100 text-green-700";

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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={() => !saving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profile settings"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E9DDCA] bg-white shadow-2xl"
      >
        {/* ============ HEADER ============ */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EDE3D9] px-6 py-5">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#242424]">
              Profile Settings
            </h3>

            <p className="mt-1 text-sm text-[#77716C]">
              Update your name and profile picture.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close profile settings"
            className="rounded-full p-2 text-[#77716C] transition hover:bg-[#FCE8E5] hover:text-[#B92D24] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ============ FORM ============ */}
        <form onSubmit={handleSubmit} className="px-6 py-5">
          {/* PROFILE IMAGE */}
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E9DDCA] bg-[#F5EDDF] text-2xl font-bold text-[#B92D24]">
              {imagePreview ? (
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
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#FFF0E7] px-3 py-2 text-xs font-bold text-[#B92D24] transition hover:bg-[#FCE2D5]"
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

              <p className="mt-2 truncate text-[11px] text-[#96877B]">
                {imageFile
                  ? imageFile.name
                  : "JPG, PNG or WEBP (Max 5MB)"}
              </p>
            </div>
          </div>

          {/* FULL NAME */}
          <div className="mt-5">
            <label
              htmlFor="profileName"
              className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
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
              className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm text-[#242424] outline-none transition placeholder:text-[#A99D94] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
            />
          </div>

          {/* EMAIL (READ ONLY) */}
          <div className="mt-4">
            <label
              htmlFor="profileEmail"
              className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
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
              className="h-12 w-full cursor-not-allowed rounded-xl border border-[#E9DDCA] bg-[#FAF6EE] px-4 text-sm text-[#77716C] outline-none"
            />

            <p className="mt-2 text-[11px] text-[#96877B]">
              Your login email can&apos;t be changed here.
            </p>
          </div>

          {/* ACCOUNT TYPE (READ ONLY) */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E9DDCA] bg-[#FAF6EE] px-4 py-3">
            <span className="text-sm text-[#77716C]">Account type</span>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${roleBadgeStyle}`}
            >
              {formattedRole}
            </span>
          </div>

          {/* STATUS MESSAGE */}
          {status && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${
                status.type === "success"
                  ? "border border-[#BFE3CD] bg-[#E9F7EF] text-[#157F3D]"
                  : "border border-[#F3C9C6] bg-[#FCE8E5] text-[#B92D24]"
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
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#B92D24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#98231D] disabled:opacity-60"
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
              className="rounded-lg border border-[#DCCDB8] px-5 py-3 text-sm font-bold text-[#242424] transition hover:bg-[#FFF1E2] disabled:opacity-60"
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
