"use client";

// ============================================================
// ADMIN — MANAGE USERS (Phase 08)
// GET   /admin/users?search=&role=&sellerStatus=&banned=
// GET   /admin/users/:id
// PATCH /admin/users/:id/ban            { banned, reason }
// PATCH /admin/users/:id/promote        { sellerStatus }
// PATCH /admin/users/:id/seller-status  { sellerStatus }
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Ban,
  Check,
  Clock,
  Eye,
  Mail,
  ShieldCheck,
  Store,
  Undo2,
  UserPlus,
  UserRound,
  Users,
  X,
} from "lucide-react";

import {
  AdminHeader,
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  FilterSelect,
  InfoItem,
  Modal,
  SearchField,
  Spinner,
  TableSkeleton,
  secondaryButton,
  tableCardClass,
} from "@/app/components/admin/AdminUI";
import { adminFetch, formatDate, useAdminData, useDebouncedValue } from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";
import { formatTaka } from "@/app/lib/currency";
import { normalizeRole, normalizeSellerStatus } from "@/app/lib/roles";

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

const ORDER_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  delivered: "bg-teal-50 text-teal-700 ring-teal-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const confirmCopy = (confirm) => {
  if (!confirm) return {};
  const { type, user: target } = confirm;
  const name = target?.name || target?.email || "this user";

  switch (type) {
    case "ban":
      return {
        title: `Ban ${name}?`,
        message:
          "Banned users are blocked from all authenticated marketplace actions immediately.",
        confirmLabel: "Ban user",
        tone: "danger",
      };
    case "unban":
      return {
        title: `Unban ${name}?`,
        message:
          "This user will regain access to their account and marketplace actions.",
        confirmLabel: "Unban user",
        tone: "primary",
      };
    case "promote":
      return {
        title: `Promote ${name} to seller?`,
        message:
          "Their role will change from buyer to seller with sellerStatus approved, so they can immediately access seller tools and publish listings.",
        confirmLabel: "Promote to seller",
        tone: "primary",
      };
    case "approve":
      return {
        title: `Approve ${name} as a seller?`,
        message:
          "The seller application will be approved and seller tools plus listing submissions unlock for this account.",
        confirmLabel: "Approve seller",
        tone: "primary",
      };
    case "reject":
      return {
        title: `Reject ${name}'s seller application?`,
        message:
          "The seller application will be marked rejected. They keep their account but seller tools stay locked.",
        confirmLabel: "Reject application",
        tone: "danger",
      };
    default:
      return {};
  }
};

const ManageUsersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [role, setRole] = useState("");
  const [sellerStatus, setSellerStatus] = useState("");
  const [bannedFilter, setBannedFilter] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (role) params.set("role", role);
    if (sellerStatus) params.set("sellerStatus", sellerStatus);
    if (bannedFilter === "banned") params.set("banned", "true");
    if (bannedFilter === "active") params.set("banned", "false");
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, role, sellerStatus, bannedFilter]);

  const { data, loading, error, reload, setData } = useAdminData(
    `/admin/users${query}`,
    { enabled },
  );
  const users = Array.isArray(data) ? data : [];

  // Confirmation dialog state
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const [acting, setActing] = useState(false);

  // User detail modal state
  const [detail, setDetail] = useState({
    open: false,
    loading: false,
    error: "",
    data: null,
    user: null,
  });

  const openDetail = async (row) => {
    setDetail({ open: true, loading: true, error: "", data: null, user: row });
    try {
      const result = await adminFetch(`/admin/users/${row.id}`);
      setDetail((prev) =>
        prev.open && prev.user?.id === row.id
          ? { ...prev, loading: false, data: result, user: result.user || row }
          : prev,
      );
    } catch (err) {
      setDetail((prev) =>
        prev.open && prev.user?.id === row.id
          ? {
              ...prev,
              loading: false,
              error: err.message || "Failed to load user details.",
            }
          : prev,
      );
    }
  };

  const closeDetail = () =>
    setDetail({ open: false, loading: false, error: "", data: null, user: null });

  const askAction = (type, row) => {
    setReason("");
    setConfirm({ type, user: row });
  };

  const closeConfirm = () => {
    if (acting) return;
    setConfirm(null);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!confirm || acting) return;
    const { type, user: target } = confirm;
    setActing(true);

    let toastId;
    try {
      let result;

      if (type === "ban" || type === "unban") {
        toastId = toast.loading(
          type === "ban" ? "Banning user..." : "Unbanning user...",
        );
        result = await adminFetch(`/admin/users/${target.id}/ban`, {
          method: "PATCH",
          body: {
            banned: type === "ban",
            reason: type === "ban" ? reason.trim() : "",
          },
        });
      } else if (type === "promote") {
        toastId = toast.loading("Promoting user to seller...");
        result = await adminFetch(`/admin/users/${target.id}/promote`, {
          method: "PATCH",
          body: { sellerStatus: "approved" },
        });
      } else {
        const nextStatus = type === "approve" ? "approved" : "rejected";
        toastId = toast.loading(
          nextStatus === "approved"
            ? "Approving seller..."
            : "Rejecting seller application...",
        );
        result = await adminFetch(
          `/admin/users/${target.id}/seller-status`,
          {
            method: "PATCH",
            body: { sellerStatus: nextStatus },
          },
        );
      }

      if (result?.user) {
        setData((prev) =>
          Array.isArray(prev)
            ? prev.map((row) =>
                row.id === target.id
                  ? { ...row, ...result.user, id: row.id }
                  : row,
              )
            : prev,
        );
        setDetail((prev) =>
          prev.open && prev.data?.user?.id === target.id
            ? {
                ...prev,
                user: { ...prev.user, ...result.user },
                data: {
                  ...prev.data,
                  user: { ...prev.data.user, ...result.user },
                },
              }
            : prev,
        );
      }

      toast.success(result?.message || "Action completed.", { id: toastId });
      setConfirm(null);
      setReason("");
      reload();
    } catch (err) {
      console.error("User action failed:", err);
      toast.error(err.message || "Could not complete this action.", {
        id: toastId,
      });
    } finally {
      setActing(false);
    }
  };

  const copy = confirmCopy(confirm);
  const hasFilters = Boolean(search || role || sellerStatus || bannedFilter);

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Users"
        description="Search users by name or email, inspect account details, ban or unban accounts, promote buyers to sellers and review seller access."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Users aria-hidden="true" className="h-3.5 w-3.5" />
          {loading ? "Loading..." : `Showing ${users.length} ${users.length === 1 ? "user" : "users"}`}
        </span>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search by name or email..."
        />

        <FilterSelect value={role} onChange={setRole} label="Filter by role">
          <option value="">All roles</option>
          <option value="user">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </FilterSelect>

        <FilterSelect
          value={sellerStatus}
          onChange={setSellerStatus}
          label="Filter by seller status"
        >
          <option value="">Any seller status</option>
          <option value="pending">Pending sellers</option>
          <option value="approved">Approved sellers</option>
          <option value="rejected">Rejected sellers</option>
        </FilterSelect>

        <FilterSelect
          value={bannedFilter}
          onChange={setBannedFilter}
          label="Filter by account status"
        >
          <option value="">Any account status</option>
          <option value="active">Active accounts</option>
          <option value="banned">Banned accounts</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : !error && users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Registered users will appear here."
          }
        />
      ) : users.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">User</th>
                  <th className="px-5 py-4 font-bold">Role</th>
                  <th className="px-5 py-4 font-bold">Seller status</th>
                  <th className="px-5 py-4 font-bold">Plan</th>
                  <th className="px-5 py-4 font-bold">Account</th>
                  <th className="px-5 py-4 font-bold">Joined</th>
                  <th className="px-5 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {users.map((row) => {
                  const canonicalRole = normalizeRole(row.role);
                  const rowSellerStatus = normalizeSellerStatus(row);
                  const RoleIcon = ROLE_ICONS[canonicalRole] || UserRound;
                  const isSelf = user?.id === row.id;

                  return (
                    <tr key={row.id} className="align-top">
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
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F7F4EE] text-sm font-bold text-[#15493A]">
                              {(row.name || row.email || "?").charAt(0).toUpperCase()}
                            </span>
                          )}

                          <div className="min-w-0">
                            <p className="font-bold text-[#14201C]">
                              {row.name || "Unnamed"}
                              {isSelf && (
                                <span className="ml-2 rounded-full bg-[#EEF5F2] px-2 py-0.5 text-[10px] font-bold text-[#15493A]">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C6B65]">
                              <Mail aria-hidden="true" className="h-3 w-3 shrink-0" />
                              {row.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ROLE */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                            ROLE_STYLES[canonicalRole] || ROLE_STYLES.user
                          }`}
                        >
                          <RoleIcon aria-hidden="true" className="h-3 w-3" />
                          {ROLE_LABELS[canonicalRole] || "Buyer"}
                        </span>
                      </td>

                      {/* SELLER STATUS */}
                      <td className="px-5 py-4">
                        {canonicalRole === "seller" && rowSellerStatus ? (
                          <div className="flex flex-col items-start gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                                SELLER_STATUS_STYLES[rowSellerStatus] ||
                                SELLER_STATUS_STYLES.pending
                              }`}
                            >
                              {rowSellerStatus === "approved" ? (
                                <Check aria-hidden="true" className="h-3 w-3" />
                              ) : rowSellerStatus === "rejected" ? (
                                <X aria-hidden="true" className="h-3 w-3" />
                              ) : (
                                <Clock aria-hidden="true" className="h-3 w-3" />
                              )}
                              {rowSellerStatus}
                            </span>

                            {row.sellerSuspended && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-100">
                                <Ban aria-hidden="true" className="h-3 w-3" />
                                Suspended
                              </span>
                            )}
                          </div>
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

                      {/* ACCOUNT STATUS */}
                      <td className="px-5 py-4">
                        {row.banned ? (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-100">
                              <Ban aria-hidden="true" className="h-3 w-3" />
                              Banned
                            </span>
                            {row.banReason && (
                              <p
                                className="mt-1 max-w-[160px] truncate text-[11px] text-[#8A9691]"
                                title={row.banReason}
                              >
                                {row.banReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                            Active
                          </span>
                        )}
                      </td>

                      {/* JOINED */}
                      <td className="whitespace-nowrap px-5 py-4 text-[#5C6B65]">
                        {formatDate(row.createdAt)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(row)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            View
                          </button>

                          {canonicalRole === "seller" &&
                            rowSellerStatus !== "approved" && (
                              <button
                                type="button"
                                onClick={() => askAction("approve", row)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#1D7A4C] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0F6530]"
                              >
                                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            )}

                          {canonicalRole === "seller" &&
                            rowSellerStatus !== "rejected" && (
                              <button
                                type="button"
                                onClick={() => askAction("reject", row)}
                                className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                              >
                                <X aria-hidden="true" className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}

                          {canonicalRole === "user" && !row.banned && (
                            <button
                              type="button"
                              onClick={() => askAction("promote", row)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#15493A]/20 bg-[#EEF5F2] px-3 py-1.5 text-xs font-bold text-[#15493A] transition hover:bg-[#DFEFE8]"
                            >
                              <UserPlus aria-hidden="true" className="h-3.5 w-3.5" />
                              Promote
                            </button>
                          )}

                          {canonicalRole !== "admin" &&
                            (row.banned ? (
                              <button
                                type="button"
                                onClick={() => askAction("unban", row)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#15493A] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                              >
                                <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
                                Unban
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => askAction("ban", row)}
                                className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                              >
                                <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                                Ban
                              </button>
                            ))}

                          {canonicalRole === "admin" && (
                            <span className="text-xs text-[#8A9691]">
                              Protected
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* CONFIRM ACTION MODAL */}
      <ConfirmModal
        open={Boolean(confirm)}
        title={copy.title}
        message={copy.message}
        confirmLabel={copy.confirmLabel}
        loading={acting}
        tone={copy.tone}
        onCancel={closeConfirm}
        onConfirm={handleConfirm}
      >
        {confirm?.type === "ban" && (
          <div>
            <label
              htmlFor="ban-reason"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
            >
              Reason (optional)
            </label>
            <textarea
              id="ban-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Why is this account being banned?"
              className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
            />
          </div>
        )}

        {confirm?.type === "promote" && (
          <p className="rounded-xl border border-[#E3DCD0] bg-[#FBFAF8] px-4 py-3 text-xs leading-5 text-[#5C6B65]">
            The new seller account will be created with{" "}
            <span className="font-bold text-[#14201C]">sellerStatus: approved</span>{" "}
            and a seller application record will be kept for audit history.
          </p>
        )}
      </ConfirmModal>

      {/* USER DETAILS MODAL */}
      <Modal
        open={detail.open}
        onClose={closeDetail}
        title={detail.data?.user?.name || detail.user?.name || "User details"}
        subtitle={detail.data?.user?.email || detail.user?.email || ""}
        maxWidth="max-w-3xl"
        footer={
          <button type="button" onClick={closeDetail} className={secondaryButton}>
            Close
          </button>
        }
      >
        {detail.loading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-[#5C6B65]">
            <Spinner />
            Loading user details...
          </div>
        ) : detail.error ? (
          <ErrorBanner
            message={detail.error}
            onRetry={() => detail.user && openDetail(detail.user)}
          />
        ) : detail.data ? (
          <div className="space-y-6">
            {/* STATUS SUMMARY */}
            <div className="flex flex-wrap items-center gap-2">
              {(() => {
                const info = detail.data.user;
                const canonicalRole = normalizeRole(info.role);
                const sellerState = normalizeSellerStatus(info);
                const RoleIcon = ROLE_ICONS[canonicalRole] || UserRound;
                return (
                  <>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                        ROLE_STYLES[canonicalRole] || ROLE_STYLES.user
                      }`}
                    >
                      <RoleIcon aria-hidden="true" className="h-3 w-3" />
                      {ROLE_LABELS[canonicalRole] || "Buyer"}
                    </span>

                    {canonicalRole === "seller" && sellerState && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                          SELLER_STATUS_STYLES[sellerState]
                        }`}
                      >
                        Seller: {sellerState}
                      </span>
                    )}

                    {info.sellerSuspended && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-100">
                        <Ban aria-hidden="true" className="h-3 w-3" />
                        Seller suspended
                      </span>
                    )}

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        info.premium
                          ? "bg-[#FFF9E8] text-[#AD661C]"
                          : "bg-[#F7F4EE] text-[#5C6B65]"
                      }`}
                    >
                      {info.premium ? "Premium plan" : "Free plan"}
                    </span>

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        info.banned
                          ? "bg-rose-50 text-rose-700 ring-1 ring-rose-100"
                          : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                      }`}
                    >
                      {info.banned ? "Banned" : "Active"}
                    </span>
                  </>
                );
              })()}
            </div>

            {/* PROFILE */}
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoItem label="User ID">
                <span className="font-mono text-xs">{detail.data.user.id}</span>
              </InfoItem>
              <InfoItem label="Joined">
                {formatDate(detail.data.user.createdAt)}
              </InfoItem>
              <InfoItem label="Email verified">
                {detail.data.user.emailVerified ? "Yes" : "No"}
              </InfoItem>
              <InfoItem label="Phone">
                {detail.data.user.phone || "—"}
              </InfoItem>
              <InfoItem label="Address">
                {detail.data.user.address || "—"}
              </InfoItem>
              {detail.data.user.role === "seller" && (
                <>
                  <InfoItem label="Seller applied">
                    {formatDate(detail.data.user.sellerAppliedAt)}
                  </InfoItem>
                  <InfoItem label="Seller approved">
                    {formatDate(detail.data.user.sellerApprovedAt)}
                  </InfoItem>
                  <InfoItem label="Subscription status">
                    {detail.data.user.subscriptionStatus || "—"}
                  </InfoItem>
                </>
              )}
              {detail.data.user.banned && (
                <InfoItem label="Ban reason">
                  {detail.data.user.banReason || "No reason recorded"}
                </InfoItem>
              )}
              {detail.data.user.sellerSuspended && (
                <InfoItem label="Suspension reason">
                  {detail.data.user.sellerSuspensionReason || "No reason recorded"}
                </InfoItem>
              )}
            </div>

            {/* BACKEND STATS */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                Account activity
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <InfoItem label="Listings">{detail.data.stats.listings}</InfoItem>
                <InfoItem label="Orders as buyer">
                  {detail.data.stats.ordersAsBuyer}
                </InfoItem>
                <InfoItem label="Total spent">
                  {formatTaka(detail.data.stats.totalSpent)}
                </InfoItem>
                <InfoItem label="Orders as seller">
                  {detail.data.stats.ordersAsSeller}
                </InfoItem>
                <InfoItem label="Total earned">
                  {formatTaka(detail.data.stats.totalEarned)}
                </InfoItem>
                <InfoItem label="Reviews written">
                  {detail.data.stats.reviews}
                </InfoItem>
              </div>
            </div>

            {/* SELLER APPLICATION */}
            {detail.data.sellerApplication && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                  Latest seller application
                </h3>
                <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                        SELLER_STATUS_STYLES[detail.data.sellerApplication.status] ||
                        SELLER_STATUS_STYLES.pending
                      }`}
                    >
                      {detail.data.sellerApplication.status}
                    </span>
                    <span className="text-xs text-[#8A9691]">
                      Submitted {formatDate(detail.data.sellerApplication.createdAt)}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoItem label="Business name">
                      {detail.data.sellerApplication.businessName || "—"}
                    </InfoItem>
                    <InfoItem label="Document uploaded">
                      {detail.data.sellerApplication.documentUrl ? (
                        <a
                          href={detail.data.sellerApplication.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#15493A] hover:underline"
                        >
                          View NID / document
                        </a>
                      ) : (
                        "—"
                      )}
                    </InfoItem>
                    {detail.data.sellerApplication.businessDescription && (
                      <div className="sm:col-span-2">
                        <InfoItem label="Business description">
                          <span className="whitespace-pre-line font-medium text-[#5C6B65]">
                            {detail.data.sellerApplication.businessDescription}
                          </span>
                        </InfoItem>
                      </div>
                    )}
                  </div>

                  {detail.data.sellerApplication.note && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#5C6B65]">
                      {detail.data.sellerApplication.note}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* RECENT ORDERS AS BUYER */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                Recent orders as buyer
              </h3>
              {detail.data.recentOrders?.length ? (
                <div className="overflow-hidden rounded-xl border border-[#EFEBE3]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                        <tr>
                          <th className="px-4 py-3 font-bold">Listing</th>
                          <th className="px-4 py-3 font-bold">Amount</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEBE3]">
                        {detail.data.recentOrders.map((order) => (
                          <tr key={order._id}>
                            <td className="px-4 py-3 font-semibold text-[#14201C]">
                              {order.listingTitle || "Listing"}
                            </td>
                            <td className="px-4 py-3">{formatTaka(order.amount)}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                                  ORDER_STATUS_STYLES[order.status] ||
                                  ORDER_STATUS_STYLES.pending
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#5C6B65]">
                              {formatDate(order.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm text-[#8A9691]">
                  No orders placed as a buyer yet.
                </p>
              )}
            </div>

            {/* RECENT SELLER ORDERS */}
            {normalizeRole(detail.data.user.role) === "seller" && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                  Recent orders as seller
                </h3>
                {detail.data.recentSellerOrders?.length ? (
                  <div className="overflow-hidden rounded-xl border border-[#EFEBE3]">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                          <tr>
                            <th className="px-4 py-3 font-bold">Listing</th>
                            <th className="px-4 py-3 font-bold">Buyer</th>
                            <th className="px-4 py-3 font-bold">Amount</th>
                            <th className="px-4 py-3 font-bold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFEBE3]">
                          {detail.data.recentSellerOrders.map((order) => (
                            <tr key={order._id}>
                              <td className="px-4 py-3 font-semibold text-[#14201C]">
                                {order.listingTitle || "Listing"}
                              </td>
                              <td className="px-4 py-3 text-[#5C6B65]">
                                {order.buyerEmail || order.buyerName || "—"}
                              </td>
                              <td className="px-4 py-3">{formatTaka(order.amount)}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                                    ORDER_STATUS_STYLES[order.status] ||
                                    ORDER_STATUS_STYLES.pending
                                  }`}
                                >
                                  {order.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm text-[#8A9691]">
                    No orders received as a seller yet.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </Modal>

    </div>
  );
};

export default ManageUsersPage;
