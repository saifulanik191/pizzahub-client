"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  GraduationCap,
  Loader2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const AllGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const retryGroups = () => {
    setLoading(true);
    setError("");
    setRefreshKey((k) => k + 1);
  };

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/groups`);
        if (!res.ok) throw new Error("Failed to load groups");
        const data = await res.json();
        setGroups(Array.isArray(data) ? data : []);
        setError("");
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchGroups();
  }, [refreshKey]);

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              All Groups
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Discover study groups
            </h2>
            <p className="mt-3 max-w-xl text-slate-600">
              Sob create kora group ek jaygay — join koro ar learning shuru
              koro.
            </p>
          </div>
          <Link
            href="/groups"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-10 flex items-center justify-center py-12 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
            Loading groups...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-white p-6 text-center">
            <AlertCircle className="h-8 w-8 text-rose-500" />
            <p className="text-sm text-slate-600">{error}</p>
            <button
              onClick={retryGroups}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && groups.length === 0 && (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-indigo-50 text-indigo-600">
              <Users className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm text-slate-600">
              Ekhono kono group nei. Prothom group tumi create koro!
            </p>
            <Link
              href="/add-group"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Create Group
            </Link>
          </div>
        )}

        {/* Grid */}
        {!loading && !error && groups.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {groups.slice(0, 6).map((g) => (
              <article
                key={g._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100"
              >
                {/* Image */}
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  {g.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={g.imageUrl}
                      alt={g.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <GraduationCap className="h-10 w-10" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-indigo-700 backdrop-blur">
                    <BookOpen className="h-3 w-3" />
                    {g.subject || "General"}
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600">
                    {g.name || "Untitled Group"}
                  </h3>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <Users className="h-4 w-4" />
                      {g.userEmail?.split("@")[0] || "Member"}
                    </span>
                    <Link
                      href={`/groups/${g._id}`}
                      className="rounded-lg bg-indigo-50 px-3.5 py-1.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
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
    </section>
  );
};

export default AllGroups;
