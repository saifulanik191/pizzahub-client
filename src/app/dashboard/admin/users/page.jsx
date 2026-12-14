"use client";

// ============================================================
// ADMIN — MANAGE USERS
// GET /admin/users?search=&role= (admin token lagbe).
// Search by name or email, filter by role.
// NOTE: Block/Unblock is OPTIONAL per the assignment update — skipped.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Loader2,
  Mail,
  Search,
  ShieldCheck,
  Store,
  UserRound,
  Users,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const ROLE_STYLES = {
  admin: "bg-purple-50 text-purple-700 ring-purple-100",
  vendor: "bg-orange-50 text-orange-700 ring-orange-100",
  customer: "bg-sky-50 text-sky-700 ring-sky-100",
};

const ROLE_ICONS = {
  admin: ShieldCheck,
  vendor: Store,
  customer: UserRound,
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ManageUsersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  // ============ FETCH USERS (debounced search + role filter) ============
  useEffect(() => {
    if (isPending) return;
    if (!user) return;

    let cancelled = false;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();
        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (role) params.set("role", role);

        const query = params.toString();
        const res = await fetch(
          `${SERVER_URL}/admin/users${query ? `?${query}` : ""}`,
          {
            headers: { Authorization: `Bearer ${tokenData.token}` },
            cache: "no-store",
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch users");

        if (!cancelled) setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Users Fetch Error:", err);
        if (cancelled) return;

        if (err instanceof TypeError || String(err.message).includes("fetch")) {
          setError(
            "Can't reach the server — run 'node index.js' in pizzahub-server.",
          );
        } else {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(fetchUsers, search ? 300 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [user, isPending, search, role]);

  const counts = useMemo(
    () => ({
      total: users.length,
      vendors: users.filter((u) => u.role === "vendor").length,
      customers: users.filter((u) => u.role === "customer").length,
    }),
    [users],
  );

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#B92D24]">Admin Dashboard</p>

          <h1 className="mt-2 text-3xl font-bold text-[#242424]">
            Manage Users
          </h1>

          <p className="mt-2 max-w-2xl text-[#77716C]">
            Search and filter every registered vendor and customer on the
            platform.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#E9DDCA] bg-white px-4 py-2 text-xs font-bold text-[#77716C]">
          <Users className="h-3.5 w-3.5" />
          {loading ? "..." : `${counts.total} users`}
        </span>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mb-6 rounded-xl border border-[#F3C9C6] bg-[#FCE8E5] px-4 py-3 text-sm font-medium text-[#B92D24]">
          {error}
        </div>
      )}

      {/* ============ FILTERS ============ */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* SEARCH */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39A8F]" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white pl-11 pr-4 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
          />
        </div>

        {/* ROLE FILTER */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="h-12 rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm font-bold text-[#242424] outline-none transition focus:border-[#B92D24]"
        >
          <option value="">All roles</option>
          <option value="vendor">Vendors</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {/* ============ QUICK STATS ============ */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E9DDCA] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#96877B]">
            Total
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#242424]">
            {loading ? "—" : counts.total}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9DDCA] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#96877B]">
            Vendors
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#242424]">
            {loading ? "—" : counts.vendors}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9DDCA] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#96877B]">
            Customers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#242424]">
            {loading ? "—" : counts.customers}
          </p>
        </div>
      </div>

      {/* ============ LOADING ============ */}
      {loading && (
        <p className="flex items-center gap-2 text-sm text-[#A39A8F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading users...
        </p>
      )}

      {/* ============ EMPTY STATE ============ */}
      {!loading && !error && users.length === 0 && (
        <div className="rounded-2xl border border-[#E9DDCA] bg-white p-10 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F5EDDF] text-[#B92D24]">
            <Users className="h-6 w-6" />
          </span>

          <h3 className="mt-4 font-serif text-2xl font-bold text-[#242424]">
            No users found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77716C]">
            {search || role
              ? "Try a different search term or role filter."
              : "Registered users will appear here."}
          </p>
        </div>
      )}

      {/* ============ USERS TABLE ============ */}
      {!loading && users.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E9DDCA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#E9DDCA] bg-[#FAF6EE] text-[11px] uppercase tracking-wide text-[#77716C]">
                <tr>
                  <th className="px-5 py-4 font-bold">User</th>
                  <th className="px-5 py-4 font-bold">Role</th>
                  <th className="px-5 py-4 font-bold">Plan</th>
                  <th className="px-5 py-4 font-bold">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDE3D9]">
                {users.map((row) => {
                  const RoleIcon = ROLE_ICONS[row.role] || UserRound;

                  return (
                    <tr key={row.id} className="align-middle">
                      {/* USER */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {row.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={row.image}
                              alt={row.name || "user"}
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E9DDCA]"
                            />
                          ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F5EDDF] text-sm font-bold text-[#B92D24]">
                              {(row.name || row.email || "?")
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          )}

                          <div>
                            <p className="font-bold text-[#242424]">
                              {row.name || "Unnamed"}
                            </p>

                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#77716C]">
                              <Mail className="h-3 w-3" />
                              {row.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ROLE */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${ROLE_STYLES[row.role] || ROLE_STYLES.customer}`}
                        >
                          <RoleIcon className="h-3 w-3" />
                          {row.role}
                        </span>
                      </td>

                      {/* PLAN */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            row.premium
                              ? "bg-[#FFF9E8] text-[#B07C00]"
                              : "bg-[#F5EDDF] text-[#77716C]"
                          }`}
                        >
                          {row.premium ? "Premium" : "Free"}
                        </span>
                      </td>

                      {/* JOINED */}
                      <td className="px-5 py-4 text-[#77716C]">
                        {formatDate(row.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NOTE */}
      {!loading && users.length > 0 && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#96877B]">
          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Roles and plans are read-only here — role changes and premium
          activation happen through secure server-side flows only.
        </p>
      )}
    </div>
  );
};

export default ManageUsersPage;
