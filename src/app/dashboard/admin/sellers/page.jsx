"use client";

// ============================================================
// ADMIN — MANAGE SELLERS (Phase 08)
// GET   /admin/sellers?search=&status=&suspended=
// GET   /admin/sellers/:id
// GET   /admin/sellers/:id/listings
// GET   /admin/sellers/:id/sales
// PATCH /admin/sellers/:id/suspend       { suspended, reason }
// PATCH /admin/users/:id/seller-status    { sellerStatus: approved|rejected }
// Overview numbers come from GET /admin/stats (backend aggregation).
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Ban,
  Check,
  Clock,
  ExternalLink,
  Eye,
  Mail,
  RotateCcw,
  Store,
  Undo2,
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
import {
  adminFetch,
  formatDate,
  formatDateTime,
  useAdminData,
  useDebouncedValue,
} from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";
import { formatTaka } from "@/app/lib/currency";
import { normalizeSellerStatus } from "@/app/lib/roles";

const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
};

const LISTING_STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const ORDER_STATUS_STYLES = {
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  delivered: "bg-teal-50 text-teal-700 ring-teal-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const STATUS_ICONS = {
  approved: Check,
  pending: Clock,
  rejected: X,
};

const ManageSellersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState("");
  const [suspendedFilter, setSuspendedFilter] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (status) params.set("status", status);
    if (suspendedFilter === "suspended") params.set("suspended", "true");
    if (suspendedFilter === "active") params.set("suspended", "false");
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, status, suspendedFilter]);

  const {
    data,
    loading,
    error,
    reload,
    setData,
  } = useAdminData(`/admin/sellers${query}`, { enabled });
  const sellers = Array.isArray(data) ? data : [];

  const {
    data: stats,
    loading: statsLoading,
    reload: reloadStats,
  } = useAdminData("/admin/stats", { enabled });

  // Detail modal state
  const [detail, setDetail] = useState({
    open: false,
    loading: false,
    error: "",
    seller: null,
    data: null,
    listings: [],
    sales: [],
  });

  // Confirmation state: { type: "approve"|"reject"|"suspend"|"reinstate", seller }
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const [acting, setActing] = useState(false);

  const openDetail = async (row) => {
    setDetail({
      open: true,
      loading: true,
      error: "",
      seller: row,
      data: null,
      listings: [],
      sales: [],
    });
    try {
      const [full, listings, sales] = await Promise.all([
        adminFetch(`/admin/sellers/${row.id}`),
        adminFetch(`/admin/sellers/${row.id}/listings`),
        adminFetch(`/admin/sellers/${row.id}/sales`),
      ]);
      setDetail((prev) =>
        prev.open && prev.seller?.id === row.id
          ? {
              ...prev,
              loading: false,
              data: full,
              listings: Array.isArray(listings) ? listings : [],
              sales: Array.isArray(sales) ? sales : [],
            }
          : prev,
      );
    } catch (err) {
      setDetail((prev) =>
        prev.open && prev.seller?.id === row.id
          ? {
              ...prev,
              loading: false,
              error: err.message || "Failed to load seller details.",
            }
          : prev,
      );
    }
  };

  const closeDetail = () =>
    setDetail({
      open: false,
      loading: false,
      error: "",
      seller: null,
      data: null,
      listings: [],
      sales: [],
    });

  const askAction = (type, seller) => {
    setReason("");
    setConfirm({ type, seller });
  };

  const closeConfirm = () => {
    if (acting) return;
    setConfirm(null);
    setReason("");
  };

  const handleConfirm = async () => {
    if (!confirm || acting) return;
    const { type, seller } = confirm;
    setActing(true);
    const toastId = toast.loading(
      type === "approve"
        ? "Approving seller..."
        : type === "reject"
          ? "Rejecting seller application..."
          : type === "suspend"
            ? "Suspending seller..."
            : "Reinstating seller...",
    );

    try {
      let result;
      if (type === "approve" || type === "reject") {
        result = await adminFetch(`/admin/users/${seller.id}/seller-status`, {
          method: "PATCH",
          body: { sellerStatus: type === "approve" ? "approved" : "rejected" },
        });
      } else {
        result = await adminFetch(`/admin/sellers/${seller.id}/suspend`, {
          method: "PATCH",
          body: {
            suspended: type === "suspend",
            reason: type === "suspend" ? reason.trim() : "",
          },
        });
      }

      const updated = result?.seller || result?.user;
      if (updated) {
        setData((prev) =>
          Array.isArray(prev)
            ? prev.map((row) =>
                row.id === seller.id ? { ...row, ...updated, id: row.id } : row,
              )
            : prev,
        );
        setDetail((prev) =>
          prev.open && prev.data?.seller?.id === seller.id
            ? {
                ...prev,
                seller: { ...prev.seller, ...updated },
                data: {
                  ...prev.data,
                  seller: { ...prev.data.seller, ...updated },
                },
              }
            : prev,
        );
      }

      toast.success(result?.message || "Seller updated.", { id: toastId });
      setConfirm(null);
      setReason("");
      reload();
      reloadStats();
    } catch (err) {
      console.error("Seller action failed:", err);
      toast.error(err.message || "Could not complete this action.", {
        id: toastId,
      });
    } finally {
      setActing(false);
    }
  };

  const confirmTitle = () => {
    if (!confirm) return "";
    const name = confirm.seller.name || confirm.seller.email || "this seller";
    if (confirm.type === "approve") return `Approve ${name} as a seller?`;
    if (confirm.type === "reject")
      return `Reject ${name}'s seller application?`;
    if (confirm.type === "suspend") return `Suspend ${name}?`;
    return `Reinstate ${name}?`;
  };

  const confirmMessage = () => {
    if (!confirm) return "";
    if (confirm.type === "approve")
      return "Approved sellers can publish listings and manage orders. Pending or rejected sellers are blocked from seller tools until approved.";
    if (confirm.type === "reject")
      return "The seller account will be marked rejected and blocked from seller tools. They keep their buyer account.";
    if (confirm.type === "suspend")
      return "A suspended seller is blocked from seller APIs immediately. Their listings are not deleted and their account remains intact until reinstated.";
    return "Reinstating restores the seller's access to seller tools and listings.";
  };

  const confirmLabel = () => {
    if (!confirm) return "";
    return {
      approve: "Approve seller",
      reject: "Reject seller",
      suspend: "Suspend seller",
      reinstate: "Reinstate seller",
    }[confirm.type];
  };

  const confirmTone = () =>
    confirm && ["suspend", "reject"].includes(confirm.type) ? "danger" : "primary";

  const hasFilters = Boolean(search || status || suspendedFilter);

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Sellers"
        description="Review seller applications, approve or reject sellers, suspend accounts and inspect each seller's listings and sales."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Store aria-hidden="true" className="h-3.5 w-3.5" />
          {loading
            ? "Loading..."
            : `Showing ${sellers.length} ${sellers.length === 1 ? "seller" : "sellers"}`}
        </span>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* BACKEND AGGREGATED SUMMARY */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total sellers",
            value: stats?.totalSellers,
            hint: "All seller accounts",
            color: "text-[#14201C]",
          },
          {
            label: "Approved",
            value: stats?.approvedSellers,
            hint: "Can publish listings",
            color: "text-emerald-700",
          },
          {
            label: "Pending review",
            value: stats?.pendingSellers,
            hint: "Awaiting decision",
            color: "text-amber-700",
          },
          {
            label: "Suspended",
            value: stats?.suspendedSellers,
            hint: "Blocked from seller tools",
            color: "text-rose-700",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#E3DCD0] bg-white p-5 shadow-sm"
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
              {card.label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${card.color}`}>
              {statsLoading && stats === null ? "—" : card.value ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#5C6B65]">{card.hint}</p>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search sellers by name or email..."
        />

        <FilterSelect value={status} onChange={setStatus} label="Filter by seller status">
          <option value="">All statuses</option>
          <option value="pending">Pending review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </FilterSelect>

        <FilterSelect
          value={suspendedFilter}
          onChange={setSuspendedFilter}
          label="Filter by suspension"
        >
          <option value="">Any suspension state</option>
          <option value="active">Not suspended</option>
          <option value="suspended">Suspended</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : !error && sellers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No sellers found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Seller accounts appear here once buyers apply to become sellers."
          }
        />
      ) : sellers.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">Seller</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 font-bold">Listings</th>
                  <th className="px-5 py-4 font-bold">Orders</th>
                  <th className="px-5 py-4 font-bold">Sales</th>
                  <th className="px-5 py-4 font-bold">Joined</th>
                  <th className="px-5 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {sellers.map((seller) => {
                  const sellerState = normalizeSellerStatus(seller) || "pending";
                  const StatusIcon = STATUS_ICONS[sellerState] || Clock;

                  return (
                    <tr key={seller.id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {seller.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={seller.image}
                              alt={seller.name || "seller"}
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E3DCD0]"
                            />
                          ) : (
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F7F4EE] text-sm font-bold text-[#15493A]">
                              {(seller.name || seller.email || "?").charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#14201C]">
                              {seller.name || "Unnamed seller"}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C6B65]">
                              <Mail aria-hidden="true" className="h-3 w-3 shrink-0" />
                              {seller.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                              STATUS_STYLES[sellerState] || STATUS_STYLES.pending
                            }`}
                          >
                            <StatusIcon aria-hidden="true" className="h-3 w-3" />
                            {sellerState}
                          </span>
                          {seller.sellerSuspended && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-100">
                              <Ban aria-hidden="true" className="h-3 w-3" />
                              Suspended
                            </span>
                          )}
                          {seller.banned && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#14201C] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              Account banned
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-[#14201C]">
                          {seller.listingsCount ?? 0}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8A9691]">
                          {seller.approvedListingsCount ?? 0} approved ·{" "}
                          {seller.pendingListingsCount ?? 0} pending
                        </p>
                      </td>

                      <td className="px-5 py-4 font-bold text-[#14201C]">
                        {seller.ordersCount ?? 0}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-[#14201C]">
                          {formatTaka(seller.salesTotal || 0)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8A9691]">
                          {seller.salesCount ?? 0} accepted
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-[#5C6B65]">
                        {formatDate(seller.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(seller)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            Review
                          </button>

                          {sellerState !== "approved" && (
                            <button
                              type="button"
                              onClick={() => askAction("approve", seller)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1D7A4C] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0F6530]"
                            >
                              <Check aria-hidden="true" className="h-3.5 w-3.5" />
                              Approve
                            </button>
                          )}

                          {sellerState === "pending" && (
                            <button
                              type="button"
                              onClick={() => askAction("reject", seller)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                            >
                              <X aria-hidden="true" className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}

                          {seller.sellerSuspended ? (
                            <button
                              type="button"
                              onClick={() => askAction("reinstate", seller)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#15493A] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                            >
                              <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
                              Reinstate
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => askAction("suspend", seller)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                            >
                              <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                              Suspend
                            </button>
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

      {/* ============ CONFIRM MODAL ============ */}
      <ConfirmModal
        open={Boolean(confirm)}
        title={confirmTitle()}
        message={confirmMessage()}
        confirmLabel={confirmLabel()}
        tone={confirmTone()}
        loading={acting}
        onCancel={closeConfirm}
        onConfirm={handleConfirm}
      >
        {confirm?.type === "suspend" && (
          <div>
            <label
              htmlFor="suspend-reason"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
            >
              Suspension reason (optional)
            </label>
            <textarea
              id="suspend-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder="Policy violation, fraud investigation..."
              className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
            />
          </div>
        )}
      </ConfirmModal>

      {/* ============ SELLER DETAIL MODAL ============ */}
      <Modal
        open={detail.open}
        onClose={closeDetail}
        title={
          detail.data?.seller?.name ||
          detail.seller?.name ||
          "Seller details"
        }
        subtitle={detail.data?.seller?.email || detail.seller?.email || ""}
        maxWidth="max-w-4xl"
        footer={
          <>
            <button type="button" onClick={closeDetail} className={secondaryButton}>
              Close
            </button>
            {detail.seller && !detail.loading && (
              <>
                {normalizeSellerStatus(detail.seller) !== "approved" && (
                  <button
                    type="button"
                    onClick={() => askAction("approve", detail.seller)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1D7A4C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0F6530]"
                  >
                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                    Approve seller
                  </button>
                )}
                {detail.data?.seller?.sellerSuspended ? (
                  <button
                    type="button"
                    onClick={() => askAction("reinstate", detail.seller)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                  >
                    <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
                    Reinstate
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => askAction("suspend", detail.seller)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                  >
                    <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                )}
              </>
            )}
          </>
        }
      >
        {detail.loading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-[#5C6B65]">
            <Spinner />
            Loading seller details, listings and sales...
          </div>
        ) : detail.error ? (
          <ErrorBanner
            message={detail.error}
            onRetry={() => detail.seller && openDetail(detail.seller)}
          />
        ) : detail.data ? (
          <div className="space-y-6">
            {/* STATUS STRIP */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                  STATUS_STYLES[detail.data.seller.sellerStatus] ||
                  STATUS_STYLES.pending
                }`}
              >
                Seller: {normalizeSellerStatus(detail.data.seller)}
              </span>
              {detail.data.seller.sellerSuspended && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-100">
                  <Ban aria-hidden="true" className="h-3 w-3" />
                  Suspended
                </span>
              )}
              {detail.data.seller.banned && (
                <span className="inline-flex rounded-full bg-[#14201C] px-3 py-1 text-xs font-bold text-white">
                  Account banned
                </span>
              )}
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  detail.data.seller.premium
                    ? "bg-[#FFF9E8] text-[#AD661C]"
                    : "bg-[#F7F4EE] text-[#5C6B65]"
                }`}
              >
                {detail.data.seller.premium ? "Premium plan" : "Free plan"}
              </span>
            </div>

            {/* PROFILE + STATS */}
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoItem label="Seller ID">
                <span className="font-mono text-xs">{detail.data.seller.id}</span>
              </InfoItem>
              <InfoItem label="Applied">
                {formatDate(detail.data.seller.sellerAppliedAt)}
              </InfoItem>
              <InfoItem label="Approved">
                {formatDate(detail.data.seller.sellerApprovedAt)}
              </InfoItem>
              <InfoItem label="Listings">
                {detail.data.stats.listingsCount} total ·{" "}
                {detail.data.stats.approvedListingsCount} approved
              </InfoItem>
              <InfoItem label="Orders received">
                {detail.data.stats.ordersCount} total ·{" "}
                {detail.data.stats.salesCount} accepted
              </InfoItem>
              <InfoItem label="Sales total">
                {formatTaka(detail.data.stats.salesTotal || 0)}
              </InfoItem>
              {detail.data.seller.sellerSuspensionReason && (
                <InfoItem label="Suspension reason">
                  {detail.data.seller.sellerSuspensionReason}
                </InfoItem>
              )}
              {detail.data.seller.sellerSuspendedAt && (
                <InfoItem label="Suspended at">
                  {formatDateTime(detail.data.seller.sellerSuspendedAt)}
                </InfoItem>
              )}
            </div>

            {/* APPLICATION */}
            {detail.data.application && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                  Seller application
                </h3>
                <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                        STATUS_STYLES[detail.data.application.status] ||
                        STATUS_STYLES.pending
                      }`}
                    >
                      {detail.data.application.status}
                    </span>
                    <span className="text-xs text-[#8A9691]">
                      Submitted {formatDate(detail.data.application.createdAt)}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoItem label="Business name">
                      {detail.data.application.businessName || "—"}
                    </InfoItem>
                    <InfoItem label="Document uploaded">
                      {detail.data.application.documentUrl ? (
                        <a
                          href={detail.data.application.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#15493A] hover:underline"
                        >
                          View NID / document
                          <ExternalLink aria-hidden="true" className="h-3 w-3" />
                        </a>
                      ) : (
                        "—"
                      )}
                    </InfoItem>
                    {detail.data.application.businessDescription && (
                      <div className="sm:col-span-2">
                        <InfoItem label="Business description">
                          <span className="whitespace-pre-line font-medium text-[#5C6B65]">
                            {detail.data.application.businessDescription}
                          </span>
                        </InfoItem>
                      </div>
                    )}
                    {detail.data.application.documentUrl && (
                      <div className="sm:col-span-2">
                        <a
                          href={detail.data.application.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block h-24 w-36 overflow-hidden rounded-lg border border-[#E3DCD0] bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={detail.data.application.documentUrl}
                            alt="Submitted NID or business document"
                            className="h-full w-full object-cover"
                          />
                        </a>
                        {detail.data.application.documentName && (
                          <p className="mt-1 truncate text-[11px] text-[#8A9691]">
                            {detail.data.application.documentName}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {detail.data.application.note && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#5C6B65]">
                      {detail.data.application.note}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* LISTINGS */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                  Listings ({detail.listings.length})
                </h3>
                <a
                  href={`/dashboard/admin/menu-items?search=${encodeURIComponent(
                    detail.data.seller.email || "",
                  )}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#15493A] hover:underline"
                >
                  Open in Manage Listings
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              </div>

              {detail.listings.length === 0 ? (
                <p className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm text-[#8A9691]">
                  This seller has not created any listings yet.
                </p>
              ) : (
                <div className="overflow-hidden rounded-xl border border-[#EFEBE3]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead className="bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                        <tr>
                          <th className="px-4 py-3 font-bold">Listing</th>
                          <th className="px-4 py-3 font-bold">Price</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold">Featured</th>
                          <th className="px-4 py-3 font-bold">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEBE3]">
                        {detail.listings.map((listing) => (
                          <tr key={listing._id}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                {listing.imageUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={listing.imageUrl}
                                    alt={listing.name || "listing"}
                                    className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-[#E3DCD0]"
                                  />
                                ) : (
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#F7F4EE] text-[#15493A]">
                                    <Store aria-hidden="true" className="h-4 w-4" />
                                  </span>
                                )}
                                <span className="font-semibold text-[#14201C]">
                                  {listing.name || listing.title || "Untitled"}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#14201C]">
                              {formatTaka(listing.price)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                                  LISTING_STATUS_STYLES[listing.status] ||
                                  LISTING_STATUS_STYLES.inactive
                                }`}
                              >
                                {listing.status || "approved"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-[#5C6B65]">
                              {listing.isFeatured ? "Yes" : "No"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-[#5C6B65]">
                              {formatDate(listing.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* SALES / ORDERS */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                Sales / orders received ({detail.sales.length})
              </h3>
              {detail.sales.length === 0 ? (
                <p className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm text-[#8A9691]">
                  No orders have been placed for this seller yet.
                </p>
              ) : (
                <div className="overflow-hidden rounded-xl border border-[#EFEBE3]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                        <tr>
                          <th className="px-4 py-3 font-bold">Listing</th>
                          <th className="px-4 py-3 font-bold">Buyer</th>
                          <th className="px-4 py-3 font-bold">Amount</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold">Payment</th>
                          <th className="px-4 py-3 font-bold">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFEBE3]">
                        {detail.sales.map((sale) => (
                          <tr key={sale._id}>
                            <td className="px-4 py-3 font-semibold text-[#14201C]">
                              {sale.listingTitle || "Listing"}
                            </td>
                            <td className="px-4 py-3 text-[#5C6B65]">
                              {sale.buyerName || sale.buyerEmail || "—"}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#14201C]">
                              {formatTaka(sale.amount)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                                  ORDER_STATUS_STYLES[sale.status] ||
                                  ORDER_STATUS_STYLES.pending
                                }`}
                              >
                                {sale.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs capitalize text-[#5C6B65]">
                              {sale.paymentStatus}
                              {sale.refundStatus !== "none"
                                ? ` · refund ${sale.refundStatus}`
                                : ""}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-[#5C6B65]">
                              {formatDate(sale.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-sm text-[#8A9691]">
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            Nothing to display.
          </p>
        )}
      </Modal>
    </div>
  );
};

export default ManageSellersPage;
