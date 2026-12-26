"use client";

// ============================================================
// ADMIN — PLATFORM OVERVIEW (Phase 08)
// GET /admin/stats (admin JWT required) returns every platform
// number pre-aggregated by the backend: totals, order revenue,
// status breakdowns and 12-month trends.
// ============================================================

import { useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowRight,
  Banknote,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Users,
} from "lucide-react";

import StatCard from "../StatCard";
import { CountBars, StatusDonut, TrendLines } from "../Charts";
import {
  AdminHeader,
  ErrorBanner,
  TableSkeleton,
} from "@/app/components/admin/AdminUI";
import { adminFetch, useAdminData } from "@/app/lib/admin";
import { formatTaka } from "@/app/lib/currency";
import { authClient } from "@/app/lib/auth-client";

const MODULES = [
  {
    href: "/dashboard/admin/users",
    icon: Users,
    title: "Manage Users",
    description:
      "Search accounts, view user details, ban or unban users and promote buyers to sellers.",
  },
  {
    href: "/dashboard/admin/sellers",
    icon: Store,
    title: "Manage Sellers",
    description:
      "Review applications, approve or reject sellers, suspend accounts and inspect seller listings and sales.",
  },
  {
    href: "/dashboard/admin/menu-items",
    icon: Tag,
    title: "Manage Listings",
    description:
      "Approve, reject, feature or remove listings. Filter by status, category, condition or featured state.",
  },
  {
    href: "/dashboard/admin/categories",
    icon: LayoutGrid,
    title: "Manage Categories",
    description:
      "Create, edit, hide or delete categories. Categories with attached listings are protected from deletion.",
  },
  {
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
    title: "Manage Orders",
    description:
      "Search and filter every order, inspect full order details and approve or reject refund requests.",
  },
  {
    href: "/dashboard/admin/transactions",
    icon: Banknote,
    title: "Manage Transactions",
    description:
      "Monitor Stripe subscription payments with filters, server-side summaries and read-only details.",
  },
  {
    href: "/dashboard/admin/reviews",
    icon: Star,
    title: "Manage Reviews",
    description:
      "Moderate marketplace reviews, inspect ratings and remove abusive or spam comments.",
  },
];

