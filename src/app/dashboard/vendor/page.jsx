"use client";

// ============================================================
// CHANGED: Ei overview er stat gulo age STATIC chilo (shob 0).
// Ekhon DYNAMIC — nijer menu item ar customer order API theke count ashe:
//   Total Menu Items / Active Menu Items / Pending Orders / Accepted Orders
// "Current Plan" ta subscription system na, tai ekhono static "Free".
// ============================================================

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Salad,
  CheckCircle2,
  Clock,
  CheckCheck,
  Crown,
  PlusCircle,
  ShoppingBag,
  ArrowRight,
  Loader2,
} from "lucide-react";

import StatCard from "../StatCard";
import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const VendorDashboard = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // ============ DYNAMIC DATA STATE ============
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ============ MENU ITEMS + ORDERS DONO FETCH ============
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const headers = { Authorization: `Bearer ${tokenData.token}` };

        // Duita request ekshathe — items ar orders
        const [itemsRes, ordersRes] = await Promise.all([
          fetch(`${SERVER_URL}/menu-items/vendor/${user.email}`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${SERVER_URL}/orders/vendor/${user.email}`, {
            headers,
            cache: "no-store",
          }),
        ]);

        const itemsData = await itemsRes.json();
        const ordersData = await ordersRes.json();

        setItems(itemsRes.ok && Array.isArray(itemsData) ? itemsData : []);
        setOrders(ordersRes.ok && Array.isArray(ordersData) ? ordersData : []);
      } catch (err) {
        // Server off hole overview tobeo thik thakbe (shob 0 dekhabe)
        console.error("Vendor Overview Fetch Error:", err);
        setItems([]);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    if (isPending) return;
    if (!user) return;

    fetchData();
  }, [user, isPending]);

  // ============ DYNAMIC COUNTS ============
  const stats = useMemo(
    () => ({
      totalItems: items.length,
      // Approval system ekhono nei, tai shob item-i approved dhorbo
      activeItems: items.filter((i) => (i.status || "approved") === "approved")
        .length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      acceptedOrders: orders.filter((o) => o.status === "accepted").length,
    }),
    [items, orders],
  );

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#B92D24]">Vendor Dashboard</p>

        <h1 className="mt-2 text-3xl font-bold text-[#242424]">
          Restaurant Overview
        </h1>

        <p className="mt-2 max-w-2xl text-[#77716C]">
          Keep track of your menu items, incoming orders, and subscription plan.
        </p>
      </div>

      {/* STATS (loading hole skeleton text) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Salad}
          label="Total Menu Items"
          value={loading ? "—" : stats.totalItems}
          hint="Items in your menu"
        />
        <StatCard
          icon={CheckCircle2}
          label="Active Menu Items"
          value={loading ? "—" : stats.activeItems}
          hint="Approved and visible to customers"
          tone="green"
        />
        <StatCard
          icon={Clock}
          label="Pending Orders"
          value={loading ? "—" : stats.pendingOrders}
          hint="Awaiting your response"
          tone="amber"
        />
        <StatCard
          icon={CheckCheck}
          label="Accepted Orders"
          value={loading ? "—" : stats.acceptedOrders}
          hint="Orders you have confirmed"
          tone="green"
        />
        <StatCard
          icon={Crown}
          label="Current Plan"
          value="Free"
          hint="Max 3 active menu items"
          tone="dark"
        />
      </div>

      {/* ============ LOADING NOTE ============ */}
      {loading && (
        <p className="mt-4 flex items-center gap-2 text-sm text-[#A39A8F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading your latest numbers...
        </p>
      )}

      {/* QUICK ACTIONS */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <Link
          href="/dashboard/vendor/add-menu-item"
          className="group rounded-2xl border border-[#E9DDCA] bg-white p-6 transition hover:-translate-y-1 hover:border-[#B92D24] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE8E5] text-[#B92D24]">
            <PlusCircle className="h-6 w-6" />
          </div>

          <h3 className="mt-5 font-bold text-[#242424]">Add Menu Item</h3>

          <p className="mt-2 text-sm leading-6 text-[#77716C]">
            Create a new item with name, category, price, location, and image.
          </p>

          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#B92D24]">
            Add Item
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/dashboard/vendor/orders"
          className="group rounded-2xl border border-[#E9DDCA] bg-white p-6 transition hover:-translate-y-1 hover:border-[#B92D24] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5EDDF] text-[#242424]">
            <ShoppingBag className="h-6 w-6" />
          </div>

          <h3 className="mt-5 font-bold text-[#242424]">Customer Orders</h3>

          <p className="mt-2 text-sm leading-6 text-[#77716C]">
            Review incoming orders and accept or reject them in time.
          </p>

          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#B92D24]">
            View Orders
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </Link>
      </div>

      {/* SUBSCRIPTION BANNER */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FFC107] bg-[#FFF9E8] p-6">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#FFC107] text-[#B92D24]">
            <Crown className="h-6 w-6" />
          </span>

          <div>
            <h3 className="font-bold text-[#242424]">
              Upgrade to Premium
            </h3>

            <p className="mt-1 text-sm text-[#77716C]">
              Publish unlimited menu items, get a Premium badge, and featured
              placement on the homepage.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/vendor/subscription"
          className="inline-flex items-center gap-2 rounded-full bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
        >
          View Plans
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default VendorDashboard;
