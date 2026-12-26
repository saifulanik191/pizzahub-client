"use client";

// ============================================================
// PAGE: /dashboard/vendor/menu-items  (sidebar: "My Listings")
// Seller's own listing list + approval status badge.
//
// Actions:
//   - View details (public /alllisting/[id] link)
//   - Update -> inline edit form -> PUT /menu-items/:id
//   - Manage availability -> approved <-> inactive toggle (PUT status)
//   - Delete -> two-step inline confirm (browser confirm NA — toast use)
//
// APPROVAL WORKFLOW: new items are saved as "pending" on the server and
// an admin approves/rejects them from Manage Listings. Rejected/pending
// items are hidden from public Browse Listings. Sellers can pause an
// approved listing as "inactive".
// ============================================================

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Tag,
  MapPin,
  Settings,
  Pencil,
  X,
  Check,
  Eye,
  PauseCircle,
  PlayCircle,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { MARKETPLACE_CATEGORIES } from "@/app/lib/categories";
import { formatTaka } from "@/app/lib/currency";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ STATUS BADGE STYLE (approval status onujayi rong) ============
const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const CATEGORIES = MARKETPLACE_CATEGORIES.map((c) => c.title);

const MyMenuItemsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null); // jeta delete hocche
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [togglingId, setTogglingId] = useState(null); // availability toggle
  const [savingId, setSavingId] = useState(null); // edit save hocche

  // ============ INLINE EDIT STATE ============
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  // ============ NIJER SHOB ITEM FETCH ============
  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        setError("");

        // JWT token
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Authentication required. Please login again.");
        }

        // Vendor er jonno dedicated API (server e age theke ache)
        const res = await fetch(
          `${SERVER_URL}/menu-items/vendor/${user.email}`,
          {
            headers: { Authorization: `Bearer ${tokenData.token}` },
            cache: "no-store",
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch items");

        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("My Menu Items Fetch Error:", err);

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

    // Session load howa porjonto + logged in holei fetch
    if (isPending) return;
    if (!user) return;

    fetchItems();
  }, [user, isPending]);

  // Helper: JWT token nite
  const getToken = async () => {
    const { data: tokenData, error: tokenError } = await authClient.token();
    if (tokenError || !tokenData?.token) {
      throw new Error("Authentication required. Please login again.");
    }
    return tokenData.token;
  };

  // Helper: server fetch err message
  const humanError = (err, fallback) => {
    if (err instanceof TypeError || String(err.message).includes("fetch")) {
      return "Can't reach the server — run 'node index.js' in bechakena-server.";
    }
    return err.message || fallback;
  };

  // ============ ITEM DELETE (two-step confirm — browser confirm NA) ============
  const handleDelete = async (item) => {
    if (deletingId) return;
    setDeletingId(item._id);
    const toastId = toast.loading("Deleting...");

    try {
      const token = await getToken();

      const res = await fetch(`${SERVER_URL}/menu-items/${item._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to delete");

      // List theke remove (refetch lagbe na)
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      setConfirmDeleteId(null);

      toast.success("Item deleted!", { id: toastId });
    } catch (err) {
      console.error("Delete Error:", err);
      toast.error(humanError(err, "Something went wrong"), { id: toastId });
    } finally {
      setDeletingId(null);
    }
  };

  // ============ AVAILABILITY TOGGLE (approved <-> inactive) ============
  // Doc: vendor "manage availability" korte parbe. Pending/rejected item
  // er status vendor badolte parbe NA (server 409 dey).
  const handleToggleAvailability = async (item) => {
    if (togglingId) return;
    setTogglingId(item._id);

    const current = item.status || "approved";
    const next = current === "approved" ? "inactive" : "approved";
    const toastId = toast.loading(
      next === "inactive" ? "Pausing item..." : "Republishing item...",
    );

    try {
      const token = await getToken();

      const res = await fetch(`${SERVER_URL}/menu-items/${item._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: next }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to update");

      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, status: next } : i)),
      );

      toast.success(
        next === "inactive"
          ? `"${item.name}" paused — buyers can't order it right now.`
          : `"${item.name}" is live again!`,
        { id: toastId },
      );
    } catch (err) {
      console.error("Availability Toggle Error:", err);
      toast.error(humanError(err, "Something went wrong"), { id: toastId });
    } finally {
      setTogglingId(null);
    }
  };

  // ============ EDIT: form open / change / save ============
  const openEdit = (item) => {
    setEditingId(item._id);
    setEditForm({
      name: item.name || "",
      category: item.category || "",
      description: item.description || "",
      price: String(item.price ?? ""),
      location: item.location || "",
    });
  };

  const closeEdit = () => {
    setEditingId(null);
  };

  const handleEditChange = (field, value) =>
    setEditForm((prev) => ({ ...prev, [field]: value }));

  const handleSaveEdit = async (item) => {
    if (savingId) return;

    // Client-side validation (server o validate kore)
    if (!editForm.name.trim()) {
      toast.error("Item name can't be empty.");
      return;
    }
    if (!editForm.category.trim()) {
      toast.error("Please choose a category.");
      return;
    }
    if (!(Number(editForm.price) > 0)) {
      toast.error("Price must be greater than 0.");
      return;
    }

    setSavingId(item._id);
    const toastId = toast.loading("Saving changes...");

    try {
      const token = await getToken();

      const res = await fetch(`${SERVER_URL}/menu-items/${item._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editForm.name.trim(),
          category: editForm.category.trim(),
          description: editForm.description.trim(),
          price: Number(editForm.price),
          location: editForm.location.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to update item");

      setItems((prev) =>
        prev.map((i) =>
          i._id === item._id
            ? {
                ...i,
                name: editForm.name.trim(),
                category: editForm.category.trim(),
                description: editForm.description.trim(),
                price: Number(editForm.price),
                location: editForm.location.trim(),
              }
            : i,
        ),
      );

      setEditingId(null);
      toast.success(`"${editForm.name.trim()}" updated!`, { id: toastId });
    } catch (err) {
      console.error("Update Error:", err);
      toast.error(humanError(err, "Something went wrong"), { id: toastId });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER ============ */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#15493A]">
            Seller Hub
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#14201C] sm:text-5xl">
            My Listings
          </h1>

          <p className="mt-2 text-[#5C6B65]">
            Update, pause, or remove your items. New submissions need admin
            approval first.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E3DCD0] bg-white px-5 py-3 text-sm font-bold text-[#14201C] shadow-sm transition hover:border-[#15493A] hover:text-[#15493A]"
        >
          <Settings className="h-4 w-4" />
          Edit profile
        </Link>
      </div>

      {/* ============ YOUR LISTINGS CARD ============ */}
      <div className="rounded-2xl border border-[#E3DCD0] bg-white p-6 shadow-sm sm:p-8">
        {/* Card header: title + Add item button */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#14201C]">
              Your listings
            </h2>

            <p className="mt-1 text-sm text-[#5C6B65]">
              Approved listings appear in Browse Listings.
            </p>
          </div>

          <Link
            href="/dashboard/vendor/add-menu-item"
            className="inline-flex items-center gap-2 rounded-lg bg-[#15493A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#103A2F]"
          >
            <Plus className="h-4 w-4" />
            Add item
          </Link>
        </div>

        <div className="mt-6 border-t border-[#EFEBE3]" />

        {/* ============ LOADING STATE ============ */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#15493A]" />
            <p className="mt-3 text-sm text-[#5C6B65]">Loading your items...</p>
          </div>
        )}

        {/* ============ ERROR STATE (server off hole) ============ */}
        {!loading && error && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
              <AlertCircle className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#14201C]">
              We couldn&apos;t load your items
            </h3>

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
        {!loading && !error && items.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[#EEF5F2] text-[#15493A]">
              <Tag className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#14201C]">
              You haven&apos;t added any listings yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#5C6B65]">
              Add your first listing — it goes to admin review, then appears in
              Browse Listings.
            </p>

            <Link
              href="/dashboard/vendor/add-menu-item"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
            >
              <Plus className="h-4 w-4" />
              Add first item
            </Link>
          </div>
        )}

        {/* ============ ITEM LIST ============ */}
        {!loading && !error && items.length > 0 && (
          <ul className="divide-y divide-[#EFEBE3]">
            {items.map((item) => {
              const status = (item.status || "approved").toLowerCase();
              const badgeStyle = STATUS_STYLES[status] || STATUS_STYLES.approved;
              const isEditing = editingId === item._id;
              const busySaving = savingId === item._id;
              const busyToggling = togglingId === item._id;

              return (
                <li key={item._id} className="py-4">
                  {/* ============ ROW (view mode) ============ */}
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Thumbnail */}
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F7F4EE]">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Tag className="h-6 w-6 text-[#15493A]/50" />
                        </div>
                      )}
                    </div>

                    {/* Name + price + meta */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="truncate font-bold text-[#14201C]">
                          {item.name}
                        </h3>

                        <span className="text-sm font-semibold text-[#5C6B65]">
                          {formatTaka(item.price)}
                        </span>
                      </div>

                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8A9691]">
                        <span>{item.category || "Others"}</span>
                        {item.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {item.location}
                          </span>
                        )}
                      </p>
                    </div>

                    {/* STATUS BADGE + ACTIONS */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${badgeStyle}`}
                      >
                        {status}
                      </span>

                      {/* View (public details) */}
                      <Link
                        href={`/alllisting/${item._id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#14201C] hover:text-[#14201C]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>

                      {/* Edit */}
                      {!isEditing && (
                        <button
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#15493A] hover:text-[#15493A]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      )}

                      {/* Availability toggle — approved <-> inactive */}
                      {(status === "approved" || status === "inactive") && (
                        <button
                          onClick={() => handleToggleAvailability(item)}
                          disabled={busyToggling}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-[#14201C] hover:text-[#14201C] disabled:opacity-50"
                        >
                          {busyToggling ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : status === "approved" ? (
                            <PauseCircle className="h-3.5 w-3.5" />
                          ) : (
                            <PlayCircle className="h-3.5 w-3.5" />
                          )}
                          {status === "approved" ? "Pause" : "Activate"}
                        </button>
                      )}

                      {/* Delete — two-step inline confirm (browser confirm NA) */}
                      {confirmDeleteId === item._id ? (
                        <>
                          <button
                            onClick={() => handleDelete(item)}
                            disabled={deletingId === item._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#15493A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F] disabled:opacity-50"
                          >
                            {deletingId === item._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Confirm
                          </button>

                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6B65] transition hover:text-[#14201C]"
                          >
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(item._id)}
                          disabled={deletingId === item._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DCD0] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6B65] transition hover:border-rose-300 hover:text-rose-600 disabled:opacity-50"
                        >
                          {deletingId === item._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ============ INLINE EDIT FORM ============ */}
                  {isEditing && (
                    <div className="mt-4 rounded-xl border border-[#E3DCD0] bg-[#F7F4EE] p-4 sm:p-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Name */}
                        <div>
                          <label
                            htmlFor={`edit-name-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                          >
                            Item name *
                          </label>
                          <input
                            id={`edit-name-${item._id}`}
                            type="text"
                            value={editForm.name}
                            onChange={(e) =>
                              handleEditChange("name", e.target.value)
                            }
                            maxLength={80}
                            className="h-11 w-full rounded-lg border border-[#E3DCD0] bg-white px-3 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label
                            htmlFor={`edit-category-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                          >
                            Category *
                          </label>
                          <select
                            id={`edit-category-${item._id}`}
                            value={editForm.category}
                            onChange={(e) =>
                              handleEditChange("category", e.target.value)
                            }
                            className="h-11 w-full rounded-lg border border-[#E3DCD0] bg-white px-3 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
                          >
                            <option value="">Choose category</option>
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Price */}
                        <div>
                          <label
                            htmlFor={`edit-price-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                          >
                            Price ($) *
                          </label>
                          <input
                            id={`edit-price-${item._id}`}
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={editForm.price}
                            onChange={(e) =>
                              handleEditChange("price", e.target.value)
                            }
                            className="h-11 w-full rounded-lg border border-[#E3DCD0] bg-white px-3 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
                          />
                        </div>

                        {/* Location */}
                        <div>
                          <label
                            htmlFor={`edit-location-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                          >
                            Location (area / city)
                          </label>
                          <input
                            id={`edit-location-${item._id}`}
                            type="text"
                            value={editForm.location}
                            onChange={(e) =>
                              handleEditChange("location", e.target.value)
                            }
                            maxLength={80}
                            placeholder="e.g. Dhanmondi, Dhaka"
                            className="h-11 w-full rounded-lg border border-[#E3DCD0] bg-white px-3 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
                          />
                        </div>

                        {/* Description */}
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`edit-desc-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
                          >
                            Description
                          </label>
                          <textarea
                            id={`edit-desc-${item._id}`}
                            rows={3}
                            value={editForm.description}
                            onChange={(e) =>
                              handleEditChange("description", e.target.value)
                            }
                            maxLength={500}
                            className="w-full rounded-lg border border-[#E3DCD0] bg-white px-3 py-2.5 text-sm text-[#14201C] outline-none transition focus:border-[#15493A]"
                          />
                        </div>
                      </div>

                      {/* Save / Cancel */}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleSaveEdit(item)}
                          disabled={busySaving}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F] disabled:opacity-50"
                        >
                          {busySaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Save changes
                        </button>

                        <button
                          onClick={closeEdit}
                          disabled={busySaving}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E3DCD0] bg-white px-5 py-2.5 text-sm font-bold text-[#14201C] transition hover:bg-[#F7F4EE] disabled:opacity-50"
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </button>

                        <p className="text-xs text-[#8A9691]">
                          Approval status doesn&apos;t change when you edit.
                        </p>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Total count */}
      {!loading && !error && items.length > 0 && (
        <p className="mt-4 text-sm text-[#8A9691]">
          Showing{" "}
          <span className="font-bold text-[#14201C]">{items.length}</span>{" "}
          {items.length === 1 ? "item" : "items"} in your listings.
        </p>
      )}
    </div>
  );
};

export default MyMenuItemsPage;
