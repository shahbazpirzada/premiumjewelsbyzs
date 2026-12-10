import React, { useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import { PRODUCTS } from '../data/products';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    closeSearch,
    searchQuery,
    setSearchQuery,
    openQuickView,
    formatPrice,
    products
  } = useShop();

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.stoneType.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [searchQuery, products]);

  const trendingQueries = [
    'Royal Spark Bracelet',
    'Silk Petal Earrings',
    'Regal Coin Pendant',
    'Mini Heart',
    'Solitaire Ring',
    'Anti-Tarnish Stainless Steel'
  ];

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={closeSearch}
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity"
      />

      <div className="flex min-h-full items-start justify-center p-4 pt-16 sm:p-6 sm:pt-24 text-center">
        <div className="relative transform overflow-hidden bg-white text-left shadow-2xl transition-all w-full max-w-2xl border border-stone-200">
          
          {/* Search Input Bar */}
          <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center gap-3 bg-[#FAF8F5]">
            <Search className="w-5 h-5 text-stone-400 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder="Search by collection, ring, bracelet, pendant or metal finish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm sm:text-base bg-transparent border-none focus:outline-none placeholder-stone-400 text-stone-900"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-stone-400 hover:text-stone-700 text-xs px-2 py-1"
              >
                Clear
              </button>
            )}
            <button
              onClick={closeSearch}
              className="p-1.5 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Suggestions & Trending */}
          {!searchQuery && (
            <div className="p-6">
              <div className="text-xs uppercase tracking-wider text-stone-500 font-semibold mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Trending Atelier Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingQueries.map((term) => (
                  <button
                    key={term}
                    onClick={() => setSearchQuery(term)}
                    className="px-3 py-1.5 text-xs bg-stone-100 hover:bg-amber-100 hover:text-amber-900 text-stone-700 rounded-full transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results List */}
          {searchQuery && (
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-stone-100 p-2">
              {searchResults.length > 0 ? (
                searchResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      openQuickView(product);
                      closeSearch();
                    }}
                    className="p-3 flex items-center justify-between hover:bg-stone-50 cursor-pointer transition-colors rounded"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded bg-stone-100 border border-stone-200"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-serif text-sm font-medium text-stone-900">
                          {product.name}
                        </h4>
                        <div className="text-[11px] text-stone-500">
                          {product.subCategory} · {product.material}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                        {formatPrice(product.pricePKR)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-stone-400" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-stone-500 text-xs">
                  No matching jewelry found for "{searchQuery}". Try searching "bracelet", "pendant" or "zircon".
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
