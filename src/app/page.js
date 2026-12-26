import Banner from "./components/home/Banner";
import CategoryCards from "./components/home/CategoryCard";
import FeaturedListings from "./components/home/FeaturedListings";
import HowItWorks from "./components/home/HowItWorks";
import SellerCta from "./components/home/SellerCta";
import Testimonials from "./components/home/Testimonials";
import WhyChoose from "./components/home/WhyChoose";

// ============================================================
// HOME PAGE — BECHAKENA.COM
// Sections:
//   1. Hero Banner (Explore Listings + Start Selling CTAs)
//   2. Featured Listings (live approved listings from the API)
//   3. Popular Categories (live categories from the API)
//   4. How BechaKena Works
//   5. Why BechaKena.com
//   6. Community Reviews (shown when real reviews exist)
//   7. Final selling CTA
// ============================================================

const HomePage = () => {
  return (
    <div id="home" className="min-h-screen bg-paper text-ink">
      <main>
        <Banner />
        <FeaturedListings />
        <CategoryCards />
        <HowItWorks />
        <WhyChoose />
        <Testimonials />
        <SellerCta />
      </main>
    </div>
  );
};

export default HomePage;
