import Link from "next/link";
import {
  Users,
  Mail,
  Calendar,
  Plus,
  BookOpen,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { getTokenFromServer } from "@/app/lib/getTokenFromServer";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

async function getGroups() {
  const token = await getTokenFromServer();
  console.log(token);
  const res = await fetch(`${SERVER_URL}/groups`, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to load groups. Try again.");

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function GroupPage() {
  const groups = await getGroups();

  return (
    <div className="relative min-h-screen bg-slate-50 py-12">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" /> All Groups
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Explore Study Groups
            </h1>
            <p className="mt-2 max-w-xl text-slate-600">
              Shob create kora study group ek jaygay — ekta click e join koro ar
              shuru koro learning.
            </p>
          </div>

          <Link
            href="/groups"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40"
          >
            <Plus className="h-4 w-4" />
            Join Group
          </Link>
        </div>

        {/* ===== Empty state ===== */}
        {groups.length === 0 && (
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-indigo-50 text-indigo-600">
              <Users className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No groups yet
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Ekhono kono study group create hoyni. Tumi prothom ta banao!
            </p>
            <Link
              href="/add-group"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
            >
              <Plus className="h-4 w-4" /> Create First Group
            </Link>
          </div>
        )}

        {/* ===== Groups grid ===== */}
        {groups.length > 0 && (
          <>
            <p className="mt-8 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {groups.length}
              </span>{" "}
              {groups.length === 1 ? "group" : "groups"}
            </p>

            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((g) => (
                <article
                  key={g._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100"
                >
                  {/* Cover image */}
                  <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                    {g.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={g.imageUrl}
                        alt={g.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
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

                    <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                      {g.userEmail && (
                        <p className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{g.userEmail}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatDate(g.createdAt)}</span>
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                        <Users className="h-4 w-4" />
                        Members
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
          </>
        )}
      </div>
    </div>
  );
}
