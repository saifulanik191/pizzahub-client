"use client";

// ============================================================
// ADMIN — MANAGE ORDERS (Phase 08)
// GET   /admin/orders?search=&status=&paymentStatus=&refundStatus=&sort=
// GET   /admin/orders/:id
// PATCH /admin/orders/:id/refund   { action: "approve" | "reject", note? }
// Summary numbers are aggregated by the backend over all orders.
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Ban,
  Check,
  Clock,
  Eye,
  Mail,
  RotateCcw,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";

import StatCard from "../../StatCard";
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

const ORDER_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  delivered: "bg-teal-50 text-teal-700 ring-teal-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const PAYMENT_STATUS_STYLES = {
  unpaid: "bg-slate-100 text-slate-600 ring-slate-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  refunded: "bg-sky-50 text-sky-700 ring-sky-100",
  failed: "bg-rose-50 text-rose-700 ring-rose-100",
};

const REFUND_STATUS_STYLES = {
  none: "bg-[#F7F4EE] text-[#5C6B65] ring-[#E3DCD0]",
  requested: "bg-amber-50 text-amber-700 ring-amber-100",
  approved: "bg-sky-50 text-sky-700 ring-sky-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
};

const REFUND_LABELS = {
  none: "No refund",
  requested: "Refund requested",
  approved: "Refund approved",
  rejected: "Refund rejected",
};

const emptyDetail = {
  open: false,
  loading: false,
  error: "",
  orderId: null,
  data: null,
};

const ManageOrdersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [refundStatus, setRefundStatus] = useState("");
  const [sort, setSort] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (refundStatus) params.set("refundStatus", refundStatus);
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, status, paymentStatus, refundStatus, sort]);

  const { data, loading, error, reload } = useAdminData(
    `/admin/orders${query}`,
    { enabled },
  );
  const orders = Array.isArray(data?.orders) ? data.orders : [];
  const summary = data?.summary || null;

  const [detail, setDetail] = useState(emptyDetail);
  const [refundNote, setRefundNote] = useState("");

  // Refund confirmation: { action: "approve" | "reject", order, note }
  const [refundConfirm, setRefundConfirm] = useState({
    open: false,
    action: "",
    order: null,
    note: "",
    loading: false,
  });

  const loadDetail = async (orderId) => {
    setDetail((prev) => ({
      ...prev,
      open: true,
      loading: true,
      error: "",
      orderId,
      data: prev.orderId === orderId ? prev.data : null,
    }));
    try {
      const result = await adminFetch(`/admin/orders/${orderId}`);
      setDetail((prev) =>
        prev.open && prev.orderId === orderId
          ? { ...prev, loading: false, data: result }
          : prev,
      );
    } catch (err) {
      setDetail((prev) =>
        prev.open && prev.orderId === orderId
          ? {
              ...prev,
              loading: false,
              error: err.message || "Failed to load order details.",
            }
          : prev,
      );
    }
  };

  const openDetail = (order) => {
    setRefundNote("");
    loadDetail(order._id);
  };

  const closeDetail = () =>
    setDetail((prev) => ({ ...emptyDetail, open: false, orderId: prev.orderId }));

  const askRefund = (action) => {
    const order = detail.data?.order;
    if (!order) return;
    setRefundConfirm({
      open: true,
      action,
      order,
      note: refundNote.trim(),
      loading: false,
    });
  };

  const closeRefundConfirm = () => {
    if (refundConfirm.loading) return;
    setRefundConfirm({ open: false, action: "", order: null, note: "", loading: false });
  };

  const handleRefundConfirm = async () => {
    if (!refundConfirm.order || refundConfirm.loading) return;
    const { action, order, note } = refundConfirm;
    setRefundConfirm((prev) => ({ ...prev, loading: true }));
    const toastId = toast.loading(
      action === "approve" ? "Approving refund..." : "Rejecting refund...",
    );

    try {
      const result = await adminFetch(`/admin/orders/${order._id}/refund`, {
        method: "PATCH",
        body: { action, note },
      });
      toast.success(
        result?.message ||
          (action === "approve" ? "Refund approved." : "Refund rejected."),
        { id: toastId },
      );
      setRefundConfirm({
        open: false,
        action: "",
        order: null,
        note: "",
        loading: false,
      });
      setRefundNote("");
      reload();
      loadDetail(order._id);
    } catch (err) {
      console.error("Refund handling failed:", err);
      toast.error(err.message || "Could not update refund request.", {
        id: toastId,
      });
      setRefundConfirm((prev) => ({ ...prev, loading: false }));
    }
  };

  const hasFilters = Boolean(
    search || status || paymentStatus || refundStatus || sort,
  );

  const order = detail.data?.order;

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Orders"
        description="View every marketplace order, filter by status or payment state, and handle buyer refund requests."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <ShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
          {loading
            ? "Loading..."
            : `Showing ${orders.length} ${orders.length === 1 ? "order" : "orders"}`}
        </span>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {/* BACKEND-AGGREGATED ORDER SUMMARY */}
      <div className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ShoppingBag}
          label="Total Orders"
          value={summary ? summary.totalOrders : "—"}
          hint={
            summary
              ? `${summary.pendingOrders} pending · ${summary.acceptedOrders} accepted`
              : "Loading..."
          }
          tone="dark"
        />
        <StatCard
          icon={Wallet}
          label="Order Revenue"
          value={summary ? formatTaka(summary.totalRevenue) : "—"}
          hint="Confirmed, shipped or delivered orders excl. refunded/failed"
          tone="green"
        />
        <StatCard
          icon={RotateCcw}
          label="Refund Requests"
          value={summary ? summary.refundRequests : "—"}
          hint="Awaiting admin decision"
          tone="amber"
        />
        <StatCard
          icon={Ban}
          label="Refunded Amount"
          value={summary ? formatTaka(summary.refundedAmount) : "—"}
          hint="Approved refunds"
          tone="red"
        />
      </div>

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search listing, buyer, seller, address, refund reason or order id..."
        />

        <FilterSelect value={status} onChange={setStatus} label="Filter by order status">
          <option value="">All order statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="accepted">Accepted</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </FilterSelect>

        <FilterSelect
          value={paymentStatus}
          onChange={setPaymentStatus}
          label="Filter by payment status"
        >
          <option value="">Any payment status</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
          <option value="failed">Failed</option>
        </FilterSelect>

        <FilterSelect
          value={refundStatus}
          onChange={setRefundStatus}
          label="Filter by refund status"
        >
          <option value="">Any refund state</option>
          <option value="requested">Refund requested</option>
          <option value="approved">Refund approved</option>
          <option value="rejected">Refund rejected</option>
          <option value="none">No refund</option>
        </FilterSelect>

        <FilterSelect value={sort} onChange={setSort} label="Sort orders">
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="updated">Recently updated</option>
          <option value="amount_desc">Amount: high to low</option>
          <option value="amount_asc">Amount: low to high</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={8} />
      ) : !error && orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Orders appear here as soon as buyers check out listings."
          }
        />
      ) : orders.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-4 py-4 font-bold">Order</th>
                  <th className="px-4 py-4 font-bold">Buyer</th>
                  <th className="px-4 py-4 font-bold">Seller</th>
                  <th className="px-4 py-4 font-bold">Amount</th>
                  <th className="px-4 py-4 font-bold">Status</th>
                  <th className="px-4 py-4 font-bold">Payment</th>
                  <th className="px-4 py-4 font-bold">Refund</th>
                  <th className="px-4 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {orders.map((row) => {
                  const refundState = row.refundStatus || "none";
                  return (
                    <tr key={row._id} className="align-top">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {row.listingImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={row.listingImage}
                              alt={row.listingTitle || "listing"}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-[#E3DCD0]"
                            />
                          ) : (
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F7F4EE] text-[#15493A]">
                              <ShoppingBag aria-hidden="true" className="h-5 w-5" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p
                              className="max-w-[140px] truncate font-bold text-[#14201C]"
                              title={row.listingTitle || "Listing"}
                            >
                              {row.listingTitle || "Listing"}
                            </p>
                            <p
                              className="mt-0.5 whitespace-nowrap font-mono text-[10px] text-[#8A9691]"
                              title={`Order #${row._id}`}
                            >
                              #{row._id.slice(-8)} · {formatDate(row.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p
                          className="max-w-[120px] truncate font-semibold text-[#14201C]"
                          title={row.buyerName || "Buyer"}
                        >
                          {row.buyerName || "Buyer"}
                        </p>
                        <p
                          className="mt-0.5 max-w-[120px] truncate text-xs text-[#5C6B65]"
                          title={row.buyerEmail || ""}
                        >
                          {row.buyerEmail || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p
                          className="max-w-[120px] truncate font-semibold text-[#14201C]"
                          title={row.sellerName || "Seller"}
                        >
                          {row.sellerName || "Seller"}
                        </p>
                        <p
                          className="mt-0.5 max-w-[120px] truncate text-xs text-[#5C6B65]"
                          title={row.sellerEmail || ""}
                        >
                          {row.sellerEmail || "—"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-bold text-[#14201C]">
                        {formatTaka(row.amount)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                            ORDER_STATUS_STYLES[row.status] ||
                            ORDER_STATUS_STYLES.pending
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                            PAYMENT_STATUS_STYLES[row.paymentStatus] ||
                            PAYMENT_STATUS_STYLES.unpaid
                          }`}
                        >
                          {row.paymentStatus}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                            REFUND_STATUS_STYLES[refundState] ||
                            REFUND_STATUS_STYLES.none
                          }`}
                        >
                          {refundState === "requested" && (
                            <Clock aria-hidden="true" className="h-3 w-3" />
                          )}
                          {REFUND_LABELS[refundState] || refundState}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openDetail(row)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                              refundState === "requested"
                                ? "bg-[#15493A] text-white hover:bg-[#103A2F]"
                                : "border border-[#E3DCD0] bg-white text-[#5C6B65] hover:border-[#15493A] hover:text-[#15493A]"
                            }`}
                          >
                            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                            {refundState === "requested"
                              ? "Handle refund"
                              : "View details"}
                          </button>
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

      {/* ============ ORDER DETAILS MODAL ============ */}
      <Modal
        open={detail.open}
        onClose={closeDetail}
        title={order?.listingTitle || "Order details"}
        subtitle={
          detail.orderId ? `Order #${detail.orderId}` : "Loading..."
        }
        maxWidth="max-w-3xl"
        footer={
          <>
            <button type="button" onClick={closeDetail} className={secondaryButton}>
              Close
            </button>
            {order && order.refundStatus === "requested" && (
              <>
                <button
                  type="button"
                  onClick={() => askRefund("reject")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                >
                  <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                  Reject refund
                </button>
                <button
                  type="button"
                  onClick={() => askRefund("approve")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                >
                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                  Approve refund
                </button>
              </>
            )}
          </>
        }
      >
        {detail.loading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-[#5C6B65]">
            <Spinner />
            Loading order details...
          </div>
        ) : detail.error ? (
          <ErrorBanner
            message={detail.error}
            onRetry={() => detail.orderId && loadDetail(detail.orderId)}
          />
        ) : detail.data?.order ? (
          <div className="space-y-6">
            {/* STATUS STRIP */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                  ORDER_STATUS_STYLES[detail.data.order.status] ||
                  ORDER_STATUS_STYLES.pending
                }`}
              >
                Order: {detail.data.order.status}
              </span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                  PAYMENT_STATUS_STYLES[detail.data.order.paymentStatus] ||
                  PAYMENT_STATUS_STYLES.unpaid
                }`}
              >
                Payment: {detail.data.order.paymentStatus}
              </span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                  REFUND_STATUS_STYLES[detail.data.order.refundStatus] ||
                  REFUND_STATUS_STYLES.none
                }`}
              >
                {REFUND_LABELS[detail.data.order.refundStatus] || "No refund"}
              </span>
            </div>

            {/* MONEY + ORDER FACTS */}
            <div className="grid gap-3 sm:grid-cols-3">
              <InfoItem label="Order total">
                {formatTaka(detail.data.order.amount)}
              </InfoItem>
              <InfoItem label="Unit price × quantity">
                {formatTaka(detail.data.order.unitPrice)} ×{" "}
                {detail.data.order.quantity}
              </InfoItem>
              <InfoItem label="Placed">
                {formatDateTime(detail.data.order.createdAt)}
              </InfoItem>
              <InfoItem label="Last updated">
                {formatDateTime(detail.data.order.updatedAt)}
              </InfoItem>
              <InfoItem label="Delivery date">
                {detail.data.order.deliveryDate || "—"}
              </InfoItem>
              <InfoItem label="Listing ID">
                <span className="font-mono text-xs">
                  {detail.data.order.listingId || "—"}
                </span>
              </InfoItem>
            </div>

            {/* SHIPPING */}
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                <Truck aria-hidden="true" className="h-3.5 w-3.5" />
                Shipping address
              </h3>
              <p className="whitespace-pre-line rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm leading-6 text-[#14201C]">
                {detail.data.order.shippingAddress || "No address provided."}
              </p>
              {detail.data.order.message && (
                <p className="mt-2 rounded-xl border border-[#EFEBE3] bg-white px-4 py-3 text-sm leading-6 text-[#5C6B65]">
                  <span className="font-bold text-[#14201C]">Buyer note: </span>
                  {detail.data.order.message}
                </p>
              )}
            </div>

            {/* BUYER / SELLER */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                  Buyer
                </p>
                <p className="mt-1 font-bold text-[#14201C]">
                  {detail.data.order.buyerName ||
                    detail.data.buyer?.name ||
                    "Buyer"}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C6B65]">
                  <Mail aria-hidden="true" className="h-3 w-3" />
                  {detail.data.order.buyerEmail ||
                    detail.data.buyer?.email ||
                    "—"}
                </p>
                {detail.data.buyer && (
                  <p className="mt-2 text-[11px] text-[#8A9691]">
                    Account: {detail.data.buyer.role}
                    {detail.data.buyer.banned ? " · banned" : ""}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A9691]">
                  Seller
                </p>
                <p className="mt-1 font-bold text-[#14201C]">
                  {detail.data.order.sellerName ||
                    detail.data.seller?.name ||
                    "Seller"}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5C6B65]">
                  <Mail aria-hidden="true" className="h-3 w-3" />
                  {detail.data.order.sellerEmail ||
                    detail.data.seller?.email ||
                    "—"}
                </p>
                {detail.data.seller && (
                  <p className="mt-2 text-[11px] text-[#8A9691]">
                    Account: {detail.data.seller.role}
                    {detail.data.seller.banned ? " · banned" : ""}
                  </p>
                )}
              </div>
            </div>

            {/* REFUND SECTION */}
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5C6B65]">
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                Refund
              </h3>

              {detail.data.order.refundStatus === "none" ? (
                <p className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] px-4 py-3 text-sm text-[#8A9691]">
                  No refund has been requested for this order.
                </p>
              ) : (
                <div className="space-y-3 rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <InfoItem label="Refund reason">
                      {detail.data.order.refundReason || "—"}
                    </InfoItem>
                    <InfoItem label="Requested at">
                      {formatDateTime(detail.data.order.refundRequestedAt)}
                    </InfoItem>
                    <InfoItem label="Handled at">
                      {formatDateTime(detail.data.order.refundHandledAt)}
                    </InfoItem>
                    {detail.data.order.refundAmount > 0 && (
                      <InfoItem label="Refund amount">
                        {formatTaka(detail.data.order.refundAmount)}
                      </InfoItem>
                    )}
                    {detail.data.order.refundNote && (
                      <InfoItem label="Admin note">
                        {detail.data.order.refundNote}
                      </InfoItem>
                    )}
                    {detail.data.order.refundedAt && (
                      <InfoItem label="Refunded at">
                        {formatDateTime(detail.data.order.refundedAt)}
                      </InfoItem>
                    )}
                  </div>

                  {detail.data.order.refundStatus === "requested" && (
                    <div>
                      <label
                        htmlFor="refund-note"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                      >
                        Refund decision note (optional, saved with your decision)
                      </label>
                      <textarea
                        id="refund-note"
                        value={refundNote}
                        onChange={(event) => setRefundNote(event.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="Explain the decision for the audit trail..."
                        className="w-full rounded-xl border border-[#E3DCD0] bg-white px-4 py-3 text-sm text-[#14201C] outline-none transition placeholder:text-[#8A9691] focus:border-[#15493A]"
                      />
                      <p className="mt-1.5 text-xs text-[#8A9691]">
                        Use the Approve refund or Reject refund buttons below
                        to submit. Approving marks the order payment as
                        refunded.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ============ REFUND CONFIRMATION MODAL ============ */}
      <ConfirmModal
        open={refundConfirm.open}
        title={
          refundConfirm.action === "approve"
            ? "Approve this refund request?"
            : "Reject this refund request?"
        }
        message={
          refundConfirm.action === "approve"
            ? `The order payment will be marked refunded and ${formatTaka(
                refundConfirm.order?.amount || 0,
              )} recorded as the refund amount. Revenue totals exclude refunded orders.`
            : "The refund request will be marked rejected and the order keeps its current payment status."
        }
        confirmLabel={
          refundConfirm.action === "approve"
            ? "Approve refund"
            : "Reject refund"
        }
        tone={refundConfirm.action === "reject" ? "danger" : "primary"}
        loading={refundConfirm.loading}
        onCancel={closeRefundConfirm}
        onConfirm={handleRefundConfirm}
      >
        {refundConfirm.order && (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoItem label="Order">
              {refundConfirm.order.listingTitle || "Listing"}
            </InfoItem>
            <InfoItem label="Amount">
              {formatTaka(refundConfirm.order.amount)}
            </InfoItem>
            <InfoItem label="Buyer reason">
              {refundConfirm.order.refundReason || "—"}
            </InfoItem>
            <InfoItem label="Admin note">
              {refundConfirm.note || "No note"}
            </InfoItem>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
};

export default ManageOrdersPage;
