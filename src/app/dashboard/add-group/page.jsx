"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Image as ImageIcon,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/app/lib/auth-client";
import { getTokenFromClient } from "@/app/lib/getTokenFromClient";

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const AddGroupPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [form, setForm] = useState({ name: "", subject: "", imageUrl: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setError("");
    setSuccess("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.email) {
      setError("You must be logged in to create a group.");
      return;
    }

    if (!form.name.trim() || !form.subject.trim() || !form.imageUrl.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        subject: form.subject.trim(),
        imageUrl: form.imageUrl.trim(),
        userEmail: user.email,
        createdAt: new Date().toISOString(),
      };
      const token = await getTokenFromClient();

      const res = await fetch(`${API_URL}/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create group. Try again.");

      setSuccess("Group created successfully! 🎉 Redirecting...");
      setForm({ name: "", subject: "", imageUrl: "" });

      setTimeout(() => router.push("/dashboard/manage-groups"), 1500);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ==== Not logged in state ====
  if (!isPending && !user) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-indigo-50 text-indigo-600">
            <AlertCircle className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Login Required
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Study group create korte hole age login korte hobe.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-50 py-12">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        {/* Page header */}
        <div className="mt-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" /> Create new group
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Start a Study Group
          </h1>
          <p className="mt-2 max-w-xl text-slate-600">
            Ekta group create koro — name, subject ar ekta cover image dile
            enough. Tomar email auto add hoye jabe as creator.
          </p>
        </div>

        {/* Form + Preview Grid */}
        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          {/* ============ FORM ============ */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Group name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <Users className="h-4 w-4 text-indigo-600" />
                Group Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. CSE 3rd Year — Data Structures"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Subject */}
            <div className="mt-5">
              <label
                htmlFor="subject"
                className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <BookOpen className="h-4 w-4 text-indigo-600" />
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Image URL */}
            <div className="mt-5">
              <label
                htmlFor="imageUrl"
                className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <ImageIcon className="h-4 w-4 text-indigo-600" />
                Cover Image URL
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* User Email (read-only) */}
            <div className="mt-5">
              <label
                htmlFor="userEmail"
                className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
              >
                <Mail className="h-4 w-4 text-indigo-600" />
                Creator Email
              </label>
              <input
                id="userEmail"
                name="userEmail"
                type="email"
                value={user?.email || "Loading..."}
                readOnly
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Ei email tomar account theke auto add hobe as group creator.
              </p>
            </div>

            {/* Feedback */}
            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || isPending}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Create Group
                </>
              )}
            </button>
          </form>

          {/* ============ LIVE PREVIEW ============ */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Live Preview
              </p>

              {/* Image preview */}
              <div className="overflow-hidden rounded-xl bg-slate-100">
                {form.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.imageUrl}
                    alt="Group cover preview"
                    className="h-40 w-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-40 w-full flex-col items-center justify-center gap-2 text-slate-400">
                    <ImageIcon className="h-8 w-8" />
                    <span className="text-xs">Image preview here</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="mt-4 flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {form.name || "Group name"}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {form.subject || "Subject"}
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                <span className="truncate">
                  {user?.email || "creator@email.com"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddGroupPage;
