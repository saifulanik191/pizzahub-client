"use client";

// ============================================================
// LISTING DETAILS PAGE — /menu/[id]
// Clicking a card opens this page.
// Data comes from the public /menu-items/:id API (no token needed).
//
// ORDER FORM: Delivery Date, Delivery Address, Additional Message.
// Buyer / seller / item are detected server-side — the client only
// sends the form fields. Admin accounts can't order, and sellers
// can't order their own listing (server returns 403; checked here too).
// ============================================================

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Tag,
  MapPin,
  Mail,
  Calendar,
  Minus,
  Plus,
  CheckCircle2,
  Store,
  MessageSquare,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { isApprovedSeller, normalizeRole } from "@/app/lib/roles";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const ListingDetails = () => {
  const { id } = useParams();
  const router = useRouter();

  // ============ SESSION (seller details page block korar jonno) ============
  const { data: session, isPending: sessionPending } = authClient.useSession();
  // Canonical role: user / seller / admin (legacy customer/vendor normalized)
  const currentRole = session?.user ? normalizeRole(session.user.role) : null;
  const currentSellerApproved = isApprovedSeller(session?.user);

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============ ORDER STATE ============
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);

  // ============ ORDER FORM FIELDS (doc requirement) ============
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");

  // ============ GALLERY (multiple images support) ============
  // User j image select korbe shetai state — baki somoy gallery[0] default.
  // (Effect er budite setState kora jabe na — derived value hishebe thakbe.)
  const [selectedImage, setSelectedImage] = useState("");

  // ============ LISTING DETAILS FETCH (public — login not required) ============
  useEffect(() => {
    if (sessionPending) return;

    // Seller accounts can't open the buyer ordering page.
    // (Render e seller block state agei handle hoy, tai fetch skip.)
    if (currentRole === "seller") {
      return;
    }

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
        console.error("Listing Fetch Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchItem();
  }, [id, sessionPending, currentRole]);

  // Gallery images: images[] thakle sheta, nahole single imageUrl
  const gallery = useMemo(() => {
    if (!item) return [];
    if (Array.isArray(item.images) && item.images.length > 0)
      return item.images;
    return item.imageUrl ? [item.imageUrl] : [];
  }, [item]);

  // Selected image derive hoccho (state + gallery theke) — effect lagbe na
  const activeImage =
    selectedImage && gallery.includes(selectedImage)
      ? selectedImage
      : gallery[0] || "";
  // ============ ORDER PLACE FUNCTION ============
  // Clicking "Order Now" calls POST /orders.
  // If not logged in, redirect to /login. The order starts as pending;
  // the seller accepts or rejects it from the Seller Orders page.
  const handleOrder = async () => {
    const { data: sessionData } = await authClient.getSession();
    const currentUser = sessionData?.user;

    // Login check
    if (!currentUser) {
      toast.error("Please sign in before placing an order.");
      router.push("/login");
      return;
    }

    // ============ FORM VALIDATION (client + server duijayge) ============
    if (!deliveryDate) {
      toast.error("Please choose a delivery date.");
      return;
    }

    if (!deliveryAddress.trim()) {
      toast.error("Please enter a delivery address.");
      return;
    }

    // Quick role checks (server o enforce kore)
    const currentUserRole = normalizeRole(currentUser.role);
    if (currentUserRole === "admin") {
      toast.error("Admin accounts can't place orders.");
      return;
    }

    if (currentUserRole === "seller") {
      toast.error("Seller accounts can't place buyer orders from this page.");
      return;
    }

    if (item?.vendorEmail && item.vendorEmail === currentUser.email) {
      toast.error("You can't order your own listing.");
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
          // Item + price server theke nire (client er dawa na) —
          // ekhane shudhu id + quantity + form fields pathano hocche.
          itemId: item._id,
          quantity,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to place order");

      toast.success(
        data.message || "Order placed! The seller will accept it shortly.",
        { id: toastId },
      );

      setQuantity(1);
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
    } catch (err) {
      console.error("Order Error:", err);

      if (err instanceof TypeError || String(err.message).includes("fetch")) {
        toast.error(
          "Can't reach the server — run 'node index.js' in bechakena-server.",
          { id: toastId },
        );
      } else {
        toast.error(err.message || "Something went wrong", { id: toastId });
      }
    } finally {
      setOrdering(false);
    }
  };

  // ============ SELLER BLOCKED FROM DETAILS PAGE ============
  if (!sessionPending && currentRole === "seller") {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-12 w-12 text-[#21614F]" />

        <h2 className="mt-4 text-xl font-bold text-[#14201C]">
          Ordering is available to buyers only
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          {currentSellerApproved
            ? "Seller accounts can't use the buyer ordering page. Manage your listings and buyer orders from the Seller Dashboard."
            : "Your seller account is pending admin approval, so buyer ordering and seller tools are locked for now. Check your application status from the Seller Dashboard."}
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#14201C] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Listings
          </Link>

          <Link
            href={
              currentSellerApproved
                ? "/dashboard/vendor/orders"
                : "/dashboard/vendor"
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E3DCD0] px-5 py-2.5 text-sm font-semibold text-[#14201C] transition hover:border-[#15493A] hover:text-[#15493A]"
          >
            {currentSellerApproved ? "Seller Orders" : "Seller Dashboard"}
          </Link>
        </div>
      </div>
    );
  }

  // ============ LOADING STATE ============
  if (sessionPending || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#21614F]" />
      </div>
    );
  }

  // ============ ERROR STATE ============
  if (error || !item) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-12 w-12 text-[#21614F]" />

        <h2 className="mt-4 text-xl font-bold text-[#14201C]">Oops!</h2>

        <p className="mt-2 text-slate-600">{error || "Item not found"}</p>

        <Link
          href="/menu"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#14201C] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  // Only approved + active item orderable (server o enforce kore)
  const orderable = !item.status || item.status === "approved";

  return (
    <div className="min-h-screen bg-white py-12">
      <Toaster position="top-center" />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* ============ BACK BUTTON ============ */}
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#21614F]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>

        <div className="grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-2">
          {/* ============ ITEM IMAGE GALLERY ============ */}
          <div>
            <div className="flex h-72 w-full items-center justify-center overflow-hidden rounded-xl bg-[#F7F4EE] sm:h-[420px]">
              {activeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeImage}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Tag className="h-24 w-24 text-[#21614F]/40" />
              )}
            </div>

            {/* Multiple image thumbnails (jodi thake) */}
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {gallery.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedImage(src)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      activeImage === src
                        ? "border-[#21614F]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                    aria-label="View image"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${item.name} thumbnail`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ============ ITEM INFO ============ */}
          <div>
            {/* Category badge + availability */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#F7F4EE] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#21614F]">
                {item.category || "Others"}
              </span>

              {!orderable && (
                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  {item.status || "unavailable"}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-0.02em] text-[#14201C] sm:text-4xl">
              {item.name}
            </h1>

            {/* Price */}
            <p className="mt-4 text-4xl font-extrabold text-[#21614F]">
              ${Number(item.price || 0).toFixed(2)}
            </p>

            {/* Description */}
            <p className="mt-6 leading-7 text-slate-600">
              {item.description || "The seller hasn't added a description yet."}
            </p>

            {/* Meta info (location / seller / added date) */}
            <div className="mt-8 space-y-3 border-t border-slate-100 pt-6 text-sm text-slate-600">
              {item.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#21614F]" />
                  {item.location}
                </p>
              )}

              {(item.vendorName || item.vendorEmail) && (
                <p className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-[#21614F]" />
                  {item.vendorName || "Seller"}
                  {item.vendorEmail ? (
                    <span className="flex items-center gap-1 text-slate-400">
                      <Mail className="h-3.5 w-3.5" />
                      {item.vendorEmail}
                    </span>
                  ) : null}
                </p>
              )}

              {item.createdAt && (
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#21614F]" />
                  Added:{" "}
                  {new Date(item.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>

            {/* ============ ORDER AREA (form + quantity + button) ============ */}
            <div className="mt-8 border-t border-slate-100 pt-6">
              {orderable ? (
                <>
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

                      <span className="w-6 text-center font-extrabold text-[#14201C]">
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
                      <span className="text-[#21614F]">
                        ${(Number(item.price || 0) * quantity).toFixed(2)}
                      </span>
                    </span>
                  </div>

                  {/* ============ ORDER FORM FIELDS ============ */}
                  <div className="mt-5 space-y-4">
                    {/* Delivery Date */}
                    <div>
                      <label
                        htmlFor="deliveryDate"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500"
                      >
                        Delivery date *
                      </label>

                      <input
                        id="deliveryDate"
                        type="date"
                        min={today}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm text-[#14201C] outline-none transition focus:border-[#21614F]"
                      />
                    </div>

                    {/* Delivery Address */}
                    <div>
                      <label
                        htmlFor="deliveryAddress"
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500"
                      >
                        Delivery address *
                      </label>

                      <input
                        id="deliveryAddress"
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House, road, area, city..."
                        maxLength={200}
                        className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm text-[#14201C] outline-none transition focus:border-[#21614F]"
                      />
                    </div>

                    {/* Additional Message */}
                    <div>
                      <label
                        htmlFor="orderMessage"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Additional message / special instructions
                      </label>

                      <textarea
                        id="orderMessage"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Pickup time, preferred colour, any questions..."
                        maxLength={500}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-[#14201C] outline-none transition focus:border-[#21614F]"
                      />
                    </div>
                  </div>

                  {/* ORDER BUTTON */}
                  <button
                    onClick={handleOrder}
                    disabled={ordering}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E39A3B] px-10 py-4 text-sm font-extrabold uppercase tracking-wide text-[#14201C] transition hover:bg-[#f0b400] disabled:opacity-70 sm:w-auto"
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
                    The seller accepts or rejects every order — track the status
                    from your My Orders page.
                  </p>
                </>
              ) : (
                /* Not approved / inactive — orderable NA */
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">
                  This item isn&apos;t available for ordering right now.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetails;
