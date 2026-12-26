"use client";

//
// API: GET  /orders/vendor/:email  (nijer order list — ownership check)
//      PUT  /orders/:id            (status: accepted / rejected — shudhu
//                                   PENDING order, ekbar, nijer order)
// Doc: customer er delivery date / address / message dekhabe, status
// badge: pending / accepted / rejected / cancelled.
// ============================================================

import React, { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  ShoppingBag,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Tag,
  Mail,
  Truck,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { formatTaka } from "@/app/lib/currency";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ STATUS BADGE STYLE (order status onujayi rong) ============
const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  delivered: "bg-teal-50 text-teal-700 ring-teal-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const STATUS_ICONS = {
  pending: Clock,
  confirmed: CheckCircle2,
  accepted: CheckCircle2,
  shipped: Truck,
  delivered: CheckCircle2,
  rejected: XCircle,
  cancelled: XCircle,
};

const STATUS_NOTES = {
  confirmed: "Paid — ready to ship",
  accepted: "You accepted this",
  shipped: "Waiting for buyer to confirm delivery",
  delivered: "Buyer confirmed delivery",
  rejected: "You rejected this",
  cancelled: "Buyer cancelled this",
};

const VendorOrdersPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null); // jeita update hocche

  // ============ ORDER LIST FETCH ============
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const res = await fetch(`${SERVER_URL}/orders/vendor/${user.email}`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch orders");

        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Vendor Orders Fetch Error:", err);

        if (err instanceof TypeError || String(err.message).includes("fetch")) {
          setError("Server not connected");
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    if (isPending) return;
    if (!user) return;

    fetchOrders();
  }, [user, isPending]);

  // ============ STATUS COUNT (summary chips) ============
  const counts = useMemo(
    () => ({
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed" || o.status === "accepted").length,
      shipped: orders.filter((o) => o.status === "shipped").length,
      delivered: orders.filter((o) => o.status === "delivered").length,
    }),
    [orders],
  );

  // ============ ACCEPT / REJECT FUNCTION ============
  const handleStatus = async (order, status) => {
    setUpdatingId(order._id);
    const toastId = toast.loading(
      status === "shipped"
        ? "Marking order as shipped..."
        : status === "accepted"
          ? "Accepting order..."
          : "Rejecting order...",
    );

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(`${SERVER_URL}/orders/${order._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update order");

      // List e oi order er status update (refetch lagbe na)
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? { ...o, status } : o)),
      );

      toast.success(
        status === "shipped"
          ? "Order marked as shipped. The buyer has been notified."
          : status === "accepted"
            ? `Order accepted — ${order.customerName || order.customerEmail} has been notified.`
            : "Order rejected.",
        { id: toastId },
      );
    } catch (err) {
      console.error("Order Update Error:", err);

      if (err instanceof TypeError || String(err.message).includes("fetch")) {
        toast.error(
          "Can't reach the server — run 'node index.js' in bechakena-server.",
          { id: toastId },
        );
      } else {
        toast.error(err.message || "Something went wrong", { id: toastId });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER ============ */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#15493A]">Seller Hub</p>

        <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
          Buyer Orders
        </h1>

        <p className="mt-2 max-w-2xl text-[#5C6B65]">
          Paid orders appear here after Stripe verification. Ship confirmed orders and track delivery.
        </p>
      </div>

      {/* ============ SUMMARY CHIPS ============ */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
          <p className="text-sm font-semibold text-[#5C6B65]">Pending</p>
          <p className="mt-2 text-3xl font-extrabold text-[#AD661C]">
            {counts.pending}
          </p>
          <p className="mt-1 text-xs text-[#8A9691]">Awaiting payment</p>
        </div>

        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
          <p className="text-sm font-semibold text-[#5C6B65]">Confirmed</p>
          <p className="mt-2 text-3xl font-extrabold text-[#1D7A4C]">
            {counts.confirmed}
          </p>
          <p className="mt-1 text-xs text-[#8A9691]">Paid — ready to ship</p>
        </div>

        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
          <p className="text-sm font-semibold text-[#5C6B65]">Shipped</p>
          <p className="mt-2 text-3xl font-extrabold text-indigo-600">
            {counts.shipped}
          </p>
          <p className="mt-1 text-xs text-[#8A9691]">On the way to buyer</p>
        </div>

        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
          <p className="text-sm font-semibold text-[#5C6B65]">Delivered</p>
          <p className="mt-2 text-3xl font-extrabold text-teal-700">
            {counts.delivered}
          </p>
          <p className="mt-1 text-xs text-[#8A9691]">Confirmed by buyer</p>
        </div>
      </div>

      {/* ============ ORDERS CARD ============ */}
      <div className="mt-8 rounded-2xl border border-[#E3DCD0] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#F7F4EE] text-[#14201C]">
            <ShoppingBag className="h-5 w-5" />
          </span>

          <div>
            <h2 className="text-lg font-bold text-[#14201C]">
              Incoming Orders
            </h2>
            <p className="text-sm text-[#5C6B65]">
              Confirm the order or cancel the order
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-[#EFEBE3]" />

        {/* ============ LOADING ============ */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#15493A]" />
            <p className="mt-3 text-sm text-[#5C6B65]">Loading orders...</p>
          </div>
        )}

        {/* ============ ERROR ============ */}
        {!loading && error && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
              <AlertCircle className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#14201C]">Orders not found</h3>

            <p className="mt-2 max-w-sm text-sm text-[#5C6B65]">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
            >
              Reload
            </button>
          </div>
        )}

        {/* ============ EMPTY STATE ============ */}
        {!loading && !error && orders.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[#EEF5F2] text-[#15493A]">
              <ShoppingBag className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#14201C]">No order yet</h3>
          </div>
        )}

        {/* ============ ORDER LIST ============ */}
        {!loading && !error && orders.length > 0 && (
          <ul className="divide-y divide-[#EFEBE3]">
            {orders.map((order) => {
              const status = order.status || "pending";
              const badgeStyle = STATUS_STYLES[status] || STATUS_STYLES.pending;
              const StatusIcon = STATUS_ICONS[status] || Clock;

              return (
                <li
                  key={order._id}
                  className="flex flex-wrap items-center gap-4 py-4"
                >
                  {/* Thumbnail */}
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F7F4EE]">
                    {order.itemImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={order.itemImage}
                        alt={order.itemName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Tag className="h-6 w-6 text-[#15493A]/50" />
                      </div>
                    )}
                  </div>

                  {/* Order info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="truncate font-bold text-[#14201C]">
                        {order.itemName}
                      </h3>

                      <span className="text-sm font-semibold text-[#5C6B65]">
                        × {order.quantity || 1}
                      </span>

                      <span className="text-sm font-extrabold text-[#15493A]">
                        {formatTaka(order.total)}
                      </span>
                    </div>

                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8A9691]">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {order.customerName || order.customerEmail}
                      </span>

                      <span>
                        {order.createdAt &&
                          new Date(order.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                      </span>
                    </p>

                    {/* Delivery info (doc: date + address + customer message) */}
                    {(order.deliveryDate ||
                      order.deliveryAddress ||
                      order.message) && (
                      <div className="mt-2 space-y-1 rounded-lg bg-[#F7F4EE] px-3 py-2 text-xs text-[#5C6B65]">
                        {order.deliveryDate && (
                          <p>
                            Delivery:{" "}
                            <span className="font-bold text-[#14201C]">
                              {order.deliveryDate}
                            </span>
                          </p>
                        )}

                        {order.deliveryAddress && (
                          <p>
                            Address:{" "}
                            <span className="font-semibold text-[#14201C]">
                              {order.deliveryAddress}
                            </span>
                          </p>
                        )}

                        {order.message && (
                          <p>
                            Message:{" "}
                            <span className="italic text-[#14201C]">
                              &ldquo;{order.message}&rdquo;
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* STATUS + ACTIONS */}
                  <div className="flex items-center gap-3">
                    {/* Status badge */}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${badgeStyle}`}
                    >
                      <StatusIcon className="h-3 w-3" />
                      {status}
                    </span>

                    {/* Accept / Reject — shudhu pending order e */}
                    {status === "confirmed" && order.paymentStatus === "paid" ? (
                      <button
                        onClick={() => handleStatus(order, "shipped")}
                        disabled={updatingId === order._id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F] disabled:opacity-50"
                      >
                        {updatingId === order._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Truck className="h-3.5 w-3.5" />
                        )}
                        Mark as Shipped
                      </button>
                    ) : status === "pending" ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStatus(order, "accepted")}
                          disabled={updatingId === order._id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D7A4C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0f6a32] disabled:opacity-50"
                        >
                          {updatingId === order._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Accept
                        </button>

                        <button
                          onClick={() => handleStatus(order, "rejected")}
                          disabled={updatingId === order._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[#8A9691]">
                        {STATUS_NOTES[status] || "Decided"}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default VendorOrdersPage;
