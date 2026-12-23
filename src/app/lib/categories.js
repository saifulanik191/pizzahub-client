import { Armchair, Bike, BookOpen, Lamp, Shirt, Smartphone } from "lucide-react";

// ============================================================
// SHARED MARKETPLACE CATEGORY CONTENT (UI-level for this phase).
// Titles match the /menu?category=... filter values used by the
// existing browse page. Swap to API categories in the listings phase.
// ============================================================

export const MARKETPLACE_CATEGORIES = [
  {
    slug: "electronics",
    title: "Electronics",
    icon: Smartphone,
    description: "Phones, laptops, cameras and audio gear — tested and ready for a second run.",
    examples: "Phones · Laptops · Cameras",
  },
  {
    slug: "furniture",
    title: "Furniture",
    icon: Armchair,
    description: "Chairs, desks, shelves and statement pieces with plenty of life left in them.",
    examples: "Seating · Desks · Storage",
  },
  {
    slug: "fashion",
    title: "Fashion",
    icon: Shirt,
    description: "Clothing, shoes, bags and accessories for every style and season.",
    examples: "Clothing · Shoes · Bags",
  },
  {
    slug: "home-living",
    title: "Home & Living",
    icon: Lamp,
    description: "Kitchenware, lighting, decor and little comforts that make a house feel like home.",
    examples: "Kitchen · Lighting · Decor",
  },
  {
    slug: "sports-outdoors",
    title: "Sports & Outdoors",
    icon: Bike,
    description: "Bikes, fitness equipment and outdoor essentials for your next adventure.",
    examples: "Bikes · Fitness · Camping",
  },
  {
    slug: "books-hobbies",
    title: "Books & Hobbies",
    icon: BookOpen,
    description: "Books, instruments, games and collectibles waiting to be discovered again.",
    examples: "Books · Music · Games",
  },
];
