import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, Star, ShieldCheck, Droplet, Check, ShoppingBag, MessageSquare, Ruler } from 'lucide-react';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    formatPrice,
    openSizeGuide
  } = useShop();

  const [selectedColor, setSelectedColor] = useState<'Yellow Gold' | 'White Rhodium' | 'Rose Gold'>('Yellow Gold');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>('');

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const currentImage = activeImage || product.image;

  const handleAddToCart = () => {
    addToCart(
      product,
      quantity,
      selectedColor,
      product.sizes && product.sizes.length > 0 ? selectedSize || product.sizes[0] : undefined
    );
    closeQuickView();
  };

  const handleWhatsAppQuickOrder = () => {
    const sizeStr = selectedSize ? ` (Size: ${selectedSize})` : '';
    const message = encodeURIComponent(
      `*Assalam-o-Alaikum!*\nI am interested in ordering:\n*Product:* ${product.name}\n*Metal:* ${selectedColor}${sizeStr}\n*Price:* ₨ ${product.pricePKR}\n*SKU:* ${product.sku}\n\nPlease confirm availability and delivery time.`
    );
    window.open(`https://wa.me/923394028297?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={closeQuickView}
        className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl border border-stone-200">
          
          {/* Close button */}
          <button
            onClick={closeQuickView}
            className="absolute top-4 right-4 z-20 p-2 text-stone-500 hover:text-stone-900 bg-white/80 rounded-full hover:bg-stone-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Left: Product Image & Gallery */}
            <div className="p-4 sm:p-6 flex flex-col justify-between bg-[#F7F5F0]">
              <div className="relative aspect-square w-full bg-white border border-stone-200 overflow-hidden flex items-center justify-center rounded">
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-2.5 left-2.5 bg-stone-900/80 backdrop-blur-md px-2.5 py-1 text-white text-[10px] font-mono rounded">
                  SKU: {product.sku}
                </div>
              </div>

              {/* Gallery Strip */}
              {product.allImages && product.allImages.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {product.allImages.slice(0, 6).map((imgUrl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-14 h-14 shrink-0 rounded overflow-hidden border-2 transition-all ${
                        currentImage === imgUrl ? 'border-amber-700 ring-1 ring-amber-700' : 'border-stone-200 hover:border-stone-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {/* Category & Badge */}
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500 font-mono mb-2">
                  <span>{product.subCategory}</span>
                  <span aria-hidden="true">·</span>
                  {product.stockCount !== undefined && product.stockCount <= 0 ? (
                    <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 border border-rose-200">
                      Out of Stock
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                      In Stock ({product.stockCount ?? 20} available)
                    </span>
                  )}
                </div>

                {/* Title */}
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-stone-950 mb-2">
                  {product.name}
                </h2>

                {/* Rating */}
                <div className="flex items-center gap-2 text-xs text-stone-600 mb-4">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-mono font-semibold text-stone-900 tabular-nums">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-stone-400">({product.reviewsCount} customer reviews)</span>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3 mb-6 pb-4 border-b border-stone-200">
                  <span className="font-mono text-2xl font-bold text-stone-950 tabular-nums">
                    {formatPrice(product.pricePKR)}
                  </span>
                  {product.originalPricePKR && (
                    <span className="font-mono text-sm text-stone-400 line-through tabular-nums">
                      {formatPrice(product.originalPricePKR)}
                    </span>
                  )}
                  <span className="text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-200 font-medium">
                    Save 15% with code ZS15
                  </span>
                </div>

                {/* Description */}
                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-6">
                  {product.description}
                </p>

                {/* Metal Finish Selector */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-800 mb-2">
                    Metal Finish: <span className="text-amber-800 font-normal">{selectedColor}</span>
                  </label>
                  <div className="flex gap-2">
                    {product.metalColor.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 text-xs font-medium border rounded transition-colors flex items-center gap-1.5 cursor-pointer ${
                          selectedColor === color
                            ? 'border-amber-700 bg-amber-50 text-amber-950 font-semibold ring-1 ring-amber-700'
                            : 'border-stone-300 text-stone-700 hover:border-stone-400'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            color === 'Yellow Gold'
                              ? 'bg-amber-400'
                              : color === 'Rose Gold'
                              ? 'bg-rose-300'
                              : 'bg-stone-300'
                          }`}
                        />
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ring Size Selector (if applicable) */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-stone-800">
                        Select Ring Size:
                      </label>
                      <button
                        type="button"
                        onClick={openSizeGuide}
                        className="text-xs text-amber-800 hover:text-amber-900 underline flex items-center gap-1 cursor-pointer"
                      >
                        <Ruler className="w-3 h-3" /> Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1 text-xs border rounded transition-colors cursor-pointer ${
                            (selectedSize || product.sizes?.[0]) === size
                              ? 'border-stone-900 bg-stone-900 text-white font-medium'
                              : 'border-stone-300 text-stone-700 hover:border-stone-400'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Features Pill-free Checklist */}
                <div className="bg-stone-50 p-3.5 border border-stone-200/80 mb-6 space-y-1.5">
                  {product.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-stone-600">
                      <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <div className="flex gap-2">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-stone-300 bg-white">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 text-stone-500 hover:text-stone-900"
                    >
                      -
                    </button>
                    <span className="px-2 font-mono text-xs font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-2 text-stone-500 hover:text-stone-900"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Bag CTA */}
                  <button
                    onClick={product.stockCount !== undefined && product.stockCount <= 0 ? undefined : handleAddToCart}
                    disabled={product.stockCount !== undefined && product.stockCount <= 0}
                    className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-md ${
                      product.stockCount !== undefined && product.stockCount <= 0
                        ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                        : 'bg-stone-950 hover:bg-stone-800 text-white cursor-pointer'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-amber-400" />
                    <span>
                      {product.stockCount !== undefined && product.stockCount <= 0 ? 'Item Sold Out' : 'Add to Shopping Bag'}
                    </span>
                  </button>
                </div>

                {/* WhatsApp Direct Buy */}
                <button
                  onClick={handleWhatsAppQuickOrder}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Order Directly via WhatsApp</span>
                </button>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
