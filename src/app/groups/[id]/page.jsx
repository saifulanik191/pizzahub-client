"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  Users,
  BookOpen,
  Calendar,
  Mail,
  ArrowLeft,
  Loader2,
  AlertCircle,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const GroupDetails = () => {
  const { id } = useParams();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  // Fetch Group Details
  useEffect(() => {
    const fetchGroup = async () => {
      try {
        setLoading(true);
        setError("");

        // Get JWT Token from Better Auth
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        // Fetch Group Details with JWT
        const res = await fetch(`${SERVER_URL}/groups/${id}`, {
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch group");
        }

        setGroup(data);
      } catch (err) {
        console.error("Group Fetch Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Wait until session checking is complete
    if (isPending) return;

    // Redirect to Login if user is not logged in
    if (!user) {
      router.replace("/login");
      return;
    }

    // Fetch Group if user is logged in
    if (id) {
      fetchGroup();
    }
  }, [id, user, isPending, router]);

  // Handle Join
  const handleJoin = async () => {
    if (!user) {
      toast.error("Please login to join this group");
      router.push("/login");
      return;
    }

    setIsJoining(true);
    const toastId = toast.loading("Joining group...");

    try {
      const res = await fetch(`${SERVER_URL}/groups/${id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to join");

      // Optimistic update
      setGroup((prev) => ({
        ...prev,
        members: [...(prev.members || []), user.email],
      }));

      toast.success("Successfully joined the group!", {
        id: toastId,
      });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsJoining(false);
    }
  };

  // --- Loading State ---
  if (loading || isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  // --- Error State ---
  if (error || !group) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />

        <h2 className="mt-4 text-xl font-bold text-slate-900">Oops!</h2>

        <p className="mt-2 text-slate-600">{error || "Group not found"}</p>

        <Link
          href="/groups"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Groups
        </Link>
      </div>
    );
  }

  // --- Check if user is creator or already joined ---
  const isCreator = user?.email === group.userEmail;
  const isMember = group.members?.includes(user?.email);

  return (
    <div className="relative min-h-screen bg-slate-50 py-12">
      <Toaster position="top-center" />

      {/* Background blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
          {/* Cover Image */}
          <div className="relative h-64 w-full bg-slate-100 sm:h-80">
            {group.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={group.imageUrl}
                alt={group.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
                <GraduationCap className="h-20 w-20" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />

            <span className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-indigo-700 backdrop-blur">
              <BookOpen className="h-4 w-4" />
              {group.subject || "General"}
            </span>
          </div>

          {/* Content Body */}
          <div className="p-6 sm:p-10">
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {group.name}
            </h1>

            {/* Meta Info */}
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4 border-y border-slate-100 py-4 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-indigo-600" />

                <span>
                  Creator:{" "}
                  <span className="font-medium text-slate-900">
                    {group.userEmail}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />

                <span>
                  Created: {new Date(group.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-600" />

                <span>
                  Members:{" "}
                  <span className="font-medium text-slate-900">
                    {group.members?.length || 0}
                  </span>
                </span>
              </div>
            </div>

            {/* Join Button Area */}
            <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Join this group to access shared resources, chat, and scheduled
                sessions.
              </p>

              <div className="w-full sm:w-auto">
                {isCreator ? (
                  <button
                    disabled
                    className="w-full rounded-xl bg-slate-100 px-8 py-3.5 text-sm font-bold text-slate-500"
                  >
                    Your Group
                  </button>
                ) : isMember ? (
                  <button
                    disabled
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-8 py-3.5 text-sm font-bold text-emerald-600 sm:w-auto"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Joined
                  </button>
                ) : (
                  <button
                    onClick={handleJoin}
                    disabled={isJoining || isPending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 disabled:opacity-70 sm:w-auto"
                  >
                    {isJoining ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Join Group Now"
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Members List */}
            {group.members && group.members.length > 0 && (
              <div className="mt-10 border-t border-slate-100 pt-6">
                <h3 className="text-sm font-bold text-slate-900">Members</h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
                    {group.userEmail} (Creator)
                  </span>

                  {group.members.map((m, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDetails;
