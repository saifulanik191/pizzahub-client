"use client";

// ============================================================
// ADMIN - MANAGE USERS
// GET /admin/users?search=&role=&sellerStatus= (admin token required)
// PATCH /admin/users/:id/seller-status (approve/reject sellers)
// ============================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Loader2,
  Mail,
  Search,
  ShieldCheck,
  Store,
  UserRound,
  Users,
  X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { authClient } from "@/app/lib/auth-client";
import {
  normalizeRole,
  normalizeSellerStatus,
} from "@/app/lib/roles";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const ROLE_STYLES = {
  admin: "bg-purple-50 text-purple-700 ring-purple-100",
  seller: "bg-amber-50 text-amber-700 ring-amber-100",
  user: "bg-sky-50 text-sky-700 ring-sky-100",
};

const ROLE_ICONS = {
  admin: ShieldCheck,
  seller: Store,
  user: UserRound,
};

const ROLE_LABELS = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

const SELLER_STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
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
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [sellerStatus, setSellerStatus] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const refreshUsers = useCallback(() => setReloadKey((key) => key + 1), []);

  // ============ FETCH USERS (debounced search + role/status filter) ============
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
        if (sellerStatus) params.set("sellerStatus", sellerStatus);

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
            "Can't reach the server — run 'node index.js' in bechakena-server.",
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
  }, [user, isPending, search, role, sellerStatus, reloadKey]);

  // ============ ADMIN: APPROVE / REJECT SELLER ============
  const updateSellerStatus = async (userId, nextStatus) => {
    setUpdatingId(userId);

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(
        `${SERVER_URL}/admin/users/${userId}/seller-status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: JSON.stringify({ sellerStatus: nextStatus }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update seller");

      toast.success(
        data.message ||
          (nextStatus === "approved"
            ? "Seller approved successfully."
            : "Seller application rejected."),
      );

      // Re-fetch so active filters (e.g. pending) stay accurate.
      refreshUsers();
    } catch (err) {
      console.error("Seller Status Update Error:", err);
      toast.error(err.message || "Could not update seller status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(
    () => ({
      total: users.length,
      sellers: users.filter((u) => normalizeRole(u.role) === "seller").length,
      buyers: users.filter((u) => normalizeRole(u.role) === "user").length,
      pendingSellers: users.filter(
        (u) =>
          normalizeRole(u.role) === "seller" &&
          normalizeSellerStatus(u) === "pending",
      ).length,
    }),
    [users],
  );

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#15493A]">Admin Dashboard</p>

          <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
            Manage Users
          </h1>

          <p className="mt-2 max-w-2xl text-[#5C6B65]">
            Search users, review seller applications and filter accounts by
            role on BechaKena.com.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Users className="h-3.5 w-3.5" />
          {loading ? "..." : `${counts.total} users`}
        </span>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mb-6 rounded-xl border border-[#FECACA] bg-[#EEF5F2] px-4 py-3 text-sm font-medium text-[#15493A]">
          {error}
        </div>
      )}

      {/* ============ FILTERS ============ */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* SEARCH */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9691]" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-12 w-full rounded-xl border border-[#E3DCD0] bg-white pl-11 pr-4 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
          />
        </div>

        {/* ROLE FILTER */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Filter by role"
          className="h-12 rounded-xl border border-[#E3DCD0] bg-white px-4 text-sm font-bold text-[#14201C] outline-none transition focus:border-[#15493A]"
        >
          <option value="">All roles</option>
          <option value="seller">Sellers</option>
          <option value="user">Buyers</option>
          <option value="admin">Admins</option>
        </select>

        {/* SELLER STATUS FILTER */}
        <select
          value={sellerStatus}
          onChange={(e) => setSellerStatus(e.target.value)}
          aria-label="Filter by seller status"
          className="h-12 rounded-xl border border-[#E3DCD0] bg-white px-4 text-sm font-bold text-[#14201C] outline-none transition focus:border-[#15493A]"
        >
          <option value="">Any seller status</option>
          <option value="pending">Pending sellers</option>
          <option value="approved">Approved sellers</option>
          <option value="rejected">Rejected sellers</option>
        </select>
      </div>

      {/* ============ QUICK STATS ============ */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E3DCD0] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#8A9691]">
            Total
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#14201C]">
            {loading ? "—" : counts.total}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3DCD0] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#8A9691]">
            Buyers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#14201C]">
            {loading ? "—" : counts.buyers}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3DCD0] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#8A9691]">
            Sellers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#14201C]">
            {loading ? "—" : counts.sellers}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3DCD0] bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#8A9691]">
            Pending sellers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#14201C]">
            {loading ? "—" : counts.pendingSellers}
          </p>
        </div>
      </div>

      {/* ============ LOADING ============ */}
      {loading && (
        <p className="flex items-center gap-2 text-sm text-[#8A9691]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading users...
        </p>
      )}

      {/* ============ EMPTY STATE ============ */}
      {!loading && !error && users.length === 0 && (
        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-10 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F7F4EE] text-[#15493A]">
            <Users className="h-6 w-6" />
          </span>

          <h3 className="mt-4 font-serif text-2xl font-bold text-[#14201C]">
            No users found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5C6B65]">
            {search || role || sellerStatus
              ? "Try a different search term or filter."
              : "Registered users will appear here."}
          </p>
        </div>
      )}

      {/* ============ USERS TABLE ============ */}
      {!loading && users.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">User</th>
                  <th className="px-5 py-4 font-bold">Role</th>
                  <th className="px-5 py-4 font-bold">Seller status</th>
                  <th className="px-5 py-4 font-bold">Plan</th>
                  <th className="px-5 py-4 font-bold">Joined</th>
                  <th className="px-5 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {users.map((row) => {
                  const canonicalRole = normalizeRole(row.role);
                  const rowSellerStatus = normalizeSellerStatus(row);
                  const RoleIcon = ROLE_ICONS[canonicalRole] || UserRound;
                  const isUpdating = updatingId === row.id;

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
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E3DCD0]"
                            />
                          ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F7F4EE] text-sm font-bold text-[#15493A]">
                              {(row.name || row.email || "?")
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          )}

                          <div>
                            <p className="font-bold text-[#14201C]">
                              {row.name || "Unnamed"}
                            </p>

                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C6B65]">
                              <Mail className="h-3 w-3" />
                              {row.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ROLE */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${ROLE_STYLES[canonicalRole] || ROLE_STYLES.user}`}
                        >
                          <RoleIcon className="h-3 w-3" />
                          {ROLE_LABELS[canonicalRole] || "Buyer"}
                        </span>
                      </td>

                      {/* SELLER STATUS */}
                      <td className="px-5 py-4">
                        {canonicalRole === "seller" && rowSellerStatus ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                              SELLER_STATUS_STYLES[rowSellerStatus] ||
                              SELLER_STATUS_STYLES.pending
                            }`}
                          >
                            {rowSellerStatus === "approved" ? (
                              <Check className="h-3 w-3" />
                            ) : rowSellerStatus === "rejected" ? (
                              <X className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {rowSellerStatus}
                          </span>
                        ) : (
                          <span className="text-xs text-[#8A9691]">—</span>
                        )}
                      </td>

                      {/* PLAN */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            row.premium
                              ? "bg-[#FFF9E8] text-[#AD661C]"
                              : "bg-[#F7F4EE] text-[#5C6B65]"
                          }`}
                        >
                          {row.premium ? "Premium" : "Free"}
                        </span>
                      </td>

                      {/* JOINED */}
                      <td className="px-5 py-4 text-[#5C6B65]">
                        {formatDate(row.createdAt)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        {canonicalRole !== "seller" ? (
                          <span className="text-xs text-[#8A9691]">—</span>
                        ) : rowSellerStatus === "approved" ? (
                          <span className="text-xs font-semibold text-[#5C6B65]">
                            Approved
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() =>
                                updateSellerStatus(row.id, "approved")
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#15493A] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#103A2F] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isUpdating ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Approve
                            </button>

                            {rowSellerStatus === "pending" && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  updateSellerStatus(row.id, "rejected")
                                }
                                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <X className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        )}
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
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#8A9691]">
          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Seller approval is the only role action available here. Plans are
          read-only — premium activation happens through secure server-side
          payment verification only.
        </p>
      )}
    </div>
  );
};

export default ManageUsersPage;
