"use client";

// ============================================================
// NEW PAGE: /dashboard/vendor/add-menu-item
// Ei page ta IMAGE 1 er design onujayi banano hoise — vendor ekhane
// pizza item (ar chaile notun category) add korbe.
//
// IMPORTANT: Approval / conditional system EKHONO add kora hoyni.
//            Vendor submit korlei item ta directly /menu-items e chole jabe
//            ar main site er menu page e chole ashbe.
// ============================================================

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import { ArrowRight, ArrowLeft, Crown, Loader2, Pizza } from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import { getSubscriptionStatus } from "@/app/lib/payment";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// ============ DEFAULT CATEGORY (jodi kono category na thake, tahole ei gulo dropdown e thakbe) ============
const FALLBACK_CATEGORIES = [
  "Classic Pizzas",
  "Veg Pizzas",
  "Non-Veg Pizzas",
  "Italian Pizzas",
];

// Special value — select e eta choose korle "new category" input khule ashe
const NEW_CATEGORY_OPTION = "__new_category__";

const AddMenuItemPage = () => {
  // ============ FORM STATE ============
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  // CHANGED: "Image URL" text input er bodol e ekhon file upload (imgbb)
  // — file select korle submit er somoy /api/upload-image e jabe,
  // tarpor oi image URL ta item save hobe.
  const [imageFile, setImageFile] = useState(null);

  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // ============ SUBSCRIPTION STATUS (Free plan max 3 active item) ============
  // Backend eo limit check kore (POST /menu-items), ekhane shudhu
  // vendor ke age thekei janate banner dekhabe.
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) return;

        const status = await getSubscriptionStatus(tokenData.token);
        setSubscription(status);
      } catch (err) {
        // Plan status na peleo form kaj korbe — backend-i limit enforce kore
        console.error("Subscription status error:", err);
      }
    };

    fetchSubscription();
  }, []);

  // ============ CATEGORY LIST FETCH (dropdown er jonno) ============
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/categories`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (res.ok && Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setCategory(data[0]); // prothom category default select
        } else {
          // Server e kono category na thakle default list
          setCategories(FALLBACK_CATEGORIES);
          setCategory(FALLBACK_CATEGORIES[0]);
        }
      } catch {
        setCategories(FALLBACK_CATEGORIES);
        setCategory(FALLBACK_CATEGORIES[0]);
      }
    };

    fetchCategories();
  }, []);

  // ============ CATEGORY SELECT CHANGE ============
  const handleCategoryChange = (e) => {
    const value = e.target.value;

    if (value === NEW_CATEGORY_OPTION) {
      setIsNewCategory(true);
      setCategory("");
    } else {
      setIsNewCategory(false);
      setNewCategoryName("");
      setCategory(value);
    }
  };

  // ============ SUBMIT FUNCTION ============
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget; // file input ta pore reset korte lagbe

    // Basic validation
    if (!name.trim()) return toast.error("Please enter an item name.");
    if (isNewCategory && !newCategoryName.trim())
      return toast.error("Please enter a name for the new category.");
    if (!category && !isNewCategory) return toast.error("Please select a category.");
    if (!price || Number(price) <= 0)
      return toast.error("Please enter a valid price.");

    setSubmitting(true);
    const toastId = toast.loading("Saving menu item...");

    try {
      // JWT token (vendor login thaklei ei page e ashte pare)
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication required. Please login again.");
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      };

      // ============ IMAGE UPLOAD TO IMGBB (optional) ============
      // File thakle age /api/upload-image route e pathabo (same jayga theke
      // signup page o upload kore), tarpor oi URL ta item er sathe save hobe.
      let uploadedImageUrl = "";

      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", imageFile);

        const uploadResponse = await fetch("/api/upload-image", {
          method: "POST",
          body: uploadFormData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(uploadResult.message || "Image upload failed.");
        }

        uploadedImageUrl = uploadResult.imageUrl;
      }

      let finalCategory = category;

      // Notun category create korte hole age seta save korbo
      if (isNewCategory) {
        const catRes = await fetch(`${SERVER_URL}/categories`, {
          method: "POST",
          headers,
          body: JSON.stringify({ name: newCategoryName.trim() }),
        });
        const catData = await catRes.json();
        if (!catRes.ok) throw new Error(catData.message || "Category add failed");
        finalCategory = catData.name;
      }

      // ============ ITEM SAVE (server e status "pending" — admin approve korbe) ============
      const sessionRes = await authClient.getSession();
      const user = sessionRes?.data?.user;

      const itemRes = await fetch(`${SERVER_URL}/menu-items`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: name.trim(),
          category: finalCategory,
          description: description.trim(),
          price: Number(price),
          location: location.trim(),
          imageUrl: uploadedImageUrl, // imgbb upload er URL (blank hole blank)
          vendorEmail: user?.email || "",
          vendorName: user?.name || "",
        }),
      });

      const itemData = await itemRes.json();
      if (!itemRes.ok)
        throw new Error(itemData.message || "Failed to save menu item");

      toast.success(
        itemData.message ||
          "Submitted! Your item is pending admin approval before customers can see it.",
        { id: toastId },
      );

      // ============ FORM RESET ============
      setName("");
      setDescription("");
      setPrice("");
      setLocation("");
      setImageFile(null);
      form.reset(); // file input er value porishkar korte (controlled na)
      setIsNewCategory(false);
      setNewCategoryName("");
      setCategory(finalCategory);
    } catch (err) {
      console.error("Add Menu Item Error:", err);

      // ============ FRIENDLY ERROR (network problem hole) ============
      // Browser "Failed to fetch" dey jokhon API server (localhost:8000) i running na
      if (err instanceof TypeError || String(err.message).includes("fetch")) {
        toast.error(
          "Can't reach the server — run 'node index.js' in pizzahub-server, then try again.",
          { id: toastId },
        );
      } else {
        toast.error(err.message || "Something went wrong", { id: toastId });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Toaster position="top-center" />

      {/* ============ PAGE HEADER (Image 1 er moton) ============ */}
      <div className="mb-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B92D24]">
          Your Pizzeria
        </p>

        <h1 className="mt-3 font-serif text-4xl font-bold text-[#242424] sm:text-5xl">
          Add Menu Item
        </h1>

        <p className="mt-2 text-[#77716C]">
          New items go to admin review first — they appear in Browse Menu once
          approved.
        </p>
      </div>

      {/* ============ FREE PLAN LIMIT BANNER ============ */}
      {subscription && !subscription.premium && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FFC107] bg-[#FFF9E8] p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFC107] text-[#B92D24]">
              <Crown className="h-5 w-5" />
            </span>

            <div>
              <p className="text-sm font-bold text-[#242424]">
                Free plan — up to {subscription.activeItemLimit || 3} active
                menu items
              </p>

              <p className="mt-0.5 text-xs text-[#77716C]">
                Upgrade to Premium for unlimited items, the Premium badge and
                featured placement.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/vendor/subscription"
            className="inline-flex items-center gap-2 rounded-full bg-[#B92D24] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#98231D]"
          >
            Upgrade
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* ============ FORM CARD ============ */}
      <div className="rounded-2xl border border-[#E9DDCA] bg-white p-6 shadow-sm sm:p-10">
        <h2 className="font-serif text-2xl font-bold text-[#242424] sm:text-3xl">
          Add something delicious
        </h2>

        {/* NOTE: approval system na, tai text o change kora hoise */}
        <p className="mt-2 text-sm text-[#77716C]">
          As soon as you save it, the item appears on the menu for customers.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* ---- ROW 1: Item name + Category ---- */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Item name */}
            <div>
              <label
                htmlFor="item-name"
                className="block text-sm font-semibold text-[#242424]"
              >
                Item name
              </label>

              <input
                id="item-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunday Sausage"
                className="mt-2 w-full rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm text-[#242424] outline-none transition placeholder:text-[#A39A8F] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
              />
            </div>

            {/* Category dropdown */}
            <div>
              <label
                htmlFor="item-category"
                className="block text-sm font-semibold text-[#242424]"
              >
                Category
              </label>

              <select
                id="item-category"
                value={isNewCategory ? NEW_CATEGORY_OPTION : category}
                onChange={handleCategoryChange}
                className="mt-2 w-full rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm font-semibold text-[#242424] outline-none transition focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}

                {/* Notun category bananor option */}
                <option value={NEW_CATEGORY_OPTION}>+ New category</option>
              </select>

              {/* Notun category select korle ei input dekhabe */}
              {isNewCategory && (
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Cheese Burst Pizzas"
                  className="mt-3 w-full rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm text-[#242424] outline-none transition placeholder:text-[#A39A8F] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
                />
              )}
            </div>
          </div>

          {/* ---- Description ---- */}
          <div>
            <label
              htmlFor="item-description"
              className="block text-sm font-semibold text-[#242424]"
            >
              Description
            </label>

            <textarea
              id="item-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What makes it special?"
              className="mt-2 w-full resize-y rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm text-[#242424] outline-none transition placeholder:text-[#A39A8F] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
            />
          </div>

          {/* ---- ROW 3: Price + Location ---- */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Price */}
            <div>
              <label
                htmlFor="item-price"
                className="block text-sm font-semibold text-[#242424]"
              >
                Price ($)
              </label>

              <input
                id="item-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 18.00"
                className="mt-2 w-full rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm text-[#242424] outline-none transition placeholder:text-[#A39A8F] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
              />
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="item-location"
                className="block text-sm font-semibold text-[#242424]"
              >
                Location
              </label>

              <input
                id="item-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Brooklyn, NY"
                className="mt-2 w-full rounded-lg border border-[#E9DDCA] bg-white px-4 py-3 text-sm text-[#242424] outline-none transition placeholder:text-[#A39A8F] focus:border-[#B92D24] focus:ring-2 focus:ring-[#B92D24]/20"
              />
            </div>
          </div>

          {/* ---- Image (imgbb file upload — optional) ---- */}
          {/* CHANGED: Age "Image URL" text input chilo, ekhon simple file
              picker — file select korlei submit er somoy imgbb te upload
              hobe (kono link copy korte hobe na). */}
          <div>
            <label
              htmlFor="item-image"
              className="block text-sm font-semibold text-[#242424]"
            >
              Image
            </label>

            <p className="mt-0.5 text-xs text-[#A39A8F]">
              optional — JPG, PNG or WEBP, max 5MB
            </p>

            <input
              id="item-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-2 w-full cursor-pointer rounded-lg border border-dashed border-[#E9DDCA] bg-[#FFFCF7] px-4 py-3 text-sm text-[#77716C] file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#FCE8E5] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#B92D24] hover:border-[#B92D24] focus:border-[#B92D24] focus:outline-none focus:ring-2 focus:ring-[#B92D24]/20"
            />
          </div>

          {/* ---- SUBMIT BUTTON ---- */}
          {/* NOTE: Image e "Submit for review" lekha chilo, kintu approval system
                   na, tai "Add to Menu" kora hoise (jeno misleading na hoy). */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#B92D24] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#98231D] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Add to Menu
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Quick preview link — kothay item ta dekhabe */}
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#77716C] transition hover:text-[#B92D24]"
            >
              <Pizza className="h-4 w-4" />
              View public menu
            </Link>
          </div>
        </form>
      </div>

      {/* ---- BACK TO OVERVIEW ---- */}
      <Link
        href="/dashboard/vendor"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#77716C] transition hover:text-[#B92D24]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Overview
      </Link>
    </div>
  );
};

export default AddMenuItemPage;
