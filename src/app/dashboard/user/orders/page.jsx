"use client";

// ============================================================
// BUYER DASHBOARD — MY ORDERS  (/dashboard/user/orders)
// GET  /orders/mine            (owner-scoped list)
// POST /orders/:id/cancel      (pending orders only)
// Shows: Order ID, Listing title, Amount, Payment status,
// Order status and an Order details link.
// ============================================================

import { useMemo, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ClipboardList,
  LayoutGrid,
  Loader2,
  PackageOpen,
  ShoppingBag,
  Tag,
  XCircle,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  buyerFetch,
  formatDate,
  shortOrderId,
  useBuyerData,
} from "@/app/lib/buyer";
import { formatTaka } from "@/app/lib/currency";
import {
  BuyerErrorState,
  BuyerLoading,
  BuyerPageHeader,
  StatusBadge,
} from "@/app/components/buyer/BuyerUI";
import {
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  tableCardClass,
} from "@/app/components/admin/AdminUI";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "accepted", label: "Accepted" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const BuyerOrdersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const { data, loading, error, reload, setData } = useBuyerData(
    "/orders/mine",
    { enabled },
  );

  const [filter, setFilter] = useState("all");
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState({
    open: false,
    order: null,
    loading: false,
  });

  const orders = useMemo(
    () => (Array.isArray(data) ? data : []),
    [data],
  );

  const counts = useMemo(() => {
    const initial = {
      all: orders.length,
      pending: 0,
      accepted: 0,
      delivered: 0,
      rejected: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      const status = order.status || "pending";
      if (initial[status] !== undefined) initial[status] += 1;
    }
    return initial;
  }, [orders]);

  const visibleOrders = useMemo(
    () =>
      filter === "all"
        ? orders
        : orders.filter((order) => (order.status || "pending") === filter),
    [orders, filter],
  );

  const askCancel = (order) =>
    setCancelling({ open: true, order, loading: false });

  const closeCancel = () => {
    if (cancelling.loading) return;
    setCancelling({ open: false, order: null, loading: false });
  };

  const handleCancel = async () => {
    if (!cancelling.order || cancelling.loading) return;
    const orderId = cancelling.order._id;
    setCancelling((prev) => ({ ...prev, loading: true }));
    setActionError("");
    const toastId = toast.loading("Cancelling order...");

    try {
      await buyerFetch(`/orders/${orderId}/cancel`, { method: "POST" });

      setData((prev) =>
        Array.isArray(prev)
          ? prev.map((row) =>
              row._id === orderId
                ? { ...row, status: "cancelled" }
                : row,
            )
          : prev,
      );

      toast.success("Order cancelled.", { id: toastId });
      setCancelling({ open: false, order: null, loading: false });
    } catch (err) {
      toast.error(err.message || "Could not cancel the order.", {
        id: toastId,
      });
      setActionError(err.message || "Could not cancel the order.");
      setCancelling((prev) => ({ ...prev, loading: false }));
    }
  };

  if (isPending || loading) {
    return <BuyerLoading label="Loading your orders..." />;
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      <BuyerPageHeader
        title="My Orders"
        description="Track every order from pending to delivered, open its details, confirm delivery, leave a review and download receipts."
      >
        <Link
          href="/dashboard/user/menu"
          className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
        >
          <ShoppingBag className="h-4 w-4" />
          Start Shopping
        </Link>
      </BuyerPageHeader>

      <ErrorBanner message={actionError} onRetry={() => setActionError("")} />

      {error ? (
        <BuyerErrorState
          title="We couldn't load your orders"
          message={error}
          onRetry={reload}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="Browse listings and place your first order — it will appear here right away with its status and details."
        >
          <Link
            href="/dashboard/user/menu"
            className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            <LayoutGrid className="h-4 w-4" />
            Browse Listings
          </Link>
        </EmptyState>
      ) : (
        <>
          {/* ============ STATUS FILTER TABS ============ */}
          <div
            role="tablist"
            aria-label="Filter orders by status"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((option) => {
              const isActive = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(option.value)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.06em] transition ${
                    isActive
                      ? "bg-[#15493A] text-white shadow-sm"
                      : "border border-[#E3DCD0] bg-white text-[#5C6B65] hover:border-[#15493A] hover:text-[#15493A]"
                  }`}
                >
                  {option.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F7F4EE] text-[#5C6B65]"
                    }`}
                  >
                    {counts[option.value] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ============ ORDERS TABLE ============ */}
          {visibleOrders.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={PackageOpen}
                title={`No ${filter} orders`}
                description="Try a different status filter to see your other orders."
              >
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#15493A] transition hover:border-[#15493A]"
                >
                  Show all orders
                </button>
              </EmptyState>
            </div>
          ) : (
            <div className={`${tableCardClass} mt-6`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead className="bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                    <tr>
                      <th className="px-4 py-3 font-bold">Order ID</th>
                      <th className="px-4 py-3 font-bold">Listing</th>
                      <th className="px-4 py-3 font-bold">Amount</th>
                      <th className="px-4 py-3 font-bold">Payment</th>
                      <th className="px-4 py-3 font-bold">Order status</th>
                      <th className="px-4 py-3 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEBE3]">
                    {visibleOrders.map((order) => {
                      const status = order.status || "pending";
                      return (
                        <tr key={order._id} className="align-middle">
                          <td className="px-4 py-3">
                            <Link
                              href={`/dashboard/user/orders/${order._id}`}
                              title={order._id}
                              className="font-mono text-xs font-bold text-[#15493A] hover:underline"
                            >
                              {shortOrderId(order._id)}
                            </Link>
                            <p className="mt-0.5 text-xs text-[#8A9691]">
                              {formatDate(order.createdAt)}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F7F4EE]">
                                {order.listingImage ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={order.listingImage}
                                    alt={order.listingTitle || "Listing"}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center">
                                    <Tag className="h-5 w-5 text-[#15493A]/50" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="max-w-[260px] truncate font-bold text-[#14201C]">
                                  {order.listingTitle || "Listing"}
                                </p>
                                <p className="mt-0.5 text-xs text-[#8A9691]">
                                  Qty {order.quantity || 1} ·{" "}
                                  {order.sellerName ||
                                    order.sellerEmail ||
                                    "Seller"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3 font-extrabold text-[#15493A]">
                            {formatTaka(order.amount ?? order.total)}
                          </td>

                          <td className="px-4 py-3">
                            <StatusBadge
                              status={order.paymentStatus || "unpaid"}
                              kind="payment"
                            />
                          </td>

                          <td className="px-4 py-3">
                            <StatusBadge status={status} />
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {status === "pending" && (
                                <button
                                  type="button"
                                  onClick={() => askCancel(order)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DCD0] px-3.5 py-1.5 text-xs font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Cancel
                                </button>
                              )}
                              <Link
                                href={`/dashboard/user/orders/${order._id}`}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#15493A] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#103A2F]"
                              >
                                Order details
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={cancelling.open}
        title="Cancel this order?"
        message={
          cancelling.order
            ? `This will cancel your order for "${
                cancelling.order.listingTitle || "this listing"
              }". Cancelled orders can't be restored.`
            : ""
        }
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        loading={cancelling.loading}
        onConfirm={handleCancel}
        onCancel={closeCancel}
      />

      {cancelling.loading && (
        <span className="sr-only" role="status">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cancelling order...
        </span>
      )}
    </div>
  );
};

export default BuyerOrdersPage;
