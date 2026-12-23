"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { authClient } from "../lib/auth-client";
import { getRoleHome } from "../lib/roles";
import Logo from "../components/brand/Logo";

const roleDashboard = (role) => getRoleHome(role);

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

      console.log("BechaKena.com Login Successful:", data);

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
        setErrorMessage(
          error.message || "Google sign-in failed. Please try again.",
        );
      }
    } catch (error) {
      console.error("Google Login Error:", error);
      setErrorMessage("Google sign-in failed. Please try again.");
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

      {/* ============ LOGIN CARD ============ */}
      <div className="relative z-10 w-full max-w-[480px] overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
        {/* Brand accent strip */}
        <div className="h-1.5 w-full bg-brand-700" />

        <div className="px-6 py-7 sm:px-8 sm:py-8">
          {/* ============ TOP BAR ============ */}
          <div className="mb-7 flex items-center justify-between">
            <Link
              href="/"
              aria-label="BechaKena.com — home"
              className="rounded-xl"
            >
              <Logo size="sm" />
            </Link>

            <Link
              href="/"
              aria-label="Close login"
              className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>

          {/* ============ HEADING ============ */}
          <div className="mb-7">
            <p className="eyebrow">Welcome back</p>

            <h1 className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[34px]">
              Sign in to your account
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Pick up where you left off — your orders, saved finds and
              listings are waiting.
            </p>
          </div>

          {/* ============ LOGIN FORM ============ */}
          <form onSubmit={handleLogin} className="space-y-4">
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
                autoComplete="email"
                required
                className="field"
              />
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
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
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

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-danger-soft px-4 py-2.5 text-xs font-medium leading-5 text-danger"
              >
                {errorMessage}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary h-12 w-full text-sm"
            >
              {loading ? (
                "Signing you in..."
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* ============ GOOGLE LOGIN ============ */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-bold uppercase tracking-wide text-subtle">
              or
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="btn btn-secondary h-12 w-full text-sm"
          >
            <FcGoogle aria-hidden="true" className="h-5 w-5" />
            {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
          </button>

          {/* ============ SIGNUP LINK ============ */}
          <p className="mt-6 text-center text-[13px] text-muted">
            New to BechaKena.com?{" "}
            <Link
              href="/signup"
              className="font-bold text-brand-700 transition hover:text-brand-900"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-5 flex items-center justify-center gap-1.5 border-t border-line-soft pt-4 text-[11px] font-semibold text-subtle">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-brand-600" />
            Secure sign-in · Your details stay private
          </p>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
