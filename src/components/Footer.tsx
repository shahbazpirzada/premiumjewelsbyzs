import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Mail, Phone, MapPin, Send, Check } from 'lucide-react';
import { SITE_LOGO } from '../data/products';

export const Footer: React.FC = () => {
  const { navigate, setSelectedCategory, isAdmin } = useShop();
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
    }
  };

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat);
    navigate('/');
    const catalog = document.getElementById('collection-catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-stone-800">
          
          {/* Brand & Monogram (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-stone-900 border border-amber-500/50 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={SITE_LOGO}
                  alt="Premium Jewels by ZS Logo"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.innerHTML = '<span class="font-display text-amber-300 font-bold text-xs">ZS</span>';
                    }
                  }}
                />
              </div>
              <div>
                <span className="font-display text-base font-bold tracking-[0.16em] text-white uppercase block">
                  Premium Jewels
                </span>
                <span className="font-serif italic text-xs tracking-widest text-amber-400 font-medium">
                  by ZS · Atelier
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed max-w-sm font-light">
              Crafting contemporary heirloom jewelry in anti-tarnish stainless steel and brilliant 5A zircon diamonds. Designed for everyday luxury without fading, discoloration, or exorbitant luxury markups.
            </p>

            <div className="space-y-1.5 text-xs text-stone-400 pt-2">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <a href="mailto:premiumjewelsbyzs@gmail.com" className="hover:text-white transition-colors">
                  premiumjewelsbyzs@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <a href="tel:+923394028297" className="hover:text-white transition-colors">
                  +92 339 4028297
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Lahore & Karachi Atelier Hubs, Pakistan</span>
              </div>
            </div>
          </div>

          {/* Column 2: Collections */}
          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Atelier Collections
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <button onClick={() => handleCategoryClick('pendants')} className="hover:text-amber-300 transition-colors">
                  Stainless Steel Pendants
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('bracelets')} className="hover:text-amber-300 transition-colors">
                  Hand Cuffs & Bracelets
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('earrings')} className="hover:text-amber-300 transition-colors">
                  Silk Petal Floral Tops
                </button>
              </li>
              <li>
                <button onClick={() => handleCategoryClick('all')} className="hover:text-amber-300 transition-colors">
                  All 11 Active Store Pieces
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Care & Dedicated URLs */}
          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <button onClick={() => navigate('/login')} className="hover:text-amber-300 transition-colors text-left">
                  Sign In / Customer Portal
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button onClick={() => navigate('/admin')} className="hover:text-amber-300 transition-colors text-left text-amber-400/90 font-medium">
                    Admin Store Control (Edit Rights)
                  </button>
                </li>
              )}
              <li>
                <button onClick={() => navigate('/account')} className="hover:text-amber-300 transition-colors text-left">
                  Track Order & Dispatch
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/wishlist')} className="hover:text-amber-300 transition-colors text-left">
                  Saved Wishlist
                </button>
              </li>
              <li>
                <a
                  href="https://wa.me/923394028297?text=Hi%20Premium%20Jewels%20by%20ZS,%20I%20need%20assistance"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition-colors"
                >
                  WhatsApp VIP Concierge (+92 339 4028297)
                </a>
              </li>
              <li>
                <span className="text-stone-500">Free Delivery &gt; ₨ 2,000</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Club */}
          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-white mb-4">
              The Collector Club
            </h4>
            <p className="text-xs text-stone-400 mb-3 font-light">
              Subscribe for VIP secret drop invites, styling tips, and 10% off your next purchase.
            </p>

            {subscribed ? (
              <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 p-3 rounded text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Subscribed! Use code <strong>ZS15</strong> for 15% off.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-stone-900 border border-stone-700 text-white rounded-l focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-400 text-stone-950 px-3 py-2 rounded-r transition-colors cursor-pointer"
                    aria-label="Subscribe"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[10px] text-stone-500">
                  Instant confirmation. No spam, ever.
                </div>
              </form>
            )}
          </div>

        </div>

        {/* Bottom Bar: Copyright & Payment Badges */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div>
            © {new Date().getFullYear()} Premium Jewels by ZS. All Rights Reserved. Handcrafted in Pakistan.
          </div>

          {/* Payment Badges Representation */}
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-stone-400">
            <span className="px-2 py-1 bg-stone-900 border border-stone-800 rounded">
              Cash on Delivery (COD)
            </span>
            <span className="px-2 py-1 bg-stone-900 border border-stone-800 rounded">
              EasyPaisa
            </span>
            <span className="px-2 py-1 bg-stone-900 border border-stone-800 rounded">
              JazzCash
            </span>
            <span className="px-2 py-1 bg-stone-900 border border-stone-800 rounded">
              Bank Transfer (HBL / Meezan)
            </span>
            <span className="px-2 py-1 bg-stone-900 border border-stone-800 rounded">
              Visa / Mastercard
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
