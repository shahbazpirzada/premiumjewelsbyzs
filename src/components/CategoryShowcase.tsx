import React from 'react';
import { useShop } from '../context/ShopContext';
import productRoyalSparkBracelet from '../assets/images/product_royal_spark_bracelet_1790629200644.jpg';
import productRegalCoinPendant from '../assets/images/product_regal_coin_pendant_1790629213269.jpg';
import productSilkPetalEarrings from '../assets/images/product_silk_petal_earrings_1790629228473.jpg';
import heroLuxury from '../assets/images/hero_luxury_jewels_1790629181044.jpg';

export const CategoryShowcase: React.FC = () => {
  const { setSelectedCategory } = useShop();

  const handleSelect = (category: string) => {
    setSelectedCategory(category);
    const catalog = document.getElementById('collection-catalog');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const categories = [
    {
      id: 'earrings',
      name: 'Earrings & Tops',
      tagline: 'Silk petal floral tops & drops',
      image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-10-at-10.10.27-PM-1.jpeg',
      fallback: productSilkPetalEarrings,
      count: 'Official ZS Tops'
    },
    {
      id: 'pendants',
      name: 'Pendants & Chains',
      tagline: 'Mini heart, regal coin & pearl flutter',
      image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-27-at-9.40.53-PM-3.jpeg',
      fallback: productRegalCoinPendant,
      count: '7 Best-Selling Styles'
    },
    {
      id: 'bracelets',
      name: 'Bracelets & Cuffs',
      tagline: 'Twisted gold cuff & royal spark bracelet',
      image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-12-at-8.31.13-PM-1.jpeg',
      fallback: productRoyalSparkBracelet,
      count: '3 Handcrafted Pieces'
    },
    {
      id: 'all',
      name: 'Anti-Tarnish Sets',
      tagline: 'Waterproof 316L stainless steel jewelry',
      image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-11-at-5.39.30-PM.jpeg',
      fallback: heroLuxury,
      count: '11 Live Products'
    }
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5] border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="text-xs uppercase tracking-[0.25em] text-amber-800 font-semibold mb-2">
            Curated Categories
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-stone-950 font-normal tracking-tight">
            Crafted for Every Moment
          </h2>
          <p className="mt-2 text-stone-600 text-sm">
            From everyday minimalist staples to royal gala showpieces.
          </p>
        </div>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleSelect(cat.id)}
              className="group relative flex flex-col overflow-hidden bg-white border border-stone-200/90 text-left transition-all duration-300 hover:shadow-xl hover:border-amber-400/60 cursor-pointer"
            >
              {/* Image Container with 4:3 Aspect Ratio */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  onError={(e) => {
                    if (cat.fallback) {
                      (e.target as HTMLImageElement).src = cat.fallback;
                    }
                  }}
                  className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500 ease-out"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-stone-900/0 transition-colors" />
              </div>

              {/* Card Meta Content */}
              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-amber-800 font-medium mb-1 font-mono">
                    {cat.count}
                  </div>
                  <h3 className="font-serif text-xl text-stone-900 font-medium group-hover:text-amber-900 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 line-clamp-1">
                    {cat.tagline}
                  </p>
                </div>
                
                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-900 group-hover:text-amber-700 transition-colors">
                  <span>Explore Pieces</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </button>
          ))}
        </div>

      </div>
    </section>
  );
};
