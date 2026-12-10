/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategoryShowcase } from './components/CategoryShowcase';
import { ProductGrid } from './components/ProductGrid';
import { BrandStory } from './components/BrandStory';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal } from './components/SearchModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { CategorySidePanel } from './components/CategorySidePanel';
import { LoginPage } from './pages/LoginPage';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { AdminPage } from './pages/AdminPage';
import { MessageCircle } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentPath } = useShop();

  const renderCurrentView = () => {
    if (currentPath === '/admin') {
      return <AdminPage />;
    }
    if (currentPath === '/login' || currentPath === '/register') {
      return <LoginPage />;
    }
    if (currentPath === '/account') {
      return <AccountPage />;
    }
    if (currentPath === '/wishlist') {
      return <WishlistPage />;
    }

    // Default Home Boutique View
    return (
      <main>
        <HeroBanner />
        <CategoryShowcase />
        <ProductGrid />
        <BrandStory />
      </main>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 selection:bg-amber-100 selection:text-amber-950 font-sans">
      <AnnouncementBar />
      <Header />

      <div className="flex-1">
        {renderCurrentView()}
      </div>

      <Footer />

      {/* Global Modals & Drawers */}
      <CategorySidePanel />
      <CartDrawer />
      <QuickViewModal />
      <CheckoutModal />
      <SearchModal />
      <SizeGuideModal />

      {/* Floating WhatsApp Quick Concierge Button */}
      <a
        href="https://wa.me/923394028297?text=Assalam-o-Alaikum%20Premium%20Jewels%20by%20ZS,%20I%20have%20an%20order%20inquiry"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ZS Concierge on WhatsApp"
        className="fixed bottom-6 right-6 z-30 p-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-2xl transition-transform hover:scale-110 flex items-center justify-center group focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
        title="Direct WhatsApp Support (+92 339 4028297)"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out text-xs font-semibold pl-0 group-hover:pl-2">
          WhatsApp (+92 339 4028297)
        </span>
      </a>
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  );
}
