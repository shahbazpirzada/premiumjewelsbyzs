import React from 'react';
import { Product } from '../types/jewelry';
import { useShop } from '../context/ShopContext';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    openQuickView,
    isInWishlist,
    toggleWishlist,
    formatPrice
  } = useShop();

  const isFavorited = isInWishlist(product.id);

  return (
    <div className="group relative flex flex-col bg-white border border-stone-200/80 transition-all duration-300 hover:shadow-lg hover:border-stone-300">
      
      {/* Visual Area (65-70% height) with Neutral Backdrop */}
      <div className="relative aspect-[4/3] sm:aspect-square w-full bg-[#F7F5F0] overflow-hidden">
        {/* Main Image with fallback */}
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={(e) => {
            // Elegant CSS fallback container if asset error
            const target = e.currentTarget;
            target.style.display = 'none';
            if (target.parentElement) {
              target.parentElement.classList.add('bg-stone-200', 'flex', 'items-center', 'justify-center');
              target.parentElement.innerHTML = `<span class="font-serif text-stone-500 text-sm italic font-medium p-4 text-center">${product.name}</span>`;
            }
          }}
        />

        {/* Quiet Subtle Single Tag (No Pill Badges) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {product.stockCount !== undefined && product.stockCount <= 0 && (
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-rose-900 text-white px-2 py-0.5 shadow-sm">
              Out of Stock
            </span>
          )}
          {product.stockCount !== undefined && product.stockCount > 0 && product.stockCount < 5 && (
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-amber-600 text-white px-2 py-0.5 shadow-sm">
              Low Stock: {product.stockCount} Left
            </span>
          )}
          {product.isSale && (
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-stone-900 text-amber-300 px-2 py-0.5 shadow-sm">
              Sale
            </span>
          )}
          {!product.isSale && product.isBestSeller && (
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-stone-100/90 text-stone-800 border border-stone-300 px-2 py-0.5 backdrop-blur-xs">
              Best Seller
            </span>
          )}
          {!product.isSale && !product.isBestSeller && product.isNew && (
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-amber-800 text-white px-2 py-0.5">
              New Arrival
            </span>
          )}
        </div>

        {/* Wishlist Button (Always accessible) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all duration-200 z-10 ${
            isFavorited
              ? 'bg-rose-50 text-rose-600 shadow-sm'
              : 'bg-white/80 text-stone-600 hover:text-stone-950 hover:bg-white shadow-xs'
          }`}
          aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
          title={isFavorited ? 'Favorited' : 'Save to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Hover Quick Action Drawer Bar (Shopify style reveal) */}
        <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-10">
          <button
            onClick={() => openQuickView(product)}
            className="flex-1 py-2 bg-white/95 hover:bg-white text-stone-900 text-xs font-medium uppercase tracking-wider shadow-md backdrop-blur-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-stone-200"
          >
            <Eye className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden sm:inline">Quick</span> View
          </button>
          <button
            onClick={() => product.stockCount !== undefined && product.stockCount <= 0 ? null : addToCart(product, 1)}
            disabled={product.stockCount !== undefined && product.stockCount <= 0}
            className={`flex-1 py-2 text-xs font-medium uppercase tracking-wider shadow-md flex items-center justify-center gap-1.5 transition-colors ${
              product.stockCount !== undefined && product.stockCount <= 0
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-stone-900 hover:bg-stone-800 text-white cursor-pointer'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            {product.stockCount !== undefined && product.stockCount <= 0 ? (
              <span>Sold Out</span>
            ) : (
              <span>Add <span className="hidden sm:inline">to Bag</span></span>
            )}
          </button>
        </div>
      </div>

      {/* Product Details Area */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          {/* Unboxed Metadata (Anti-slop discipline) */}
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-stone-500 uppercase tracking-wider font-mono mb-1">
            <span className="truncate">{product.subCategory}</span>
            <span
              className={`shrink-0 font-semibold ${
                (product.stockCount ?? 20) <= 0
                  ? 'text-rose-700'
                  : (product.stockCount ?? 20) < 5
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {(product.stockCount ?? 20) <= 0
                ? 'Out of Stock'
                : `${product.stockCount ?? 20} in stock`}
            </span>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => openQuickView(product)}
            className="font-serif text-base sm:text-lg font-medium text-stone-950 line-clamp-1 group-hover:text-amber-900 transition-colors cursor-pointer"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-stone-600">
            <div className="flex text-amber-500">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            </div>
            <span className="font-mono text-[11px] font-semibold text-stone-800 tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[11px] text-stone-400">
              ({product.reviewsCount})
            </span>
          </div>
        </div>

        {/* Pricing Area (Tabular Numerals) */}
        <div className="mt-3 pt-3 border-t border-stone-100 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm sm:text-base font-bold text-stone-950 tabular-nums tracking-tight">
              {formatPrice(product.pricePKR)}
            </span>
            {product.originalPricePKR && (
              <span className="font-mono text-xs text-stone-400 line-through tabular-nums">
                {formatPrice(product.originalPricePKR)}
              </span>
            )}
          </div>

          {/* Metal Finish Dot Preview */}
          <div className="flex items-center gap-1">
            {product.metalColor.map((color) => (
              <span
                key={color}
                title={color}
                className={`w-2.5 h-2.5 rounded-full border border-stone-300 ${
                  color === 'Yellow Gold'
                    ? 'bg-amber-400'
                    : color === 'Rose Gold'
                    ? 'bg-rose-300'
                    : 'bg-stone-300'
                }`}
              />
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
