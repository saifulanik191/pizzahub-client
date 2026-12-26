"use client";

// API: GET /orders/customer/:email  (nijer shob order)
// Order kora hoy /alllisting/[id] details page theke "Order Now" diye.
// ============================================================

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  ArrowRight,
  Loader2,
  AlertCircle,
  Tag,
} from "lucide-react";

import StatCard from "../StatCard";
import { StatusDonut } from "../Charts";
import { authClient } from "@/app/lib/auth-client";
import { formatTaka } from "@/app/lib/currency";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ STATUS BADGE STYLE ============
const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const CustomerDashboard = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null); // cancel hocche

  // ============ NIJER ORDER FETCH ============
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const res = await fetch(`${SERVER_URL}/orders/customer/${user.email}`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch orders");

        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("My Orders Fetch Error:", err);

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

  // ============ DYNAMIC STATS (order list theke count) ============
  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      accepted: orders.filter((o) => o.status === "accepted").length,
      rejected: orders.filter((o) => o.status === "rejected").length,
    }),
    [orders],
  );

  // ============ CANCEL ORDER (shudhu PENDING order) ============
  // Doc: customer cancel pending order korte pare — accepted/rejected/
  // cancelled already hole korte parbe na (server 409 dey).
  const handleCancel = async (order) => {
    if (cancellingId) return;
    setCancellingId(order._id);

    const toastId = toast.loading("Cancelling order...");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(`${SERVER_URL}/orders/${order._id}/cancel`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to cancel order");

      setOrders((prev) =>
        prev.map((row) =>
          row._id === order._id ? { ...row, status: "cancelled" } : row,
        ),
      );

      toast.success("Order cancelled.", { id: toastId });
    } catch (err) {
      console.error("Cancel Order Error:", err);
      toast.error(err.message || "Something went wrong", { id: toastId });
    } finally {
      setCancellingId(null);
    }
  };

  // ============ LOADING ============
  if (loading || isPending) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#15493A]" />
        <p className="mt-3 text-sm text-[#5C6B65]">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#15493A]">Buyer Dashboard</p>

        <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
          My Orders Overview
        </h1>

        <p className="mt-2 max-w-2xl text-[#5C6B65]">
          Track the status of all your orders, from pending to delivered.
        </p>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />

          <h2 className="mt-3 font-bold text-[#14201C]">
            We couldn&apos;t load your orders
          </h2>

          <p className="mt-2 text-sm text-[#5C6B65]">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            Reload
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* ============ DYNAMIC ORDER STATS ============ */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={ClipboardList}
              label="Total Orders"
              value={counts.total}
              hint="All orders you have placed"
            />
            <StatCard
              icon={Clock}
              label="Pending Orders"
              value={counts.pending}
              hint="Waiting for seller approval"
              tone="amber"
            />
            <StatCard
              icon={CheckCircle2}
              label="Accepted Orders"
              value={counts.accepted}
              hint="Confirmed by the seller"
              tone="green"
            />
            <StatCard
              icon={XCircle}
              label="Rejected Orders"
              value={counts.rejected}
              hint="Declined by the seller"
              tone="dark"
            />
          </div>

          {/* ============ CHART — order status distribution ============ */}
          {!loading && (
            <div className="mt-6">
              <StatusDonut
                title="Orders by status"
                data={[
                  { name: "pending", value: counts.pending },
                  { name: "accepted", value: counts.accepted },
                  { name: "rejected", value: counts.rejected },
                  {
                    name: "cancelled",
                    value: orders.filter((o) => o.status === "cancelled").length,
                  },
                ]}
              />
            </div>
          )}

          {/* ============ MY ORDERS SECTION ============ */}
          <div className="mt-10 rounded-2xl border border-[#E3DCD0] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#14201C]">My Orders</h2>
                <p className="mt-1 text-sm text-[#5C6B65]">
                  Your all order details will be here
                </p>
              </div>

              <Link
                href="/dashboard/customer/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
              >
                <ShoppingBag className="h-4 w-4" />
                Start Shopping
              </Link>
            </div>

            {/* ============ EMPTY STATE ============ */}
            {orders.length === 0 && (
              <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-[#E3DCD0] bg-[#F7F4EE] px-6 py-12 text-center">
                <ClipboardList className="h-10 w-10 text-[#D9C9B0]" />

                <p className="mt-4 text-sm font-semibold text-[#14201C]">
                  No orders yet
                </p>

                <p className="mt-1 max-w-sm text-sm text-[#5C6B65]">
                  Browse listings and place your first order — it will appear
                  here right away.
                </p>

                <Link
                  href="/dashboard/customer/menu"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#15493A] transition hover:underline"
                >
                  Browse Listings
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            {/* ============ ORDER LIST ============ */}
            {orders.length > 0 && (
              <ul className="mt-6 divide-y divide-[#EFEBE3]">
                {orders.map((order) => {
                  const status = order.status || "pending";
                  const badgeStyle =
                    STATUS_STYLES[status] || STATUS_STYLES.pending;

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

                        <p className="mt-1 text-xs text-[#8A9691]">
                          {order.createdAt &&
                            new Date(order.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          {order.vendorName || order.vendorEmail
                            ? ` · Seller: ${order.vendorName || order.vendorEmail}`
                            : ""}
                        </p>

                        {/* Delivery info (doc: delivery date + address) */}
                        {(order.deliveryDate || order.deliveryAddress) && (
                          <p className="mt-1 text-xs text-[#5C6B65]">
                            {order.deliveryDate && (
                              <span>
                                Delivery:{" "}
                                <span className="font-semibold text-[#14201C]">
                                  {order.deliveryDate}
                                </span>
                              </span>
                            )}
                            {order.deliveryAddress && (
                              <span className="block truncate">
                                {order.deliveryAddress}
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      {/* STATUS BADGE */}
                      <span
                        className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${badgeStyle}`}
                      >
                        {status}
                      </span>

                      {/* CANCEL — shudhu pending order */}
                      {status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(order)}
                          disabled={cancellingId === order._id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DCD0] px-4 py-1.5 text-xs font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2] disabled:opacity-50"
                        >
                          {cancellingId === order._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          Cancel
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerDashboard;
