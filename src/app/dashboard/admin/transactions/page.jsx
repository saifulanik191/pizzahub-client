"use client";

// ============================================================
// ADMIN — MANAGE TRANSACTIONS (Phase 08, read-only)
// GET /admin/transactions?search=&status=&sort=
// Payment records are immutable: Stripe webhook / server verification
// writes them and no admin edit or delete API exists. Summary numbers
// are aggregated by the backend over the whole payments collection.
// ============================================================

import { useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Banknote,
  CheckCircle2,
  Eye,
  Lock,
  RefreshCw,
  XCircle,
} from "lucide-react";

import StatCard from "../../StatCard";
import {
  AdminHeader,
  EmptyState,
  ErrorBanner,
  FilterSelect,
  InfoItem,
  Modal,
  SearchField,
  TableSkeleton,
  secondaryButton,
  tableCardClass,
} from "@/app/components/admin/AdminUI";
import {
  adminFetch,
  formatAmountInCents,
  formatDateTime,
  useAdminData,
  useDebouncedValue,
} from "@/app/lib/admin";
import { authClient } from "@/app/lib/auth-client";

const STATUS_STYLES = {
  succeeded: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  failed: "bg-rose-50 text-rose-700 ring-rose-100",
};

const ManageTransactionsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");

  const [selected, setSelected] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (status) params.set("status", status);
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
  }, [debouncedSearch, status, sort]);

  const { data, loading, error, reload, setData } = useAdminData(
    `/admin/transactions${query}`,
    { enabled },
  );
  const transactions = Array.isArray(data?.transactions)
    ? data.transactions
    : [];
  const summary = data?.summary || null;

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    const toastId = toast.loading("Refreshing transactions...");
    try {
      const fresh = await adminFetch(`/admin/transactions${query}`);
      setData(fresh);
      toast.success("Transactions refreshed.", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Could not refresh transactions.", {
        id: toastId,
      });
    } finally {
      setRefreshing(false);
    }
  };

  const hasFilters = Boolean(search || status || sort);

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-right" />

      <AdminHeader
        title="Manage Transactions"
        description="Monitor every Stripe subscription payment for the Premium plan. Records are immutable and read-only for admins."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E3DCD0] bg-white px-4 py-2 text-xs font-bold text-[#5C6B65]">
          <Lock aria-hidden="true" className="h-3.5 w-3.5" />
          Read-only records
        </span>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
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

      {/* BACKEND-AGGREGATED PAYMENT SUMMARY */}
      <div className="mb-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Banknote}
          label="Total Transactions"
          value={summary ? summary.totalTransactions : "—"}
          hint="All Stripe checkout records"
          tone="dark"
        />
        <StatCard
          icon={CheckCircle2}
          label="Succeeded"
          value={summary ? summary.succeededTransactions : "—"}
          hint="Verified successful payments"
          tone="green"
        />
        <StatCard
          icon={XCircle}
          label="Failed / Other"
          value={summary ? summary.failedTransactions : "—"}
          hint="Non-succeeded payments"
          tone="red"
        />
        <StatCard
          icon={Banknote}
          label="Total Payment Volume"
          value={
            summary
              ? formatAmountInCents(summary.totalAmountCents || 0, "usd")
              : "—"
          }
          hint="Succeeded payments in original currency units"
          tone="amber"
        />
      </div>

      {/* FILTERS */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search session, payment intent, subscription, seller email, user id or plan..."
        />

        <FilterSelect
          value={status}
          onChange={setStatus}
          label="Filter by transaction status"
        >
          <option value="">All transaction statuses</option>
          <option value="succeeded">Succeeded</option>
          <option value="failed">Failed</option>
        </FilterSelect>

        <FilterSelect value={sort} onChange={setSort} label="Sort transactions">
          <option value="">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount_desc">Amount: high to low</option>
          <option value="amount_asc">Amount: low to high</option>
        </FilterSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : !error && transactions.length === 0 ? (
        <EmptyState
          icon={Banknote}
          title="No transactions found"
          description={
            hasFilters
              ? "Try a different search term or clear some filters."
              : "Payments appear here as soon as a seller completes the Stripe checkout for the Premium plan."
          }
        />
      ) : transactions.length > 0 ? (
        <div className={tableCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="border-b border-[#E3DCD0] bg-[#F7F4EE] text-[11px] uppercase tracking-wide text-[#5C6B65]">
                <tr>
                  <th className="px-5 py-4 font-bold">Seller</th>
                  <th className="px-5 py-4 font-bold">Plan</th>
                  <th className="px-5 py-4 font-bold">Amount</th>
                  <th className="px-5 py-4 font-bold">Transaction status</th>
                  <th className="px-5 py-4 font-bold">Payment status</th>
                  <th className="px-5 py-4 font-bold">Date</th>
                  <th className="px-5 py-4 text-right font-bold">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFEBE3]">
                {transactions.map((transaction) => (
                  <tr key={transaction._id || transaction.sessionId} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#14201C]">
                        {transaction.vendorName || "Seller"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5C6B65]">
                        {transaction.vendorEmail || "—"}
                      </p>
                      {transaction.userId && (
                        <p className="mt-1 max-w-[220px] truncate font-mono text-[10px] text-[#8A9691]">
                          {transaction.userId}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-[#FFF9E8] px-3 py-1 text-xs font-bold text-[#AD661C] ring-1 ring-[#F0E0BC]">
                        {transaction.planLabel ||
                          (transaction.plan === "premium"
                            ? "Premium"
                            : transaction.plan) ||
                          "Premium"}
                      </span>
                      {transaction.integrationIdentifier && (
                        <p className="mt-1.5 font-mono text-[10px] text-[#8A9691]">
                          ref: {transaction.integrationIdentifier}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-bold text-[#14201C]">
                      {formatAmountInCents(
                        transaction.amount,
                        transaction.currency || "usd",
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                          STATUS_STYLES[transaction.status] ||
                          "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {transaction.status || "unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-[#F7F4EE] px-3 py-1 text-xs font-bold capitalize text-[#5C6B65] ring-1 ring-[#E3DCD0]">
                        {transaction.paymentStatus || "—"}
                      </span>
                      <p className="mt-1.5 text-[11px] text-[#8A9691]">
                        {transaction.verifiedVia === "webhook"
                          ? "verified via webhook"
                          : "verified via API"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-[#5C6B65]">
                      {formatDateTime(transaction.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setSelected(transaction)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                        >
                          <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* IMMUTABILITY NOTE */}
      {!loading && transactions.length > 0 && (
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#8A9691]">
          <Lock aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Payment records are written by the Stripe webhook / server-side
          verification only. There is no edit or delete action for admins — a
          failed payment can never be marked as successful from here.
        </p>
      )}

      {/* ============ TRANSACTION DETAILS MODAL ============ */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Transaction details"
        subtitle={
          selected?.sessionId ? `Session ${selected.sessionId}` : undefined
        }
        maxWidth="max-w-2xl"
        footer={
          <button
            type="button"
            onClick={() => setSelected(null)}
            className={secondaryButton}
          >
            Close
          </button>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                  STATUS_STYLES[selected.status] ||
                  "bg-slate-100 text-slate-600 ring-slate-200"
                }`}
              >
                {selected.status || "unknown"}
              </span>
              <span className="inline-flex rounded-full bg-[#F7F4EE] px-3 py-1 text-xs font-bold capitalize text-[#5C6B65] ring-1 ring-[#E3DCD0]">
                {selected.paymentStatus || "—"}
              </span>
              <span className="inline-flex rounded-full bg-[#FFF9E8] px-3 py-1 text-xs font-bold text-[#AD661C] ring-1 ring-[#F0E0BC]">
                {selected.planLabel || selected.plan || "Premium"}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InfoItem label="Amount">
                {formatAmountInCents(
                  selected.amount,
                  selected.currency || "usd",
                )}
              </InfoItem>
              <InfoItem label="Currency">
                {String(selected.currency || "usd").toUpperCase()}
              </InfoItem>
              <InfoItem label="Seller name">
                {selected.vendorName || "—"}
              </InfoItem>
              <InfoItem label="Seller email">
                {selected.vendorEmail || "—"}
              </InfoItem>
              <InfoItem label="User ID">
                <span className="font-mono text-xs">
                  {selected.userId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Stripe customer ID">
                <span className="font-mono text-xs">
                  {selected.stripeCustomerId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Session ID">
                <span className="font-mono text-xs">
                  {selected.sessionId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Payment intent ID">
                <span className="font-mono text-xs">
                  {selected.paymentIntentId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Subscription ID">
                <span className="font-mono text-xs">
                  {selected.subscriptionId || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Integration identifier">
                <span className="font-mono text-xs">
                  {selected.integrationIdentifier || "—"}
                </span>
              </InfoItem>
              <InfoItem label="Verified via">
                {selected.verifiedVia || "—"}
              </InfoItem>
              <InfoItem label="Created">
                {formatDateTime(selected.createdAt)}
              </InfoItem>
              <InfoItem label="Last updated">
                {formatDateTime(selected.updatedAt)}
              </InfoItem>
            </div>

            <p className="flex items-start gap-2 rounded-xl border border-[#E3DCD0] bg-[#FBFAF8] px-4 py-3 text-xs leading-5 text-[#5C6B65]">
              <Lock aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Immutable record — admins can only view transaction details.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageTransactionsPage;
