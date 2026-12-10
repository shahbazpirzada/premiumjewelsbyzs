import React, { useState, useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';
import { SlidersHorizontal, ArrowUpDown, Sparkles, Settings, LayoutGrid, X } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const {
    selectedCategory,
    setSelectedCategory,
    selectedSubCategory,
    setSelectedSubCategory,
    openCategoryDrawer,
    products,
    categories,
    isAdmin,
    navigate
  } = useShop();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [filterMaterial, setFilterMaterial] = useState<string>('all');
  const [under2000Only, setUnder2000Only] = useState(false);

  // Filter and sort items based on dynamic products state & displayOrder
  const filteredProducts = useMemo(() => {
    let list = products.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Sub-category filter
      if (selectedSubCategory && item.subCategory && item.subCategory.toLowerCase() !== selectedSubCategory.toLowerCase()) {
        return false;
      }
      // Material filter
      if (filterMaterial !== 'all') {
        if (filterMaterial === 'steel' && !item.material.toLowerCase().includes('steel')) return false;
        if (filterMaterial === 'zircon' && !item.stoneType.toLowerCase().includes('zircon')) return false;
      }
      // Price filter
      if (under2000Only && item.pricePKR >= 2000) {
        return false;
      }
      return true;
    });

    // Sorting (respects custom displayOrder if featured)
    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => a.pricePKR - b.pricePKR);
      case 'price-desc':
        return [...list].sort((a, b) => b.pricePKR - a.pricePKR);
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'featured':
      default:
        return [...list].sort((a, b) => {
          const orderA = a.displayOrder ?? 999;
          const orderB = b.displayOrder ?? 999;
          if (orderA !== orderB) return orderA - orderB;
          return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
        });
    }
  }, [products, selectedCategory, selectedSubCategory, filterMaterial, under2000Only, sortBy]);

  return (
    <section id="collection-catalog" className="py-16 sm:py-20 bg-stone-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-stone-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[0.25em] text-amber-800 font-semibold mb-1">
                Atelier Catalog
              </span>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin')}
                  className="inline-flex items-center gap-1 text-[11px] bg-amber-100 hover:bg-amber-200 text-amber-900 px-2 py-0.5 rounded font-medium transition-colors cursor-pointer"
                  title="Manage products, categories & display order"
                >
                  <Settings className="w-3 h-3 text-amber-800" />
                  <span>Customize Store</span>
                </button>
              )}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-950 font-normal tracking-tight">
              {categories.find((c) => c.id === selectedCategory)?.name || 'All Jewelry'}
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm mt-1">
              Showing <span className="font-mono font-medium text-stone-900">{filteredProducts.length}</span> signature handcrafted creations
            </p>
          </div>

          {/* Interactive Filter Tabs (Functional segmented buttons with click handlers) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-200/70 rounded-lg self-start md:self-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-white text-stone-950 shadow-xs'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-stone-200/50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Refined Filter & Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white p-3.5 border border-stone-200 rounded-sm">
          <div className="flex flex-wrap items-center gap-3">
            {/* Open Categories & Subcategories Side Panel Button */}
            <button
              onClick={openCategoryDrawer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-amber-200 text-xs font-semibold rounded transition-colors shadow-xs cursor-pointer"
              title="Open Categories & Sub-Categories Side Panel"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
              <span>All Categories Panel</span>
            </button>

            {/* Active Sub-category Chip if filtered */}
            {selectedSubCategory && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 rounded text-amber-950 text-xs font-medium">
                <span>Sub: <strong>{selectedSubCategory}</strong></span>
                <button
                  onClick={() => setSelectedSubCategory(null)}
                  className="hover:text-red-700 ml-0.5 p-0.5"
                  title="Clear subcategory filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <span className="text-xs text-stone-500 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
            </span>

            {/* Material dropdown */}
            <select
              value={filterMaterial}
              onChange={(e) => setFilterMaterial(e.target.value)}
              className="text-xs bg-stone-50 border border-stone-300 rounded px-2.5 py-1 text-stone-700 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="all">All Materials</option>
              <option value="steel">316L Stainless Steel</option>
              <option value="zircon">Brilliant Zircon Cut</option>
            </select>

            {/* Quick Price Toggle */}
            <button
              onClick={() => setUnder2000Only(!under2000Only)}
              className={`text-xs px-2.5 py-1 rounded border transition-colors cursor-pointer ${
                under2000Only
                  ? 'bg-amber-100 border-amber-400 text-amber-900 font-medium'
                  : 'bg-stone-50 border-stone-300 text-stone-600 hover:border-stone-400'
              }`}
            >
              Under ₨ 2,000 Only
            </button>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-stone-50 border border-stone-300 rounded px-2.5 py-1 text-stone-800 font-medium focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="featured">Best Sellers & Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* 3-Column Desktop / 2-Column Tablet Grid with gap-6 to gap-8 */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-stone-200 p-8 max-w-lg mx-auto">
            <Sparkles className="w-8 h-8 text-amber-500 mx-auto mb-3" />
            <h3 className="font-serif text-xl text-stone-900 font-medium">No jewelry matched your filters</h3>
            <p className="text-stone-500 text-xs mt-1 mb-4">
              Try resetting the price or material filters to see all available atelier pieces.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSubCategory(null);
                setFilterMaterial('all');
                setUnder2000Only(false);
              }}
              className="px-4 py-2 bg-stone-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-stone-800"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
