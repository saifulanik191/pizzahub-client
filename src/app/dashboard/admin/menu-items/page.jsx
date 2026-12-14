"use client";

// ============================================================
// ADMIN — MANAGE MENU ITEMS
// GET /admin/menu-items?search=&status=&category=
// Actions:
//   - Pending items  -> Approve / Reject
//   - Approved items -> Reject / Mark inactive (unpublish)
//   - Rejected / Inactive -> Approve (re-publish)
//   - Delete inappropriate items
// Vendor er notun item "pending" e ashe — ekhan thekei approve korte hobe,
// taholei public Browse Menu e dekhabe.
// ============================================================

import { useEffect, useState } from "react";
import {
  Check,
  Loader2,
  Pizza,
  Search,
  Trash2,
  X,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ManageMenuItemsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  const [actingId, setActingId] = useState(null); // ki hocche seta
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // ============ FETCH ITEMS ============
  useEffect(() => {
    if (isPending) return;
    if (!user) return;

    let cancelled = false;

    const fetchItems = async () => {
      try {
        setLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();
        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (status) params.set("status", status);
        if (category) params.set("category", category);

        const query = params.toString();
        const res = await fetch(
          `${SERVER_URL}/admin/menu-items${query ? `?${query}` : ""}`,
          {
            headers: { Authorization: `Bearer ${tokenData.token}` },
            cache: "no-store",
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch items");

        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Admin Menu Items Fetch Error:", err);
        if (cancelled) return;

        if (err instanceof TypeError || String(err.message).includes("fetch")) {
          setError(
            "Can't reach the server — run 'node index.js' in pizzahub-server.",
          );
        } else {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(fetchItems, search ? 300 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [user, isPending, search, status, category]);

  // Category list (items thekei derive)
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];
  const pendingCount = items.filter((i) => i.status === "pending").length;

  // ============ STATUS CHANGE (approve / reject / inactive) ============
  const handleStatus = async (item, nextStatus) => {
    if (actingId) return;
    setActingId(item._id);

    const toastId = toast.loading(
      nextStatus === "approved"
        ? "Approving item..."
        : nextStatus === "rejected"
          ? "Rejecting item..."
          : "Updating item...",
    );

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(
        `${SERVER_URL}/admin/menu-items/${item._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");

      setItems((prev) =>
        prev.map((row) =>
          row._id === item._id
            ? { ...row, status: nextStatus, reviewedAt: new Date().toISOString() }
            : row,
        ),
      );

      toast.success(
        nextStatus === "approved"
          ? `"${item.name}" is live on the menu!`
          : nextStatus === "rejected"
            ? `"${item.name}" rejected.`
            : `"${item.name}" updated.`,
        { id: toastId },
      );
    } catch (err) {
      console.error("Status Update Error:", err);
      toast.error(err.message || "Something went wrong", { id: toastId });
    } finally {
      setActingId(null);
    }
  };

  // ============ DELETE (inappropriate item) ============
  const handleDelete = async (item) => {
    if (actingId) return;
    setActingId(item._id);

    const toastId = toast.loading("Deleting item...");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(`${SERVER_URL}/admin/menu-items/${item._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to delete item");

      setItems((prev) => prev.filter((row) => row._id !== item._id));
      setConfirmDeleteId(null);
      toast.success(`"${item.name}" deleted.`, { id: toastId });
    } catch (err) {
      console.error("Delete Error:", err);
      toast.error(err.message || "Something went wrong", { id: toastId });
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <Toaster position="top-center" />

      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#B92D24]">Admin Dashboard</p>

          <h1 className="mt-2 text-3xl font-bold text-[#242424]">
            Manage Menu Items
          </h1>

          <p className="mt-2 max-w-2xl text-[#77716C]">
            Review pending submissions, approve or reject them, and remove
            inappropriate items from the platform.
          </p>
        </div>

        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF9E8] px-4 py-2 text-xs font-bold text-[#B07C00] ring-1 ring-[#F0E0BC]">
            {pendingCount} pending review
          </span>
        )}
      </div>

      {/* ============ ERROR STATE ============ */}
      {error && (
        <div className="mb-6 rounded-xl border border-[#F3C9C6] bg-[#FCE8E5] px-4 py-3 text-sm font-medium text-[#B92D24]">
          {error}
        </div>
      )}

      {/* ============ FILTERS ============ */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39A8F]" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item or vendor name..."
            className="h-12 w-full rounded-xl border border-[#E9DDCA] bg-white pl-11 pr-4 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-12 rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm font-bold text-[#242424] outline-none transition focus:border-[#B92D24]"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-12 rounded-xl border border-[#E9DDCA] bg-white px-4 text-sm font-bold text-[#242424] outline-none transition focus:border-[#B92D24]"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* ============ LOADING ============ */}
      {loading && (
        <p className="flex items-center gap-2 text-sm text-[#A39A8F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading menu items...
        </p>
      )}

      {/* ============ EMPTY STATE ============ */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-[#E9DDCA] bg-white p-10 text-center shadow-sm">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#F5EDDF] text-[#B92D24]">
            <Pizza className="h-6 w-6" />
          </span>

          <h3 className="mt-4 font-serif text-2xl font-bold text-[#242424]">
            No menu items found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77716C]">
            {search || status || category
              ? "Try different search or filter values."
              : "Vendor submissions will appear here for review."}
          </p>
        </div>
      )}

      {/* ============ ITEMS TABLE ============ */}
      {!loading && items.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E9DDCA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[#E9DDCA] bg-[#FAF6EE] text-[11px] uppercase tracking-wide text-[#77716C]">
                <tr>
                  <th className="px-5 py-4 font-bold">Item</th>
                  <th className="px-5 py-4 font-bold">Vendor</th>
                  <th className="px-5 py-4 font-bold">Price</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 font-bold">Submitted</th>
                  <th className="px-5 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EDE3D9]">
                {items.map((item) => {
                  const current = item.status || "approved";
                  const busy = actingId === item._id;

                  return (
                    <tr key={item._id} className="align-top">
                      {/* ITEM */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#FAF6EE]">
                            {item.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Pizza className="mx-auto mt-3 h-6 w-6 text-[#f12f2b]/40" />
                            )}
                          </div>

                          <div>
                            <p className="font-bold text-[#242424]">
                              {item.name}
                            </p>

                            <p className="mt-0.5 text-xs text-[#77716C]">
                              {item.category || "Others"}
                              {item.location ? ` · ${item.location}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* VENDOR */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#242424]">
                          {item.vendorName || "Vendor"}
                        </p>

                        <p className="mt-0.5 text-xs text-[#77716C]">
                          {item.vendorEmail || "—"}
                        </p>
                      </td>

                      {/* PRICE */}
                      <td className="px-5 py-4 font-bold text-[#242424]">
                        ${Number(item.price || 0).toFixed(2)}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${STATUS_STYLES[current] || STATUS_STYLES.inactive}`}
                        >
                          {current}
                        </span>
                      </td>

                      {/* DATE */}
                      <td className="px-5 py-4 text-[#77716C]">
                        {formatDate(item.createdAt)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {/* Approve — pending / rejected / inactive theke */}
                          {current !== "approved" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "approved")}
                              className="inline-flex items-center gap-1 rounded-full bg-[#157F3D] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#0F6530] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              {current === "pending" ? "Approve" : "Publish"}
                            </button>
                          )}

                          {/* Reject — pending / approved theke */}
                          {(current === "pending" || current === "approved") && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "rejected")}
                              className="inline-flex items-center gap-1 rounded-full bg-[#B92D24] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#98231D] disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          )}

                          {/* Unpublish — approved item inactive kora */}
                          {current === "approved" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatus(item, "inactive")}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DCCDB8] px-3.5 py-1.5 text-xs font-bold text-[#77716C] transition hover:border-[#242424] hover:text-[#242424] disabled:opacity-50"
                            >
                              Unpublish
                            </button>
                          )}

                          {/* DELETE — two-step confirm (no browser confirm) */}
                          {confirmDeleteId === item._id ? (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDelete(item)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#B92D24] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#98231D] disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                                Confirm
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#DCCDB8] px-3.5 py-1.5 text-xs font-bold text-[#77716C] transition hover:text-[#242424]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setConfirmDeleteId(item._id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DCCDB8] px-3.5 py-1.5 text-xs font-bold text-[#77716C] transition hover:border-[#B92D24] hover:text-[#B92D24] disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )}

                          {busy && (
                            <Loader2 className="h-4 w-4 animate-spin text-[#B92D24]" />
                          )}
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
    </div>
  );
};

export default ManageMenuItemsPage;
