"use client";

// API: GET /orders/customer/:email  (nijer shob order)
// Order kora hoy /menu/[id] details page theke "Order Now" diye.
// ============================================================

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Utensils,
  ArrowRight,
  Loader2,
  AlertCircle,
  Pizza,
} from "lucide-react";

import StatCard from "../StatCard";
import { StatusDonut } from "../Charts";
import { authClient } from "@/app/lib/auth-client";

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
        <Loader2 className="h-8 w-8 animate-spin text-[#B92D24]" />
        <p className="mt-3 text-sm text-[#77716C]">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#B92D24]">Customer Dashboard</p>

        <h1 className="mt-2 text-3xl font-bold text-[#242424]">
          My Orders Overview
        </h1>

        <p className="mt-2 max-w-2xl text-[#77716C]">
          Track the status of all your orders, from pending to delivered.
        </p>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />

          <h2 className="mt-3 font-bold text-[#242424]">
            We couldn&apos;t load your orders
          </h2>

          <p className="mt-2 text-sm text-[#77716C]">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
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
              hint="Waiting for vendor approval"
              tone="amber"
            />
            <StatCard
              icon={CheckCircle2}
              label="Accepted Orders"
              value={counts.accepted}
              hint="Confirmed by the vendor"
              tone="green"
            />
            <StatCard
              icon={XCircle}
              label="Rejected Orders"
              value={counts.rejected}
              hint="Declined by the vendor"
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
          <div className="mt-10 rounded-2xl border border-[#E9DDCA] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#242424]">My Orders</h2>
                <p className="mt-1 text-sm text-[#77716C]">
                  Your all order details will be here
                </p>
              </div>

              <Link
                href="/dashboard/customer/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
              >
                <Utensils className="h-4 w-4" />
                Order Something
              </Link>
            </div>

            {/* ============ EMPTY STATE ============ */}
            {orders.length === 0 && (
              <div className="mt-6 grid place-items-center rounded-xl border border-dashed border-[#E9DDCA] bg-[#FAF6EE] px-6 py-12 text-center">
                <ClipboardList className="h-10 w-10 text-[#D9C9B0]" />

                <p className="mt-4 text-sm font-semibold text-[#242424]">
                  No orders yet
                </p>

                <p className="mt-1 max-w-sm text-sm text-[#77716C]">
                  Browse the menu and place your first order — it will appear
                  here right away.
                </p>

                <Link
                  href="/dashboard/customer/menu"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#B92D24] transition hover:underline"
                >
                  Browse Menu
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            {/* ============ ORDER LIST ============ */}
            {orders.length > 0 && (
              <ul className="mt-6 divide-y divide-[#EDE3D9]">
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
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#FAF6EE]">
                        {order.itemImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={order.itemImage}
                            alt={order.itemName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Pizza className="h-6 w-6 text-[#B92D24]/50" />
                          </div>
                        )}
                      </div>

                      {/* Order info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h3 className="truncate font-bold text-[#242424]">
                            {order.itemName}
                          </h3>

                          <span className="text-sm font-semibold text-[#77716C]">
                            × {order.quantity || 1}
                          </span>

                          <span className="text-sm font-extrabold text-[#B92D24]">
                            ${Number(order.total || 0).toFixed(2)}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-[#A39A8F]">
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
                            ? ` · Vendor: ${order.vendorName || order.vendorEmail}`
                            : ""}
                        </p>

                        {/* Delivery info (doc: delivery date + address) */}
                        {(order.deliveryDate || order.deliveryAddress) && (
                          <p className="mt-1 text-xs text-[#77716C]">
                            {order.deliveryDate && (
                              <span>
                                Delivery:{" "}
                                <span className="font-semibold text-[#242424]">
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E9DDCA] px-4 py-1.5 text-xs font-bold text-[#B92D24] transition hover:border-[#B92D24] hover:bg-[#FCE8E5] disabled:opacity-50"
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