const AdminDashboard = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const {
    data: stats,
    loading,
    error,
    reload,
    setData,
  } = useAdminData("/admin/stats", { enabled });

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    const toastId = toast.loading("Refreshing overview...");
    try {
      const fresh = await adminFetch("/admin/stats");
      setData(fresh);
      toast.success("Overview refreshed.", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Could not refresh overview.", {
        id: toastId,
      });
    } finally {
      setRefreshing(false);
    }
  };

  const displayCount = (value) => (value === undefined || value === null ? 0 : value);
  const initialLoading = loading && !stats;
  const monthlyTrends = stats?.monthlyTrends || [];

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Platform Overview"
        description="Live marketplace health across users, sellers, listings, orders, revenue and monthly trends."
      >
        {stats?.pendingRefunds > 0 && (
          <Link
            href="/dashboard/admin/orders"
            className="inline-flex items-center gap-2 rounded-full bg-[#FFF9E8] px-4 py-2 text-xs font-bold text-[#AD661C] ring-1 ring-[#F0E0BC] transition hover:bg-[#FDF1D6]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            {stats.pendingRefunds} refund{" "}
            {stats.pendingRefunds === 1 ? "request" : "requests"} pending
          </Link>
        )}

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || initialLoading}
          className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </AdminHeader>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {initialLoading && (
        <div className="space-y-6">
          <TableSkeleton rows={2} cols={3} />
          <TableSkeleton rows={3} cols={2} />
        </div>
      )}

      {!initialLoading && stats && (
        <>
          {/* ============ CORE STAT CARDS ============ */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Users}
              label="Total Users"
              value={displayCount(stats.totalUsers)}
              hint={`${displayCount(stats.totalBuyers)} buyers · ${displayCount(stats.totalAdmins)} admins`}
              tone="red"
            />
            <StatCard
              icon={Store}
              label="Total Sellers"
              value={displayCount(stats.totalSellers ?? stats.totalVendors)}
              hint={`${displayCount(stats.approvedSellers)} approved · ${displayCount(stats.pendingSellers)} pending`}
              tone="amber"
            />
            <StatCard
              icon={Tag}
              label="Total Listings"
              value={displayCount(stats.totalListings ?? stats.totalItems)}
              hint={`${displayCount(stats.pendingItems)} awaiting review`}
              tone="dark"
            />
            <StatCard
              icon={ShoppingBag}
              label="Total Orders"
              value={displayCount(stats.totalOrders)}
              hint={`${displayCount(stats.pendingOrders)} pending · ${displayCount(stats.acceptedOrders)} accepted or delivered`}
              tone="green"
            />
            <StatCard
              icon={Banknote}
              label="Total Revenue"
              value={formatTaka(stats.totalRevenue || 0)}
              hint={`Confirmed order value from ${displayCount(stats.revenueOrders)} accepted or delivered orders (excl. refunded)`}
              tone="green"
            />
            <StatCard
              icon={RotateCcw}
              label="Pending Refunds"
              value={displayCount(stats.pendingRefunds)}
              hint={`${displayCount(stats.totalReviews)} reviews · ${displayCount(stats.totalCategories)} categories`}
              tone="amber"
            />
          </div>

          {/* ============ MONTHLY TRENDS + STATUS BREAKDOWN ============ */}
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <TrendLines
                title="Monthly trends — last 12 months"
                data={monthlyTrends}
                series={[
                  { key: "users", name: "New users", color: "#0EA5E9" },
                  { key: "listings", name: "New listings", color: "#15493A" },
                  { key: "orders", name: "Orders", color: "#F59E0B" },
                ]}
                height={270}
              />
            </div>

            <StatusDonut
              title="Orders by status"
              data={(stats.ordersByStatus || []).map((row) => ({
                name: row.status,
                value: row.count,
              }))}
              height={270}
            />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <CountBars
              title="Order revenue by month (BDT)"
              data={monthlyTrends.map((row) => ({
                name: row.label,
                value: row.revenue,
                color: "#15493A",
              }))}
              height={240}
            />

            <StatusDonut
              title="Listings by status"
              data={(stats.itemsByStatus || []).map((row) => ({
                name: row.status,
                value: row.count,
              }))}
              height={240}
            />

            <CountBars
              title="Users by role"
              data={[
                {
                  name: "Sellers",
                  value: displayCount(stats.totalSellers ?? stats.totalVendors),
                  color: "#F59E0B",
                },
                {
                  name: "Buyers",
                  value: displayCount(stats.totalBuyers ?? stats.totalCustomers),
                  color: "#0EA5E9",
                },
                {
                  name: "Admins",
                  value: displayCount(stats.totalAdmins),
                  color: "#7C3AED",
                },
              ]}
              height={240}
            />
          </div>

          {(stats.pendingItems > 0 ||
            stats.pendingSellers > 0 ||
            stats.pendingRefunds > 0) && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#F0E0BC] bg-[#FFF9E8] px-5 py-4 text-sm text-[#7A4B12]">
              <p className="font-bold">Needs attention:</p>
              {stats.pendingItems > 0 && (
                <Link
                  href="/dashboard/admin/menu-items"
                  className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold underline-offset-2 hover:underline"
                >
                  {stats.pendingItems} pending listings
                </Link>
              )}
              {stats.pendingSellers > 0 && (
                <Link
                  href="/dashboard/admin/sellers"
                  className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold underline-offset-2 hover:underline"
                >
                  {stats.pendingSellers} pending sellers
                </Link>
              )}
              {stats.pendingRefunds > 0 && (
                <Link
                  href="/dashboard/admin/orders"
                  className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold underline-offset-2 hover:underline"
                >
                  {stats.pendingRefunds} refund requests
                </Link>
              )}
            </div>
          )}

          {/* ============ MODULE QUICK ACCESS ============ */}
          <div className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Marketplace modules
            </h2>

            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {MODULES.map((module) => {
                const Icon = module.icon;
                return (
                  <Link
                    key={module.href}
                    href={module.href}
                    className="group rounded-2xl border border-[#E3DCD0] bg-white p-6 transition hover:-translate-y-1 hover:border-[#15493A] hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#15493A]">
                      <Icon aria-hidden="true" className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 font-bold text-[#14201C]">
                      {module.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#5C6B65]">
                      {module.description}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#15493A]">
                      Open module
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
