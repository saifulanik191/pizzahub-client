"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  X,
  ArrowRight,
  Eye,
  EyeOff,
  Upload,
  ImagePlus,
  LoaderCircle,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { authClient } from "../lib/auth-client";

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
    const role = form.role.value;

    // Password validation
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
        role,
        image: uploadedImageUrl || undefined,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      console.log("PizzaHub Signup Successful:", data);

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
        setErrorMessage(error.message || "Google sign-up failed. Please try again.");
      }
    } catch (error) {
      console.error("Google Signup Error:", error);
      setErrorMessage("Google sign-up failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5efe2] px-4 py-10 text-[#242424]">
      {/* ============ BACKGROUND DECORATION ============ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 12% 30%, transparent 0 34px, #9b8d78 35px 37px, transparent 38px), radial-gradient(ellipse at 88% 72%, transparent 0 42px, #9b8d78 43px 45px, transparent 46px)",
          backgroundSize: "190px 170px, 230px 210px",
        }}
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#FFC107]/25 blur-[100px]" />

        <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-[#B92D24]/15 blur-[100px]" />
      </div>

      {/* FOOD ACCENTS */}
      <span
        className="pointer-events-none absolute left-8 top-8 hidden text-5xl opacity-70 md:block"
        aria-hidden="true"
      >
        🍕
      </span>

      <span
        className="pointer-events-none absolute bottom-6 right-10 hidden -rotate-12 text-5xl opacity-70 md:block"
        aria-hidden="true"
      >
        🌶️
      </span>

      {/* ============ SIGNUP CARD ============ */}
      <div className="relative z-10 w-full max-w-[480px] overflow-hidden rounded-3xl border border-[#E9DDCA] bg-white shadow-[0_24px_60px_rgba(36,36,36,0.12)]">
        {/* ACCENT STRIP */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#B92D24] via-[#f12f2b] to-[#FFC107]" />

        <div className="px-6 py-7 sm:px-8 sm:py-8">
          {/* ============ TOP BAR ============ */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              aria-label="PizzaHub Home"
              className="flex items-center gap-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC107] text-[#B92D24] shadow-sm">
                <Pizza className="h-6 w-6" strokeWidth={2.2} />
              </span>

              <span className="text-xl font-extrabold tracking-tight text-[#242424]">
                Pizza<span className="text-[#B92D24]">Hub</span>
              </span>
            </Link>

            <Link
              href="/"
              aria-label="Close signup"
              className="rounded-full p-2 text-[#77716C] transition hover:bg-[#FCE8E5] hover:text-[#B92D24]"
            >
              <X className="h-5 w-5" />
            </Link>
          </div>

          {/* ============ HEADING ============ */}
          <div className="mb-6">
            <h1 className="text-[30px] font-black leading-tight tracking-[-0.03em] text-[#242424] sm:text-[34px]">
              Let’s make it official
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#77716C]">
              Join PizzaHub and discover your favorite pizza.
            </p>

            <span
              aria-hidden="true"
              className="mt-4 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[#B92D24] via-[#B92D24] to-[#FFC107]"
            />
          </div>

          {/* ============ SIGNUP FORM ============ */}
          <form onSubmit={handleSignUp} className="space-y-4">
            {/* FULL NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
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
                className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm text-[#242424] outline-none transition placeholder:text-[#A99D94] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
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
                className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm text-[#242424] outline-none transition placeholder:text-[#A99D94] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
              />
            </div>

            {/* ============ PROFILE IMAGE UPLOAD ============ */}
            <div>
              <label
                htmlFor="profileImage"
                className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
              >
                Profile picture
                <span className="ml-1 font-normal normal-case text-[#96877B]">
                  (Optional)
                </span>
              </label>

              <div className="flex items-center gap-4 rounded-xl border border-dashed border-[#DCCDB8] bg-[#FFFAF5] p-3">
                {/* IMAGE PREVIEW */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E9DDCA] bg-white">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-7 w-7 text-[#B9A99A]" />
                  )}
                </div>

                {/* UPLOAD INPUT */}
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
                    {imageFile ? imageFile.name : "JPG, PNG or WEBP (Max 5MB)"}
                  </p>
                </div>
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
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
                  className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white px-4 pr-11 text-sm text-[#242424] outline-none transition placeholder:text-[#A99D94] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77716C] transition hover:text-[#B92D24]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* ROLE SELECTION */}
            <div>
              <label
                htmlFor="role"
                className="mb-2 block text-[12px] font-semibold uppercase tracking-wide text-[#242424]"
              >
                I&apos;m here as
              </label>

              <select
                id="role"
                name="role"
                defaultValue="customer"
                required
                className="h-12 w-full cursor-pointer rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm font-medium text-[#242424] outline-none transition focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
              >
                <option value="customer">A pizza lover (Customer)</option>

                <option value="vendor">A restaurant owner (Vendor)</option>
              </select>
            </div>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#F3C7C3] bg-[#FCE8E5] px-3 py-2.5 text-xs font-medium leading-5 text-[#B92D24]"
              >
                {errorMessage}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#B92D24] text-sm font-bold text-white shadow-sm transition duration-200 hover:bg-[#98231D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  {imageFile
                    ? "Uploading image & creating account..."
                    : "Creating your account..."}
                </>
              ) : (
                <>
                  Create my account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* ============ GOOGLE SIGN UP ============ */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#EDE3D9]" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#96877B]">
              or
            </span>
            <span className="h-px flex-1 bg-[#EDE3D9]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || loading}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#DCCDB8] bg-white text-sm font-bold text-[#242424] transition hover:border-[#B92D24] hover:bg-[#FFFAF5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FcGoogle className="h-5 w-5" />
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {/* ============ LOGIN LINK ============ */}
          <p className="mt-5 text-center text-[12px] text-[#77716C]">
            Already one of us?{" "}
            <Link
              href="/login"
              className="font-bold text-[#B92D24] transition hover:text-[#98231D]"
            >
              Sign in
            </Link>
          </p>

          {/* ============ ADMIN NOTICE ============ */}
          <p className="mt-5 text-center text-[11px] leading-5 text-[#96877B]">
            Admin access is reserved; it can&apos;t be created through public
            registration.
          </p>
        </div>
      </div>
    </main>
  );
};

export default SignUpPage;
