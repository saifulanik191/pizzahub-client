"use client";

// ============================================================
// HOME PAGE — PizzaHub
// Sections (doc):
//   1. Banner (headline + description + CTA "Explore Pizza Menu")
//   2. Pizza Categories (6 categories, dynamic links)
//   3. Featured Menu Items (>= 6 approved items, dynamic)
//   4. Promo band (See All Menu)
//   5. Why Choose PizzaHub? (required extra section)
//   6. Customer Testimonials (second extra section)
// Framer Motion animations: components/home/* er Reveal wrapper.
// ============================================================

import Banner from "./components/home/Banner";
import CategoryCards from "./components/home/CategoryCard";
import FavoritePizzas from "./components/home/FavoritePizzas";
import MenuCard from "./components/home/MenuCard";
import WhyChoose from "./components/home/WhyChoose";
import Testimonials from "./components/home/Testimonials";

const HomePage = () => {
  return (
    <div id="home" className="min-h-screen bg-white text-slate-800 antialiased">
      <main>
        <Banner />
        <CategoryCards />
        <FavoritePizzas />
        <MenuCard />
        <WhyChoose />
        <Testimonials />
      </main>
    </div>
  );
};

export default HomePage;
