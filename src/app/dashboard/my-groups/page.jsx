"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Mail,
  Calendar,
  AlertCircle,
  BookOpen,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const JoinedGroupsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJoinedGroups = async () => {
      if (!user?.email) return;
      try {
        // Notun API call kora hoyeche
        const res = await fetch(
          `${SERVER_URL}/joined-groups/${encodeURIComponent(user.email)}`,
        );
        if (!res.ok) throw new Error("Failed to load joined groups.");
        const data = await res.json();
        setGroups(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (!isPending && user?.email) fetchJoinedGroups();
  }, [isPending, user]);

  if (!isPending && !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold">
            Please login to view your joined groups
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-white"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-50 py-12">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Users className="h-3.5 w-3.5" /> My Groups
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Joined Groups
            </h1>
            <p className="mt-2 max-w-xl text-slate-600">
              Ei khane shudhu jei group gula te tumi join korecho shegula dekha
              jabe.
            </p>
          </div>
          <Link
            href="/get-data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            Explore More Groups
          </Link>
        </div>

        {/* Loading & Error states same as before */}
        {loading && (
          <div className="mt-10 text-center text-slate-500">Loading...</div>
        )}

        {!loading && groups.length === 0 && (
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <Users className="mx-auto h-10 w-10 text-indigo-400" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No joined groups
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Tumi ekhono kono group e join koro ni.
            </p>
            <Link
              href="/groups"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Find Groups
            </Link>
          </div>
        )}

        {/* Grid */}
        {!loading && groups.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <article
                key={g._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition"
              >
                <div className="relative h-40 w-full bg-slate-100">
                  {g.imageUrl ? (
                    <img
                      src={g.imageUrl}
                      alt={g.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <GraduationCap className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 backdrop-blur">
                    <CheckCircle2 className="h-3 w-3" /> Joined
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold text-slate-900">
                    {g.name}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" /> {g.subject}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" /> {g.userEmail}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <Link
                      href={`/groups/${g._id}`}
                      className="flex w-full items-center justify-center rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinedGroupsPage;
