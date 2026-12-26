import {
  Armchair,
  Bike,
  BookOpen,
  Lamp,
  Shirt,
  Smartphone,
  Tag,
} from "lucide-react";

// ============================================================
// CATEGORY UI PRESENTATION
// Categories themselves come from the backend (/categories/full).
// This map only supplies friendly copy, icons and fallback imagery
// for categories that do not have their own metadata yet.
// ============================================================

const CATEGORY_PRESENTATION = {
  electronics: {
    icon: Smartphone,
    description:
      "Phones, laptops, cameras and audio gear — tested and ready for a second run.",
    examples: "Phones · Laptops · Cameras",
  },
  furniture: {
    icon: Armchair,
    description:
      "Chairs, desks, shelves and statement pieces with plenty of life left in them.",
    examples: "Seating · Desks · Storage",
  },
  fashion: {
    icon: Shirt,
    description:
      "Clothing, shoes, bags and accessories for every style and season.",
    examples: "Clothing · Shoes · Bags",
  },
  "home-living": {
    icon: Lamp,
    description:
      "Kitchenware, lighting, decor and little comforts that make a house feel like home.",
    examples: "Kitchen · Lighting · Decor",
  },
  "sports-outdoors": {
    icon: Bike,
    description:
      "Bikes, fitness equipment and outdoor essentials for your next adventure.",
    examples: "Bikes · Fitness · Camping",
  },
  "books-hobbies": {
    icon: BookOpen,
    description:
      "Books, instruments, games and collectibles waiting to be discovered again.",
    examples: "Books · Music · Games",
  },
  // Common aliases / legacy names that may already exist in the database.
  mobiles: {
    icon: Smartphone,
    description:
      "Phones and mobile accessories from local sellers, ready for a new owner.",
    examples: "Phones · Cases · Chargers",
  },
  appliances: {
    icon: Lamp,
    description:
      "Useful home appliances that still have plenty of life left in them.",
    examples: "Kitchen · Laundry · Comfort",
  },
  vehicles: {
    icon: Bike,
    description:
      "Bikes, scooters and ride-on finds for getting around town.",
    examples: "Bikes · Scooters · Parts",
  },
  books: {
    icon: BookOpen,
    description:
      "Books, comics and study materials waiting to be read again.",
    examples: "Fiction · Study · Children",
  },
  sports: {
    icon: Bike,
    description:
      "Sports gear and outdoor essentials for your next adventure.",
    examples: "Fitness · Cycling · Camping",
  },
};

// Canonical fallback list kept for legacy dashboard dropdowns. Public
// marketplace pages read live categories from the API instead of this list.
const CANONICAL_CATEGORY_TITLES = {
  electronics: "Electronics",
  furniture: "Furniture",
  fashion: "Fashion",
  "home-living": "Home & Living",
  "sports-outdoors": "Sports & Outdoors",
  "books-hobbies": "Books & Hobbies",
};

export const MARKETPLACE_CATEGORIES = Object.entries(
  CANONICAL_CATEGORY_TITLES,
).map(([slug, title]) => ({
  slug,
  title,
  icon: CATEGORY_PRESENTATION[slug].icon,
  description: CATEGORY_PRESENTATION[slug].description,
  examples: CATEGORY_PRESENTATION[slug].examples,
}));

export function normalizeCategoryKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/\band\b/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findPresentation(category) {
  const keys = [
    normalizeCategoryKey(category?.slug),
    normalizeCategoryKey(category?.name),
    normalizeCategoryKey(category?.title),
  ].filter(Boolean);

  for (const key of keys) {
    if (CATEGORY_PRESENTATION[key]) return CATEGORY_PRESENTATION[key];
  }

  // Match partial names (e.g. "Home & Living" -> "home-living").
  for (const key of keys) {
    const match = Object.keys(CATEGORY_PRESENTATION).find(
      (candidate) => key.includes(candidate) || candidate.includes(key),
    );
    if (match) return CATEGORY_PRESENTATION[match];
  }

  return null;
}

export function getCategoryPresentation(category = {}) {
  const name = String(category.name || category.title || "Category").trim();
  const presentation = findPresentation(category) || {};

  return {
    name,
    slug:
      category.slug ||
      normalizeCategoryKey(name) ||
      String(category._id || "category"),
    icon: presentation.icon || Tag,
    description:
      (typeof category.description === "string" && category.description.trim()) ||
      presentation.description ||
      `Discover quality new and used finds in ${name} from local sellers.`,
    examples: presentation.examples || "",
    image:
      category.image ||
      category.imageUrl ||
      category.thumbnail ||
      category.coverImage ||
      "",
  };
}
