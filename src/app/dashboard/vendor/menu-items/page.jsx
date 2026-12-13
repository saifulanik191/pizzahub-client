"use client";

// ============================================================
// NEW PAGE: /dashboard/vendor/menu-items  (sidebar e "My Menu Items")
// Ei page ta IMAGE onujayi banano hoise — vendor j j pizza item
// add koreche shob ekhane list hishebe dekhabe, sathe APPROVAL STATUS
// badge (approved/pending/rejected) ar Delete button.
//
// APPROVAL METHOD (future use): item er sathe ekhon "status" field ashe
// (server e save hocche, default "approved"). Ekhon approval system NA —
// tai shob item auto approved. Admin approval add korle shudhu server e
// default "pending" + menu list e filter korte hobe, UI ready ache.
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
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ STATUS BADGE STYLE (approval status onujayi rong) ============
const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  rejected: "bg-rose-50 text-rose-700 ring-rose-100",
};

const MyMenuItemsPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null); // jeta delete hocche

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

  // ============ ITEM DELETE ============
  const handleDelete = async (item) => {
    const ok = window.confirm(`Delete "${item.name}"? This cannot be undone.`);
    if (!ok) return;

    setDeletingId(item._id);
    const toastId = toast.loading("Deleting...");

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(`${SERVER_URL}/menu-items/${item._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenData.token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete");

      // List theke remove (refetch lagbe na)
      setItems((prev) => prev.filter((i) => i._id !== item._id));

      toast.success("Item deleted!", { id: toastId });
    } catch (err) {
      console.error("Delete Error:", err);

      if (err instanceof TypeError || String(err.message).includes("fetch")) {
        toast.error(
          "Can't reach the server — run 'node index.js' in pizzahub-server.",
          { id: toastId },
        );
      } else {
        toast.error(err.message || "Something went wrong", { id: toastId });
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER (image er moton) ============ */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
            Your Pizzeria
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold text-[#242424] sm:text-5xl">
            My Menu Items
          </h1>

          <p className="mt-2 text-[#77716C]">
            Here&apos;s what&apos;s happening at your shop today.
          </p>
        </div>

        {/* NOTE: kono profile page ekhono nei — tai ta /dashboard e nicche.
            Profile page banaleo shudhu ei link change korte hobe. */}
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
              Add your first pizza — it will show up in Browse Menu right away.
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
              // Approval status (missing hole "approved" — approval system ekhono nei)
              const status = (item.status || "approved").toLowerCase();
              const badgeStyle =
                STATUS_STYLES[status] || STATUS_STYLES.approved;

              return (
                <li
                  key={item._id}
                  className="flex flex-wrap items-center gap-4 py-4"
                >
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

                  {/* APPROVAL STATUS BADGE + DELETE */}
                  <div className="flex items-center gap-3">
                    {/* ============ APPROVAL BADGE (future approval system er jonno) ============ */}
                    <span
                      className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide ring-1 ${badgeStyle}`}
                    >
                      {status}
                    </span>

                    <button
                      onClick={() => handleDelete(item)}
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
                  </div>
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
