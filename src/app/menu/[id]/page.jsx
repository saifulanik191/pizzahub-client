"use client";

// ============================================================
// CHANGED: Ei file ta ekhon PIZZA DETAILS page (age /groups/[id] e chilo,
// "groups" er nam "menu" kora hoyeche — tai ekhon /menu/[id] e).
// Image 2 theke card e click korle ekhane asbe.
// Data ashe notun /menu-items/:id public API theke (token lagbe na).
// ============================================================

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Pizza,
  MapPin,
  Mail,
  Calendar,
  Minus,
  Plus,
  CheckCircle2,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const PizzaDetails = () => {
  const { id } = useParams();
  const router = useRouter();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============ ORDER STATE (notun — Order button er jonno) ============
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);

  // ============ MENU ITEM FETCH (public — login lagbe na) ============
  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${SERVER_URL}/menu-items/${id}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to fetch item");

        setItem(data);
      } catch (err) {
        console.error("Menu Item Fetch Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchItem();
  }, [id]);

  // ============ ORDER PLACE FUNCTION (notun) ============
  // Customer "Order Now" click korle eta POST /orders call korbe.
  // Login na thakle /login e pathabe. Order pending thakbe — vendor
  // Customer Orders page theke accept/reject korbe.
  const handleOrder = async () => {
    const { data: sessionData } = await authClient.getSession();
    const currentUser = sessionData?.user;

    // Login check
    if (!currentUser) {
      toast.error("Please sign in before placing an order.");
      router.push("/login");
      return;
    }

    setOrdering(true);
    const toastId = toast.loading("Placing your order...");

    try {
      // JWT token
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const res = await fetch(`${SERVER_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData.token}`,
        },
        body: JSON.stringify({
          itemId: item._id,
          itemName: item.name,
          itemImage: item.imageUrl || "",
          price: item.price,
          quantity,
          customerEmail: currentUser.email,
          customerName: currentUser.name || "",
          vendorEmail: item.vendorEmail || "",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to place order");

      toast.success("Order placed! The vendor will accept it shortly.", {
        id: toastId,
      });

      setQuantity(1);
    } catch (err) {
      console.error("Order Error:", err);

      if (err instanceof TypeError || String(err.message).includes("fetch")) {
        toast.error(
          "Can't reach the server — run 'node index.js' in pizzahub-server.",
          { id: toastId },
        );
      } else {
        toast.error(err.message || "Something went wrong", { id: toastId });
      }
    } finally {
      setOrdering(false);
    }
  };

  // ============ LOADING STATE ============
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#f12f2b]" />
      </div>
    );
  }

  // ============ ERROR STATE ============
  if (error || !item) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-12 w-12 text-[#f12f2b]" />

        <h2 className="mt-4 text-xl font-bold text-[#141414]">Oops!</h2>

        <p className="mt-2 text-slate-600">{error || "Item not found"}</p>

        <Link
          href="/menu"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#141414] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12">
      <Toaster position="top-center" />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* ============ BACK BUTTON ============ */}
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#f12f2b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>

        <div className="grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-2">
          {/* ============ ITEM IMAGE ============ */}
          <div className="flex h-72 w-full items-center justify-center overflow-hidden rounded-xl bg-[#FAF6EE] sm:h-[420px]">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Pizza className="h-24 w-24 text-[#f12f2b]/40" />
            )}
          </div>

          {/* ============ ITEM INFO ============ */}
          <div>
            {/* Category badge */}
            <span className="inline-flex items-center rounded-full bg-[#FFF1E2] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#f12f2b]">
              {item.category || "Others"}
            </span>

            <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-0.02em] text-[#141414] sm:text-4xl">
              {item.name}
            </h1>

            {/* Price */}
            <p className="mt-4 text-4xl font-extrabold text-[#f12f2b]">
              ${Number(item.price || 0).toFixed(2)}
            </p>

            {/* Description */}
            <p className="mt-6 leading-7 text-slate-600">
              {item.description || "Freshly made, just for you."}
            </p>

            {/* Meta info (location / vendor / added date) */}
            <div className="mt-8 space-y-3 border-t border-slate-100 pt-6 text-sm text-slate-600">
              {item.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#f12f2b]" />
                  {item.location}
                </p>
              )}

              {item.vendorEmail && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#f12f2b]" />
                  {item.vendorEmail}
                </p>
              )}

              {item.createdAt && (
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#f12f2b]" />
                  Added:{" "}
                  {new Date(item.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>

            {/* ============ ORDER AREA (notun — age "Order Coming Soon" chilo) ============ */}
            <div className="mt-8 border-t border-slate-100 pt-6">
              {/* Quantity stepper */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold uppercase tracking-wide text-slate-500">
                  Qty
                </span>

                <div className="flex items-center gap-2 rounded-full border border-slate-200 px-2 py-1.5">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="grid h-8 w-8 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span className="w-6 text-center font-extrabold text-[#141414]">
                    {quantity}
                  </span>

                  <button
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    disabled={quantity >= 20}
                    className="grid h-8 w-8 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Total price */}
                <span className="text-sm font-bold text-slate-500">
                  Total:{" "}
                  <span className="text-[#f12f2b]">
                    ${(Number(item.price || 0) * quantity).toFixed(2)}
                  </span>
                </span>
              </div>

              {/* ORDER BUTTON */}
              <button
                onClick={handleOrder}
                disabled={ordering}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] px-10 py-4 text-sm font-extrabold uppercase tracking-wide text-[#141414] transition hover:bg-[#f0b400] disabled:opacity-70 sm:w-auto"
              >
                {ordering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Ordering...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Order Now — $
                    {(Number(item.price || 0) * quantity).toFixed(2)}
                  </>
                )}
              </button>

              <p className="mt-3 text-xs text-slate-400">
                The vendor accepts or rejects every order — track the status
                from your My Orders page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PizzaDetails;
