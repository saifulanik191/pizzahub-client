"use client";

// ============================================================
// CHANGED: Admin er sob stat age STATIC (0) chilo — ekhon DYNAMIC.
// GET /admin/stats (admin token lagbe) theke users/vendor/customer/
// menu-item ar transaction counts ashe, sathe chart er jonno
// itemsByStatus breakdown. Charts: recharts (see ../Charts).
// NOTE: user block/unblock OPTIONAL assignment update onujayi skip.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  UserRound,
  Tag,
  Clock,
  Banknote,
  ArrowRight,
  Loader2,
} from "lucide-react";

import StatCard from "../StatCard";
import { StatusDonut, CountBars } from "../Charts";
import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const AdminDashboard = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // ============ STATS STATE ============
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============ ADMIN STATS FETCH ============
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const res = await fetch(`${SERVER_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch stats");

        setStats(data);
      } catch (err) {
        console.error("Admin Stats Fetch Error:", err);

        if (err instanceof TypeError || String(err.message).includes("fetch")) {
          setError(
            "Can't reach the server — run 'node index.js' in bechakena-server.",
          );
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    if (isPending) return;
    if (!user) return;

    fetchStats();
  }, [user, isPending]);

  // Loading / error handling — stat 0 na dekhano better
  const displayValue = (value) => (loading ? "—" : value ?? 0);

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#15493A]">Admin Dashboard</p>

        <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
          Platform Overview
        </h1>

        <p className="mt-2 max-w-2xl text-[#5C6B65]">
          Manage users, review listings, and monitor platform transactions.
        </p>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-white p-5 text-sm text-rose-600">
          ⚠ {error}
        </div>
      )}

      {/* ============ STATS (dynamic) ============ */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Users}
          label="Total Users"
          value={displayValue(stats?.totalUsers)}
          hint="All registered users"
        />
        <StatCard
          icon={Store}
          label="Total Sellers"
          value={displayValue(stats?.totalVendors)}
          hint="Approved and pending seller accounts"
          tone="amber"
        />
        <StatCard
          icon={UserRound}
          label="Total Buyers"
          value={displayValue(stats?.totalCustomers)}
          hint="Registered buyer accounts"
          tone="green"
        />
        <StatCard
          icon={Tag}
          label="Total Listings"
          value={displayValue(stats?.totalItems)}
          hint="Submitted across the platform"
          tone="dark"
        />
        <StatCard
          icon={Clock}
          label="Pending Listings"
          value={displayValue(stats?.pendingItems)}
          hint="Waiting for your review"
          tone="amber"
        />
        <StatCard
          icon={Banknote}
          label="Total Transactions"
          value={displayValue(stats?.totalTransactions)}
          hint="Subscription payments"
          tone="green"
        />
      </div>

      {/* ============ LOADING NOTE ============ */}
      {loading && (
        <p className="mt-4 flex items-center gap-2 text-sm text-[#8A9691]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading platform numbers...
        </p>
      )}

      {/* ============ CHARTS — doc: charts and graphs for quick viz ============ */}
      {!loading && !error && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <CountBars
            title="Users by role"
            data={[
              { name: "Sellers", value: stats?.totalVendors ?? 0, color: "#F59E0B" },
              { name: "Buyers", value: stats?.totalCustomers ?? 0, color: "#0EA5E9" },
              { name: "Admins", value: stats?.totalAdmins ?? 0, color: "#7C3AED" },
            ]}
          />

          <StatusDonut
            title="Listings by status"
            data={(stats?.itemsByStatus || []).map((row) => ({
              name: row.status,
              value: row.count,
            }))}
          />
        </div>
      )}

      {/* QUICK ACCESS */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/admin/users"
          className="group rounded-2xl border border-[#E3DCD0] bg-white p-6 transition hover:-translate-y-1 hover:border-[#15493A] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#15493A]">
            <Users className="h-6 w-6" />
          </div>

          <h3 className="mt-5 font-bold text-[#14201C]">Manage Users</h3>

          <p className="mt-2 text-sm leading-6 text-[#5C6B65]">
            Search users by name or email and filter the list by role.
          </p>

          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#15493A]">
            View Users
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/dashboard/admin/menu-items"
          className="group rounded-2xl border border-[#E3DCD0] bg-white p-6 transition hover:-translate-y-1 hover:border-[#15493A] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F6EE] text-[#1D7A4C]">
            <Tag className="h-6 w-6" />
          </div>

          <h3 className="mt-5 font-bold text-[#14201C]">Manage Listings</h3>

          <p className="mt-2 text-sm leading-6 text-[#5C6B65]">
            Review pending listings, approve or reject, and remove inappropriate
            ones.
          </p>

          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#15493A]">
            Review Listings
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/dashboard/admin/transactions"
          className="group rounded-2xl border border-[#E3DCD0] bg-white p-6 transition hover:-translate-y-1 hover:border-[#15493A] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7F4EE] text-[#14201C]">
            <Banknote className="h-6 w-6" />
          </div>

          <h3 className="mt-5 font-bold text-[#14201C]">Transactions</h3>

          <p className="mt-2 text-sm leading-6 text-[#5C6B65]">
            View subscription payments — records are read-only for admins.
          </p>

          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#15493A]">
            View Transactions
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
