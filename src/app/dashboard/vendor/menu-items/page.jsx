"use client";

// ============================================================
// PAGE: /dashboard/vendor/menu-items  (sidebar e "My Menu Items")
// Vendor er nijer shob item list + approval status badge.
//
// Actions (doc onujayi):
//   - View details (public /menu/[id] link)
//   - Update -> inline edit form -> PUT /menu-items/:id
//   - Manage availability -> approved <-> inactive toggle (PUT status)
//   - Delete -> two-step inline confirm (browser confirm NA — toast use)
//
// APPROVAL WORKFLOW: notun item server e "pending" hoy, admin Manage
// Menu Items theke approve/reject kore. Rejected/pending item public
// menu e dekhay NA. Vendor nijer approved item "inactive" (paused)
// korte parbe — seta availability manage.
// ============================================================

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Pizza,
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

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ STATUS BADGE STYLE (approval status onujayi rong) ============
const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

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
            "Can't reach the server — run 'node index.js' in pizzahub-server.",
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
      return "Can't reach the server — run 'node index.js' in pizzahub-server.";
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
          ? `"${item.name}" paused — customers can't order it now.`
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
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
            Your Pizzeria
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#242424] sm:text-5xl">
            My Menu Items
          </h1>

          <p className="mt-2 text-[#77716C]">
            Update, pause, or remove your items. New submissions need admin
            approval first.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E9DDCA] bg-white px-5 py-3 text-sm font-bold text-[#242424] shadow-sm transition hover:border-[#B92D24] hover:text-[#B92D24]"
        >
          <Settings className="h-4 w-4" />
          Edit profile
        </Link>
      </div>

      {/* ============ YOUR MENU CARD ============ */}
      <div className="rounded-2xl border border-[#E9DDCA] bg-white p-6 shadow-sm sm:p-8">
        {/* Card header: title + Add item button */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#242424]">
              Your menu
            </h2>

            <p className="mt-1 text-sm text-[#77716C]">
              Approved items appear in Browse Menu.
            </p>
          </div>

          <Link
            href="/dashboard/vendor/add-menu-item"
            className="inline-flex items-center gap-2 rounded-lg bg-[#B92D24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#98231D]"
          >
            <Plus className="h-4 w-4" />
            Add item
          </Link>
        </div>

        <div className="mt-6 border-t border-[#EDE3D9]" />

        {/* ============ LOADING STATE ============ */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#B92D24]" />
            <p className="mt-3 text-sm text-[#77716C]">Loading your items...</p>
          </div>
        )}

        {/* ============ ERROR STATE (server off hole) ============ */}
        {!loading && error && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
              <AlertCircle className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#242424]">
              We couldn&apos;t load your items
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#77716C]">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
            >
              Reload
            </button>
          </div>
        )}

        {/* ============ EMPTY STATE ============ */}
        {!loading && !error && items.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[#FCE8E5] text-[#B92D24]">
              <Pizza className="h-7 w-7" />
            </span>

            <h3 className="mt-4 font-bold text-[#242424]">
              You haven&apos;t added any items yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#77716C]">
              Add your first pizza — it goes to admin review, then appears in
              Browse Menu.
            </p>

            <Link
              href="/dashboard/vendor/add-menu-item"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D]"
            >
              <Plus className="h-4 w-4" />
              Add first item
            </Link>
          </div>
        )}

        {/* ============ ITEM LIST ============ */}
        {!loading && !error && items.length > 0 && (
          <ul className="divide-y divide-[#EDE3D9]">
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
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#FAF6EE]">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Pizza className="h-6 w-6 text-[#B92D24]/50" />
                        </div>
                      )}
                    </div>

                    {/* Name + price + meta */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h3 className="truncate font-bold text-[#242424]">
                          {item.name}
                        </h3>

                        <span className="text-sm font-semibold text-[#77716C]">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>
                      </div>

                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A39A8F]">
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
                        href={`/menu/${item._id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDCA] bg-white px-3.5 py-2 text-xs font-bold text-[#77716C] transition hover:border-[#242424] hover:text-[#242424]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>

                      {/* Edit */}
                      {!isEditing && (
                        <button
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDCA] bg-white px-3.5 py-2 text-xs font-bold text-[#77716C] transition hover:border-[#B92D24] hover:text-[#B92D24]"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDCA] bg-white px-3.5 py-2 text-xs font-bold text-[#77716C] transition hover:border-[#242424] hover:text-[#242424] disabled:opacity-50"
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
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B92D24] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#98231D] disabled:opacity-50"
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
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDCA] bg-white px-3.5 py-2 text-xs font-bold text-[#77716C] transition hover:text-[#242424]"
                          >
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(item._id)}
                          disabled={deletingId === item._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDCA] bg-white px-3.5 py-2 text-xs font-bold text-[#77716C] transition hover:border-rose-300 hover:text-rose-600 disabled:opacity-50"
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
                    <div className="mt-4 rounded-xl border border-[#E9DDCA] bg-[#FAF6EE] p-4 sm:p-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Name */}
                        <div>
                          <label
                            htmlFor={`edit-name-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#77716C]"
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
                            className="h-11 w-full rounded-lg border border-[#E9DDCA] bg-white px-3 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label
                            htmlFor={`edit-category-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#77716C]"
                          >
                            Category *
                          </label>
                          <select
                            id={`edit-category-${item._id}`}
                            value={editForm.category}
                            onChange={(e) =>
                              handleEditChange("category", e.target.value)
                            }
                            className="h-11 w-full rounded-lg border border-[#E9DDCA] bg-white px-3 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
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
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#77716C]"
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
                            className="h-11 w-full rounded-lg border border-[#E9DDCA] bg-white px-3 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
                          />
                        </div>

                        {/* Location */}
                        <div>
                          <label
                            htmlFor={`edit-location-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#77716C]"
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
                            className="h-11 w-full rounded-lg border border-[#E9DDCA] bg-white px-3 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
                          />
                        </div>

                        {/* Description */}
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`edit-desc-${item._id}`}
                            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#77716C]"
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
                            className="w-full rounded-lg border border-[#E9DDCA] bg-white px-3 py-2.5 text-sm text-[#242424] outline-none transition focus:border-[#B92D24]"
                          />
                        </div>
                      </div>

                      {/* Save / Cancel */}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleSaveEdit(item)}
                          disabled={busySaving}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#98231D] disabled:opacity-50"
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
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E9DDCA] bg-white px-5 py-2.5 text-sm font-bold text-[#242424] transition hover:bg-[#FFF1E2] disabled:opacity-50"
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </button>

                        <p className="text-xs text-[#96877B]">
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
        <p className="mt-4 text-sm text-[#A39A8F]">
          Showing{" "}
          <span className="font-bold text-[#242424]">{items.length}</span>{" "}
          {items.length === 1 ? "item" : "items"} in your menu.
        </p>
      )}
    </div>
  );
};

export default MyMenuItemsPage;
