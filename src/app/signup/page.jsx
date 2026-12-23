"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  ImagePlus,
  LoaderCircle,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { authClient } from "../lib/auth-client";
import Logo from "../components/brand/Logo";

const SignUpPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // ============ PROFILE IMAGE STATES ============
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // ============ IMAGE SELECTION ============
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setErrorMessage("");

    // Allowed image types
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    // Maximum image size: 5MB
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ============ SIGNUP FUNCTION ============
  const handleSignUp = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");

    const form = e.currentTarget;

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    // Buy => role "user"; Sell => role "seller" (+ sellerStatus pending
    // enforced server-side). Never send an admin/arbitrary role.
    const selectedRole = form.role.value === "seller" ? "seller" : "user";

    // Password validation (mirrors server policy)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,128}$/;

    if (!passwordRegex.test(password)) {
      setErrorMessage(
        "Password must contain at least 6 characters, one uppercase and one lowercase letter.",
      );
      setLoading(false);
      return;
    }

    try {
      // ============ UPLOAD IMAGE TO IMGBB ============
      let uploadedImageUrl = "";

      if (imageFile) {
        const uploadFormData = new FormData();

        uploadFormData.append("image", imageFile);

        const uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: uploadFormData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          setErrorMessage(
            uploadResult.message || "Profile image upload failed.",
          );
          return;
        }

        uploadedImageUrl = uploadResult.imageUrl;
      }

      // ============ BETTER AUTH SIGNUP ============
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        role: selectedRole,
        image: uploadedImageUrl || undefined,
      });

      if (error) {
        const errorCode = error.code || "";
        if (
          errorCode === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
          errorCode === "USER_ALREADY_EXISTS"
        ) {
          setErrorMessage(
            "An account with this email already exists. Please sign in instead.",
          );
        } else {
          setErrorMessage(error.message || "Could not create your account.");
        }
        return;
      }

      console.log("BechaKena.com Signup Successful:", data);

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Signup Error:", error);

      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ============ GOOGLE SIGN UP / SIGN IN ============
  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setErrorMessage("");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrorMessage(
          error.message || "Google sign-up failed. Please try again.",
        );
      }
    } catch (error) {
      console.error("Google Signup Error:", error);
      setErrorMessage("Google sign-up failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-paper px-4 py-10 text-ink">
      {/* Subtle dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(21,73,58,0.14) 1px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Flat geometric accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-brand-200/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent-100/60"
      />

      {/* ============ SIGNUP CARD ============ */}
      <div className="relative z-10 w-full max-w-[500px] overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
        {/* Brand accent strip */}
        <div className="h-1.5 w-full bg-brand-700" />

        <div className="px-6 py-7 sm:px-8 sm:py-8">
          {/* ============ TOP BAR ============ */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              aria-label="BechaKena.com — home"
              className="rounded-xl"
            >
              <Logo size="sm" />
            </Link>

            <Link
              href="/"
              aria-label="Close signup"
              className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>

          {/* ============ HEADING ============ */}
          <div className="mb-6">
            <p className="eyebrow">Join the community</p>

            <h1 className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[34px]">
              Create your account
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Buy smart, sell easy, love it twice — join BechaKena.com in under a
              minute.
            </p>
          </div>

          {/* ============ SIGNUP FORM ============ */}
          <form onSubmit={handleSignUp} className="space-y-4">
            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
              >
                Full name
              </label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="Your name"
                required
                autoComplete="name"
                className="field"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="field"
              />
            </div>

            {/* ============ PROFILE IMAGE UPLOAD ============ */}
            <div>
              <label
                htmlFor="profileImage"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
              >
                Profile picture
                <span className="ml-1 font-semibold normal-case tracking-normal text-subtle">
                  (Optional)
                </span>
              </label>

              <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line bg-paper/60 p-3">
                {/* IMAGE PREVIEW */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-white">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Profile Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus aria-hidden="true" className="h-6 w-6 text-subtle" />
                  )}
                </div>

                {/* UPLOAD INPUT */}
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="profileImage"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 ring-1 ring-brand-100 transition hover:bg-brand-100"
                  >
                    <Upload aria-hidden="true" className="h-4 w-4" />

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
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="6+ characters, uppercase & lowercase"
                  minLength={6}
                  maxLength={128}
                  required
                  autoComplete="new-password"
                  className="field pr-11"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted transition hover:text-brand-700"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* ROLE SELECTION */}
            <div>
              <label
                htmlFor="role"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/70"
              >
                I want to
              </label>

              <select
                id="role"
                name="role"
                defaultValue="user"
                required
                className="field cursor-pointer font-semibold"
              >
                <option value="user">Buy — looking for good finds</option>

                <option value="seller">Sell — listing items to sell</option>
              </select>

              <p className="mt-1.5 text-[11px] leading-5 text-subtle">
                Seller accounts are reviewed before listings go live.
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-danger-soft px-4 py-2.5 text-xs font-medium leading-5 text-danger"
              >
                {errorMessage}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary h-12 w-full text-sm"
            >
              {loading ? (
                <>
                  <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                  {imageFile
                    ? "Uploading image & creating account..."
                    : "Creating your account..."}
                </>
              ) : (
                <>
                  Create my account
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* ============ GOOGLE SIGN UP ============ */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-bold uppercase tracking-wide text-subtle">
              or
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || loading}
            className="btn btn-secondary h-12 w-full text-sm"
          >
            <FcGoogle aria-hidden="true" className="h-5 w-5" />
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {/* ============ LOGIN LINK ============ */}
          <p className="mt-5 text-center text-[13px] text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-brand-700 transition hover:text-brand-900"
            >
              Sign in
            </Link>
          </p>

          {/* ============ ADMIN NOTICE ============ */}
          <p className="mt-4 flex items-start justify-center gap-1.5 border-t border-line-soft pt-4 text-center text-[11px] leading-5 text-subtle">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
            />
            Admin access is reserved and can&apos;t be created through public
            registration.
          </p>
        </div>
      </div>
    </main>
  );
};

export default SignUpPage;
