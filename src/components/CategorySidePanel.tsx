import React, { useState, useMemo, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Flame,
  AlertTriangle,
  Tag,
  ShieldCheck,
  ShoppingBag,
  ExternalLink,
  MessageCircle,
  Layers,
  Heart,
  Home,
  Compass,
  Truck,
  Wand2,
  Search
} from 'lucide-react';

export const CategorySidePanel: React.FC = () => {
  const {
    isCategoryDrawerOpen,
    closeCategoryDrawer,
    categories,
    products,
    selectedCategory,
    setSelectedCategory,
    selectedSubCategory,
    setSelectedSubCategory,
    navigate,
    openSearch,
    wishlist
  } = useShop();

  // Accordion open states for categories
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    pendants: true,
    bracelets: true,
    earrings: true
  });

  // Calculate dynamic sub-categories and counts from products
  const categoryStructure = useMemo(() => {
    return categories
      .filter((c) => c.id !== 'all')
      .map((cat) => {
        const catProducts = products.filter((p) => p.category === cat.id);
        
        // Find unique subcategories
        const subCatMap: Record<string, number> = {};
        catProducts.forEach((p) => {
          if (p.subCategory) {
            subCatMap[p.subCategory] = (subCatMap[p.subCategory] || 0) + 1;
          }
        });

        const subCategories = Object.entries(subCatMap).map(([name, count]) => ({
          name,
          count
        }));

        return {
          id: cat.id,
          name: cat.name,
          totalCount: catProducts.length,
          desc: cat.desc,
          subCategories
        };
      });
  }, [categories, products]);

  // Special collections count
  const specialCounts = useMemo(() => {
    return {
      all: products.length,
      bestSellers: products.filter((p) => p.isBestSeller).length,
      newArrivals: products.filter((p) => p.isNew).length,
      onSale: products.filter((p) => p.isSale).length,
      lowStock: products.filter((p) => p.stockCount !== undefined && p.stockCount < 5).length
    };
  }, [products]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCategoryDrawerOpen) {
        closeCategoryDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCategoryDrawerOpen, closeCategoryDrawer]);

  // Toggle category accordion
  const toggleAccordion = (catId: string) => {
    setExpandedCats((prev) => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const handleSelectCategory = (catId: string, subCatName: string | null = null) => {
    setSelectedCategory(catId);
    setSelectedSubCategory(subCatName);
    closeCategoryDrawer();

    // Smooth scroll to catalog
    setTimeout(() => {
      const catalogEl = document.getElementById('collection-catalog');
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  if (!isCategoryDrawerOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCategoryDrawer}
        aria-hidden="true"
      />

      {/* Drawer Container (Sliding from Left) */}
      <div className="fixed inset-y-0 left-0 max-w-full flex pr-10">
        <div className="w-screen max-w-md bg-[#FAF8F5] shadow-2xl flex flex-col border-r border-amber-900/20 text-stone-900 animate-in slide-in-from-left duration-300">
          
          {/* Header */}
          <div className="p-5 bg-stone-900 text-stone-100 flex items-center justify-between border-b border-amber-500/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-900/80 border border-amber-400/40 flex items-center justify-center text-amber-300 font-serif font-bold text-sm shadow-inner">
                ZS
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-amber-100 leading-tight">
                  ZS Boutique Menu
                </h3>
                <p className="text-[11px] text-stone-400 font-mono tracking-wider uppercase">
                  Menus, Categories & Sub-Categories
                </p>
              </div>
            </div>

            <button
              onClick={closeCategoryDrawer}
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-full transition-colors cursor-pointer"
              aria-label="Close side panel menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Notice */}
          <div className="px-5 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-xs text-amber-950 font-medium">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              100% Anti-Tarnish 316L Stainless Steel
            </span>
            <span className="font-mono text-[11px] bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded font-bold">
              {specialCounts.all} Items
            </span>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 divide-y divide-stone-200/80">
            
            {/* Search Quick Action */}
            <div className="pt-0">
              <button
                onClick={() => {
                  closeCategoryDrawer();
                  openSearch();
                }}
                className="w-full flex items-center justify-between p-2.5 bg-stone-100 hover:bg-stone-200/70 border border-stone-200 text-stone-500 rounded-lg text-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-stone-400" />
                  <span>Search jewelry, earrings, rings...</span>
                </div>
                <span className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-stone-200">
                  Ctrl+K
                </span>
              </button>
            </div>

            {/* 1. Primary Site Navigation Menus */}
            <div className="pt-5 space-y-2">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 font-mono">
                Store Navigation
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    navigate('/');
                    closeCategoryDrawer();
                  }}
                  className="flex items-center gap-2 p-2.5 bg-white border border-stone-200 hover:border-amber-400 rounded-md text-left transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4 text-amber-800" />
                  <span className="text-xs font-medium text-stone-900">Home</span>
                </button>

                <button
                  onClick={() => handleSelectCategory('all', null)}
                  className="flex items-center gap-2 p-2.5 bg-white border border-stone-200 hover:border-amber-400 rounded-md text-left transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-amber-800" />
                  <span className="text-xs font-medium text-stone-900">All Jewelry</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/custom-studio');
                    closeCategoryDrawer();
                  }}
                  className="flex items-center gap-2 p-2.5 bg-white border border-stone-200 hover:border-amber-400 rounded-md text-left transition-colors cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-amber-800" />
                  <span className="text-xs font-medium text-stone-900">Custom Studio</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/wishlist');
                    closeCategoryDrawer();
                  }}
                  className="flex items-center justify-between p-2.5 bg-white border border-stone-200 hover:border-amber-400 rounded-md text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-amber-800" />
                    <span className="text-xs font-medium text-stone-900">Wishlist</span>
                  </div>
                  {wishlist.length > 0 && (
                    <span className="text-[10px] font-mono font-bold bg-amber-700 text-white px-1.5 py-0.2 rounded-full">
                      {wishlist.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    closeCategoryDrawer();
                    const el = document.getElementById('track-order') || document.getElementById('collection-catalog');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-2 p-2.5 bg-white border border-stone-200 hover:border-amber-400 rounded-md text-left transition-colors cursor-pointer col-span-2"
                >
                  <Truck className="w-4 h-4 text-amber-800" />
                  <div>
                    <span className="text-xs font-medium text-stone-900 block leading-tight">Track TCS Order</span>
                    <span className="text-[10px] text-stone-400">Real-time Pakistan courier status</span>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Structured Categories & Sub-Categories */}
            <div className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 font-mono">
                  Primary Categories & Sub-Categories
                </h4>
                <span className="text-[10px] text-stone-400">Click arrow to expand</span>
              </div>

              <div className="space-y-3">
                {categoryStructure.map((cat) => {
                  const isCatSelected = selectedCategory === cat.id;
                  const isExpanded = !!expandedCats[cat.id];

                  return (
                    <div
                      key={cat.id}
                      className="bg-white rounded-lg border border-stone-200/90 overflow-hidden shadow-xs transition-colors"
                    >
                      {/* Main Category Header */}
                      <div className="flex items-center justify-between p-3 hover:bg-stone-50 transition-colors">
                        <button
                          onClick={() => handleSelectCategory(cat.id, null)}
                          className="flex-1 flex items-center gap-2.5 text-left cursor-pointer"
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              isCatSelected ? 'bg-amber-600' : 'bg-stone-300'
                            }`}
                          />
                          <div>
                            <span
                              className={`text-sm font-medium ${
                                isCatSelected
                                  ? 'text-amber-900 font-bold'
                                  : 'text-stone-900'
                              }`}
                            >
                              {cat.name}
                            </span>
                            <span className="text-[11px] text-stone-400 block">
                              {cat.desc}
                            </span>
                          </div>
                        </button>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-medium text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                            {cat.totalCount}
                          </span>
                          {cat.subCategories.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAccordion(cat.id);
                              }}
                              className="p-1 text-stone-400 hover:text-stone-800 transition-colors"
                              title={isExpanded ? 'Collapse' : 'Expand sub-categories'}
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-stone-600" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-stone-400" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Sub-Categories Accordion List */}
                      {isExpanded && cat.subCategories.length > 0 && (
                        <div className="bg-[#FAF8F5] border-t border-stone-100 px-3 py-2 space-y-1">
                          <button
                            onClick={() => handleSelectCategory(cat.id, null)}
                            className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded transition-colors text-left cursor-pointer ${
                              isCatSelected && !selectedSubCategory
                                ? 'bg-amber-100 text-amber-950 font-bold'
                                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-200/50'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                              All in {cat.name}
                            </span>
                            <span className="font-mono text-[10px] text-stone-500">
                              {cat.totalCount}
                            </span>
                          </button>

                          {cat.subCategories.map((sub) => {
                            const isSubActive =
                              isCatSelected &&
                              selectedSubCategory?.toLowerCase() === sub.name.toLowerCase();

                            return (
                              <button
                                key={sub.name}
                                onClick={() => handleSelectCategory(cat.id, sub.name)}
                                className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded transition-colors text-left cursor-pointer ${
                                  isSubActive
                                    ? 'bg-amber-200/70 text-amber-950 font-bold border-l-2 border-amber-700'
                                    : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/40'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <span className="text-amber-500 text-xs">↳</span>
                                  {sub.name}
                                </span>
                                <span className="font-mono text-[10px] bg-white border border-stone-200 px-1.5 py-0.5 rounded text-stone-600">
                                  {sub.count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Special Curations & Stock Filters */}
            <div className="pt-6 space-y-3">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 font-mono">
                Curated Vault & Inventory
              </h4>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleSelectCategory('all', null)}
                  className="p-3 bg-white border border-stone-200 hover:border-amber-400 rounded-lg text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Flame className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
                    <span className="font-mono text-xs font-semibold text-stone-600 bg-stone-100 px-1.5 rounded">
                      {specialCounts.bestSellers}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-stone-900">Best Sellers</div>
                  <div className="text-[10px] text-stone-400">High demand items</div>
                </button>

                <button
                  onClick={() => handleSelectCategory('all', null)}
                  className="p-3 bg-white border border-stone-200 hover:border-amber-400 rounded-lg text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Tag className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span className="font-mono text-xs font-semibold text-emerald-700 bg-emerald-50 px-1.5 rounded">
                      {specialCounts.onSale}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-stone-900">Sale Deals</div>
                  <div className="text-[10px] text-stone-400">Up to 50% off</div>
                </button>

                <button
                  onClick={() => handleSelectCategory('all', null)}
                  className="p-3 bg-white border border-amber-300/80 bg-amber-50/40 hover:border-amber-500 rounded-lg text-left transition-colors cursor-pointer group col-span-2"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 text-amber-900 font-semibold text-xs">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Low Stock Alert (Under 5 Left)</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-900 bg-amber-200 px-2 py-0.5 rounded-full">
                      {specialCounts.lowStock} Items
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-800">
                    Selling out quickly! Order before stock runs out.
                  </div>
                </button>
              </div>
            </div>

            {/* 4. Support & Direct Links */}
            <div className="pt-6 space-y-3">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 font-mono">
                Store Concierge
              </h4>

              <a
                href="https://wa.me/923394028297?text=Assalam-o-Alaikum%20ZS%20Jewels,%20I%20need%20help%20with%20category%20selection"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-950 hover:bg-emerald-100 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600 fill-current" />
                  <div>
                    <span className="text-xs font-bold block">WhatsApp Concierge</span>
                    <span className="text-[10px] text-emerald-800">+92 339 4028297</span>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
              </a>

              <div className="p-3 bg-stone-100 rounded-lg text-[11px] text-stone-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Cash on Delivery across Pakistan via TCS Express. Free delivery on orders over ₨ 2,000.
                </span>
              </div>
            </div>

          </div>

          {/* Footer Close */}
          <div className="p-4 bg-stone-100 border-t border-stone-200 flex items-center justify-between">
            <span className="text-xs text-stone-500 font-mono">
              Premium Jewels by ZS
            </span>
            <button
              onClick={closeCategoryDrawer}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded uppercase tracking-wider transition-colors cursor-pointer"
            >
              Close Panel
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
