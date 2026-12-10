import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { CURRENCIES } from '../data/products';
import { CurrencyCode } from '../types/jewelry';
import { ChevronRight, Globe, Sparkles } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  const { currency, setCurrency, navigate, siteText } = useShop();
  const [index, setIndex] = useState(0);

  const messages = [
    siteText.announcementPromo || 'Sale: Enjoy 15% Off with code ZS15',
    siteText.announcementShipping || 'Free Insured Nationwide Shipping on Orders Above ₨ 2,000',
    '100% Anti-Tarnish Stainless Steel & 18K Gold Vermeil',
    `WhatsApp Concierge Available: ${siteText.supportPhone || '+92 339 4028297'}`
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="bg-stone-900 text-stone-200 text-xs py-2 px-4 border-b border-stone-800">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Currency Selector */}
        <div className="hidden sm:flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11px] text-stone-400">Ship to Pakistan & Global:</span>
          <select
            value={currency.code}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="bg-transparent text-amber-300 text-[11px] font-medium border-0 focus:ring-0 cursor-pointer p-0 pr-1 hover:text-amber-200"
            aria-label="Select Currency"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code} className="bg-stone-900 text-stone-100">
                {c.code} ({c.symbol.trim()})
              </option>
            ))}
          </select>
        </div>

        {/* Center: Rotating Announcement */}
        <div className="flex-1 flex justify-center items-center gap-2 overflow-hidden text-center px-2">
          <Sparkles className="w-3 h-3 text-amber-400 shrink-0 hidden md:block" />
          <span className="font-light tracking-wider text-[11px] sm:text-xs truncate text-stone-100">
            {messages[index]}
          </span>
        </div>

        {/* Right: Quick Links */}
        <div className="flex items-center gap-4 text-[11px] text-stone-400 shrink-0">
          <button
            onClick={() => navigate('/login')}
            className="hover:text-amber-300 transition-colors hidden md:inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Customer Portal</span>
            <ChevronRight className="w-3 h-3" />
          </button>
          <a
            href={`https://wa.me/${siteText.whatsappNumber || '923394028297'}?text=Hi%20Premium%20Jewels%20by%20ZS,%20I%20have%20an%20inquiry%20about%20your%20jewellery`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 font-medium"
          >
            WhatsApp Help
          </a>
        </div>
      </div>
    </div>
  );
};
