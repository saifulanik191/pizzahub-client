"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pizza, X, ArrowRight, Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { authClient } from "../lib/auth-client";

const roleDashboard = (role) =>
  role === "vendor"
    ? "/dashboard/vendor"
    : role === "admin"
      ? "/dashboard/admin"
      : "/dashboard/customer";

const LoginPage = () => {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // ============ LOGIN FUNCTION ============
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");

    const form = e.currentTarget;

    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      console.log("PizzaHub Login Successful:", data);

      router.replace(roleDashboard(data?.user?.role));
      router.refresh();
    } catch (error) {
      console.error("Login Error:", error);

      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ============ GOOGLE LOGIN FUNCTION ============
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setErrorMessage("");

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrorMessage(error.message || "Google sign-in failed. Please try again.");
      }
    } catch (error) {
      console.error("Google Login Error:", error);
      setErrorMessage("Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5efe2] px-4 py-10 text-[#242424]">
      {/* ============ BACKGROUND DECORATION (hero-style doodle texture) ============ */}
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

      {/* Subtle food accents, matching the hero banner */}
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

      {/* ============ LOGIN CARD ============ */}
      <div className="relative z-10 w-full max-w-[480px] overflow-hidden rounded-3xl border border-[#E9DDCA] bg-white shadow-[0_24px_60px_rgba(36,36,36,0.12)]">
        {/* Red-to-yellow accent strip, echoing the footer/heading bars */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#B92D24] via-[#f12f2b] to-[#FFC107]" />

        <div className="px-6 py-7 sm:px-8 sm:py-8">
          {/* ============ TOP BAR ============ */}
          <div className="mb-6 flex items-center justify-between">
            {/* PIZZAHUB LOGO (same lockup as the header) */}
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

            {/* CLOSE BUTTON */}
            <Link
              href="/"
              aria-label="Close login"
              className="rounded-full p-2 text-[#77716C] transition hover:bg-[#FCE8E5] hover:text-[#B92D24]"
            >
              <X className="h-5 w-5" />
            </Link>
          </div>

          {/* ============ HEADING ============ */}
          <div className="mb-7">
            <h1 className="text-[30px] font-black leading-tight tracking-[-0.03em] text-[#242424] sm:text-[34px]">
              Welcome back!
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#77716C]">
              Sign in to continue your delicious journey with PizzaHub.
            </p>

            <span
              aria-hidden="true"
              className="mt-4 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[#B92D24] via-[#B92D24] to-[#FFC107]"
            />
          </div>

          {/* ============ LOGIN FORM ============ */}
          <form onSubmit={handleLogin} className="space-y-4">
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
                autoComplete="email"
                required
                className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm text-[#242424] outline-none transition placeholder:text-[#A99D94] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/10"
              />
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
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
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

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#F3C7C3] bg-[#FCE8E5] px-3 py-2.5 text-xs font-medium leading-5 text-[#B92D24]"
              >
                {errorMessage}
              </div>
            )}

            {/* LOGIN BUTTON (header Sign Up pill) */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#B92D24] text-sm font-bold text-white shadow-sm transition duration-200 hover:bg-[#98231D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Signing you in..."
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* ============ GOOGLE LOGIN ============ */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#EDE3D9]" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#96877B]">
              or
            </span>
            <span className="h-px flex-1 bg-[#EDE3D9]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#DCCDB8] bg-white text-sm font-bold text-[#242424] transition hover:border-[#B92D24] hover:bg-[#FFFAF5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FcGoogle className="h-5 w-5" />
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {/* ============ SIGNUP LINK ============ */}
          <p className="mt-6 text-center text-[12px] text-[#77716C]">
            New to PizzaHub?{" "}
            <Link
              href="/signup"
              className="font-bold text-[#B92D24] transition hover:text-[#98231D]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
