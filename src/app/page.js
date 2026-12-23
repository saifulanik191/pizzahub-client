import Banner from "./components/home/Banner";
import CategoryCards from "./components/home/CategoryCard";
import FeaturedListings from "./components/home/FeaturedListings";
import SellerCta from "./components/home/SellerCta";
import WhyChoose from "./components/home/WhyChoose";
import Testimonials from "./components/home/Testimonials";

// ============================================================
// HOME PAGE — BECHAKENA.COM
// Sections:
//   1. Hero Banner (marketplace message + product collage)
//   2. Popular Categories (shared marketplace categories)
//   3. Recent Listings (existing public /menu-items data)
//   4. Seller CTA band (how selling works)
//   5. Why BechaKena.com (trust reasons)
//   6. Community Testimonials
// ============================================================

const HomePage = () => {
  return (
    <div id="home" className="min-h-screen bg-paper text-ink">
      <main>
        <Banner />
        <CategoryCards />
        <FeaturedListings />
        <SellerCta />
        <WhyChoose />
        <Testimonials />
      </main>
    </div>
  );
};

export default HomePage;
