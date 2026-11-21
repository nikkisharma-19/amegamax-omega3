import React from 'react';
import { CartProvider } from './context/CartContext';
import { UIProvider, useUI } from './context/UIContext';
import { HeaderBanner } from './components/HeaderBanner';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { Toast } from './components/Toast';

import { HeroSlider } from './components/HeroSlider';
import { CategoryTiles } from './components/CategoryTiles';
import { ProductCarousel } from './components/ProductCarousel';
import { BrandUsps } from './components/BrandUsps';
import { NutritionQuizBanner } from './components/NutritionQuizBanner';
import { BlogSection } from './components/BlogSection';

import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { NutritionQuizModal } from './components/NutritionQuizModal';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import { AboutUsModal } from './components/AboutUsModal';
import { FaqSection } from './components/FaqSection';
import { WhatsAppButton } from './components/WhatsAppButton';

const MainLayout = () => {
  const { activeTab } = useUI();

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfd]">
      {/* Top Sliding Promo Ticker */}
      <HeaderBanner />

      {/* Main Sticky Navbar */}
      <Navbar />

      {/* Main View Switching */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            {/* 1. Hero Section with Animated Bottle & Cap Presentation */}
            <HeroSlider />

            {/* 2. Editorial Highlight Strip */}
            <div className="py-8 bg-white text-center border-b border-slate-100">
              <div className="max-w-4xl mx-auto px-4">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center flex-wrap gap-2">
                  <span>Triple Strength Pure Marine Lipid Care •</span>
                  <span className="text-[#7A0000] underline decoration-amber-400 decoration-wavy">Amega Max Omega-3</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                  1000mg Molecularly Distilled Deep-Sea Fish Oil with 360mg EPA & 240mg DHA | Zero Mercury | Zero Fishy Burps
                </p>
              </div>
            </div>

            {/* 3. Why Daily Omega-3 / Health Pillars */}
            <CategoryTiles />

            {/* 4. Flagship Product Showcase & Quantity Offer Selector */}
            <ProductCarousel />

            {/* 5. Personalized Dosage Calculator Quiz Banner */}
            <NutritionQuizBanner />

            {/* 6. Brand Quality & Purity Science */}
            <BrandUsps />

            {/* 7. Educational Knowledge Hub */}
            <BlogSection />
          </>
        )}

        {activeTab === 'shop' && <ProductGrid />}
        {activeTab === 'about' && <AboutUsModal />}
        {activeTab === 'faq' && <FaqSection />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Direct Animated WhatsApp Button */}
      <WhatsAppButton />

      {/* Interactive Global Modals */}
      <ProductDetailModal />
      <CartDrawer />
      <SearchModal />
      <AuthModal />
      <NutritionQuizModal />
      <CheckoutModal />
      <OrderSuccessModal />
      <TrackOrderModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <UIProvider>
      <CartProvider>
        <MainLayout />
      </CartProvider>
    </UIProvider>
  );
}
