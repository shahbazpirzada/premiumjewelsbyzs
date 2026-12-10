import React from 'react';
import { useShop } from '../context/ShopContext';
import { PRODUCTS } from '../data/products';
import { Heart, ShoppingBag, ArrowLeft, Trash2 } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart, openQuickView, formatPrice, navigate, products } = useShop();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-[80vh] py-12 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Return */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Jewelry Boutique</span>
          </button>
        </div>

        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-stone-200">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-amber-800 font-semibold mb-1">
              Personal Collection
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-950 font-normal">
              My Saved Wishlist ({savedProducts.length})
            </h1>
          </div>
          <p className="text-stone-500 text-xs sm:text-sm mt-2 sm:mt-0">
            Items saved for future gala events and everyday gifting
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white border border-stone-200 p-12 text-center max-w-lg mx-auto rounded shadow-xs">
            <Heart className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-xl text-stone-900 font-medium mb-1">
              Your wishlist is empty
            </h3>
            <p className="text-stone-500 text-xs mb-6 max-w-xs mx-auto">
              Tap the heart icon on any jewelry piece to save it here for later.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
            >
              Explore Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-stone-200 rounded overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-square bg-[#F7F5F0] overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover object-center cursor-pointer hover:scale-105 transition-transform duration-300"
                    onClick={() => openQuickView(product)}
                    referrerPolicy="no-referrer"
                  />
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 text-rose-600 hover:bg-white rounded-full shadow-xs"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <div className="text-[10px] text-stone-500 uppercase tracking-wider font-mono">
                      {product.subCategory}
                    </div>
                    <h3
                      onClick={() => openQuickView(product)}
                      className="font-serif text-base font-medium text-stone-950 mt-1 line-clamp-1 cursor-pointer hover:text-amber-800"
                    >
                      {product.name}
                    </h3>
                    <div className="mt-2 font-mono text-sm font-bold text-stone-900 tabular-nums">
                      {formatPrice(product.pricePKR)}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex gap-2">
                    <button
                      onClick={() => addToCart(product, 1)}
                      className="flex-1 py-2 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
