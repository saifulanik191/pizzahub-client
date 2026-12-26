"use client";

import { useState } from "react";
import { Tag } from "lucide-react";

// ============================================================
// LISTING DETAILS — IMAGE GALLERY
// Shows the first listing image by default and lets visitors
// switch between additional images when the seller uploaded more.
// ============================================================

export default function ListingGallery({ images = [], title = "Listing" }) {
  const gallery = Array.isArray(images) ? images.filter(Boolean) : [];
  const [selectedImage, setSelectedImage] = useState("");

  const activeImage =
    selectedImage && gallery.includes(selectedImage)
      ? selectedImage
      : gallery[0] || "";

  return (
    <div>
      <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[22px] bg-brand-50 sm:aspect-[5/6] lg:aspect-[4/5]">
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeImage}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 text-brand-600">
            <Tag aria-hidden="true" className="h-20 w-20 text-brand-300" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">
              No photo provided
            </span>
          </span>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {gallery.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setSelectedImage(src)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                activeImage === src
                  ? "border-brand-700"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`View image ${index + 1} of ${gallery.length}`}
              aria-pressed={activeImage === src}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${title} thumbnail ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
