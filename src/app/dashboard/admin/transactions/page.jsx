"use client";

// ============================================================
// ADMIN — TRANSACTIONS (READ-ONLY)
// Payment records backend theke (transactions collection) ashe.
// Ekhane SHUDHU dekha jay — kono edit/delete action nei, karon
// payment record immutable (admin o failed payment ke successful
// kore dite parbe na). Backend-eo kono PUT/DELETE route nei.
// ============================================================

import { useEffect, useState } from "react";
import { Banknote, Lock, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const formatAmount = (amount, currency = "usd") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toLowerCase(),
    }).format((amount || 0) / 100);
  } catch {
    return `${((amount || 0) / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const TransactionsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============ TRANSACTIONS FETCH (admin token lagbe) ============
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const res = await fetch(`${SERVER_URL}/payments/transactions`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
          cache: "no-store",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch transactions");

        setTransactions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Transactions Fetch Error:", err);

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

    fetchTransactions();
  }, [user, isPending]);

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#15493A]">Admin Dashboard</p>

          <h1 className="mt-2 text-3xl font-bold text-[#14201C]">
            Transactions
          </h1>

          <p className="mt-2 max-w-2xl text-[#5C6B65]">
            Every Stripe payment made for the Premium plan, straight from the
            server.
          </p>
        </div>

        {/* READ-ONLY BADGE */}
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Lock className="h-3.5 w-3.5" />
          Read-only records
        </span>
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mb-6 rounded-xl border border-[#FECACA] bg-[#EEF5F2] px-4 py-3 text-sm font-medium text-[#15493A]">
          {error}
        </div>
      )}

      {/* ============ LOADING ============ */}
      {loading && (
        <p className="flex items-center gap-2 text-sm text-[#8A9691]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading transactions...
        </p>
      )}

      {/* ============ EMPTY STATE ============ */}
      {!loading && !error && transactions.length === 0 && (
        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-10 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F7F4EE] text-[#15493A]">
            <Banknote className="h-6 w-6" />
          </span>

          <h3 className="mt-4 font-serif text-2xl font-bold text-[#14201C]">
            No transactions yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5C6B65]">
            Payments appear here as soon as a seller completes the Stripe
            checkout for the Premium plan.
          </p>

          <Link
            href="/dashboard/admin"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#15493A] hover:underline"
          >
            Back to overview
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* ============ TABLE ============ */}
      {!loading && transactions.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">Seller</th>
                  <th className="px-5 py-4 font-bold">Plan</th>
                  <th className="px-5 py-4 font-bold">Amount</th>
                  <th className="px-5 py-4 font-bold">Payment status</th>
                  <th className="px-5 py-4 font-bold">Transaction date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {transactions.map((transaction) => {
                  const succeeded = transaction.status === "succeeded";

                  return (
                    <tr key={transaction.sessionId} className="align-top">
                      {/* SELLER INFO */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#14201C]">
                          {transaction.vendorName || "Seller"}
                        </p>

                        <p className="mt-0.5 text-xs text-[#5C6B65]">
                          {transaction.vendorEmail || "—"}
                        </p>

                        {transaction.userId && (
                          <p className="mt-1 truncate font-mono text-[10px] text-[#8A9691]">
                            {transaction.userId}
                          </p>
                        )}
                      </td>

                      {/* PLAN */}
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                          {transaction.planLabel ||
                            (transaction.plan === "premium"
                              ? "Premium"
                              : transaction.plan) ||
                            "Premium"}
                        </span>

                        <p className="mt-1.5 text-[11px] text-[#8A9691]">
                          {transaction.integrationIdentifier
                            ? `ref: ${transaction.integrationIdentifier}`
                            : ""}
                        </p>
                      </td>

                      {/* AMOUNT */}
                      <td className="px-5 py-4 font-bold text-[#14201C]">
                        {formatAmount(
                          transaction.amount,
                          transaction.currency,
                        )}
                      </td>

                      {/* PAYMENT STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            succeeded
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {transaction.paymentStatus || transaction.status}
                        </span>

                        <p className="mt-1.5 text-[11px] text-[#8A9691]">
                          {transaction.verifiedVia === "webhook"
                            ? "verified via webhook"
                            : "verified via API"}
                        </p>
                      </td>

                      {/* DATE */}
                      <td className="px-5 py-4 text-[#5C6B65]">
                        {formatDate(transaction.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ IMMUTABILITY NOTE ============ */}
      {!loading && transactions.length > 0 && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#8A9691]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Payment records are written by Stripe webhook / server-side
          verification only. There is no edit or delete action for admins — a
          failed payment can never be marked as successful from here.
        </p>
      )}
    </div>
  );
};

export default TransactionsPage;
