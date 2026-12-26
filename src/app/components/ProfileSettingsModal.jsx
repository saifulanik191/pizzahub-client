"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

import ProfileForm from "./buyer/ProfileForm";

// ============ PROFILE SETTINGS MODAL ============
// Navbar account modal. The shared ProfileForm handles name, profile image,
// phone and address; saving closes the modal shortly after success.
const ProfileSettingsModal = ({ user, onClose }) => {
  const closeTimerRef = useRef(null);

  // ============ ESCAPE KEY TO CLOSE ============
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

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

  const handleSaved = () => {
    closeTimerRef.current = setTimeout(() => onClose(), 900);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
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
              Update your name, profile picture, phone number and address.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile settings"
            className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ============ FORM ============ */}
        <div className="px-6 py-5">
          <ProfileForm
            user={user}
            onSaved={handleSaved}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsModal;
