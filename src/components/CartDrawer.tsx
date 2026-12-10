import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, Trash2, Plus, Minus, ShoppingBag, Gift, Tag, Check, MessageSquare, ArrowRight } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotalPKR,
    discountPKR,
    shippingPKR,
    giftWrapPKR,
    totalPKR,
    isGiftWrap,
    toggleGiftWrap,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    formatPrice,
    openCheckout
  } = useShop();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isCartOpen) return null;

  // Free shipping threshold calculations (₨ 2,000 nationwide free shipping)
  const freeShippingThreshold = 2000;
  const progressPercent = Math.min(100, Math.round((subtotalPKR / freeShippingThreshold) * 100));
  const amountNeeded = freeShippingThreshold - subtotalPKR;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      setCouponError('');
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon. Try ZS15 for 15% off.');
    }
  };

  // WhatsApp Order message builder
  const handleWhatsAppOrder = () => {
    const itemsText = cart
      .map(
        (item) =>
          `• ${item.product.name} (${item.selectedColor}${item.selectedSize ? `, Size: ${item.selectedSize}` : ''}) x${item.quantity} = ₨ ${item.product.pricePKR * item.quantity}`
      )
      .join('\n');

    const message = encodeURIComponent(
      `*Assalam-o-Alaikum Premium Jewels by ZS!*\n\nI want to place an order from your website:\n\n${itemsText}\n\n*Subtotal:* ₨ ${subtotalPKR}\n${discountPKR > 0 ? `*Sale Discount (15%):* -₨ ${discountPKR}\n` : ''}${isGiftWrap ? `*Luxury Velvet Gift Box:* ₨ 250\n` : ''}*Shipping:* ${shippingPKR === 0 ? 'FREE Nationwide' : `₨ ${shippingPKR}`}\n*Total Payable:* ₨ ${totalPKR}\n\nPlease confirm availability and dispatch details. JazakAllah!`
    );

    window.open(`https://wa.me/923394028297?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="absolute inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-[#FAF8F5]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-700" />
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Your Shopping Bag ({cart.reduce((a, c) => a + c.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-200 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Dynamic Progress Bar */}
          <div className="px-5 py-3 bg-amber-50/80 border-b border-amber-200/60">
            <div className="flex items-center justify-between text-xs text-amber-950 font-medium mb-1.5">
              {subtotalPKR >= freeShippingThreshold ? (
                <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> You unlocked Free Nationwide Express Delivery!
                </span>
              ) : (
                <span>
                  Add <strong className="font-mono text-amber-900">₨ {amountNeeded.toLocaleString('en-PK')}</strong> more for <strong className="text-amber-900">FREE SHIPPING</strong>
                </span>
              )}
              <span className="font-mono text-[11px] text-amber-800">{progressPercent}%</span>
            </div>
            <div className="w-full bg-amber-200/70 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-600 h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-stone-100">
            {cart.length === 0 ? (
              <div className="py-16 text-center">
                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="font-serif text-lg text-stone-800 font-medium">Your bag is empty</p>
                <p className="text-stone-500 text-xs mt-1 max-w-xs mx-auto mb-6">
                  Explore our anti-tarnish stainless steel and zircon collection.
                </p>
                <button
                  onClick={closeCart}
                  className="px-6 py-2.5 bg-stone-900 text-white text-xs uppercase tracking-wider font-medium hover:bg-stone-800"
                >
                  Discover Jewelry
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                  {/* Thumbnail */}
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover bg-stone-100 border border-stone-200 rounded-sm shrink-0"
                    referrerPolicy="no-referrer"
                  />

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-sm font-medium text-stone-900 line-clamp-1">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-stone-400 hover:text-rose-600 transition-colors p-0.5"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-stone-500 mt-0.5">
                        Finish: <span className="text-stone-800 font-medium">{item.selectedColor}</span>
                        {item.selectedSize && (
                          <span> · Size: <span className="text-stone-800 font-medium">{item.selectedSize}</span></span>
                        )}
                      </div>
                    </div>

                    {/* Stepper & Price */}
                    <div className="flex items-center justify-between mt-2 pt-2">
                      <div className="flex items-center border border-stone-200 rounded">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-medium text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-xs font-bold text-stone-950 tabular-nums">
                          {formatPrice(item.product.pricePKR * item.quantity)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-stone-400 font-mono">
                            {formatPrice(item.product.pricePKR)} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer Actions (When cart has items) */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-stone-200 bg-[#FAF8F5] space-y-3.5">
              
              {/* Luxury Gift Packaging Addon */}
              <label className="flex items-center gap-2.5 text-xs text-stone-700 cursor-pointer p-2 bg-white border border-stone-200 rounded">
                <input
                  type="checkbox"
                  checked={isGiftWrap}
                  onChange={toggleGiftWrap}
                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                />
                <Gift className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="flex-1">
                  Add Signature Velvet Gift Box & Gold Ribbon (+{formatPrice(250)})
                </span>
              </label>

              {/* Promo Coupon Bar */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between text-xs bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-1.5 rounded">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    Coupon <strong className="font-mono">{appliedCoupon}</strong> Applied (15% OFF)
                  </span>
                  <button
                    onClick={removeCoupon}
                    className="text-stone-400 hover:text-rose-600 text-xs ml-2 underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Discount code (e.g. ZS15)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="w-full text-xs uppercase font-mono px-3 py-2 border border-stone-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-amber-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-medium uppercase tracking-wider rounded transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-stone-600 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-stone-900 tabular-nums">{formatPrice(subtotalPKR)}</span>
                </div>
                {discountPKR > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Sale Discount (15% off)</span>
                    <span className="font-mono tabular-nums">- {formatPrice(discountPKR)}</span>
                  </div>
                )}
                {isGiftWrap && (
                  <div className="flex justify-between">
                    <span>Velvet Gift Box</span>
                    <span className="font-mono tabular-nums">{formatPrice(giftWrapPKR)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping (Nationwide Pakistan)</span>
                  <span className="font-mono tabular-nums">
                    {shippingPKR === 0 ? (
                      <span className="text-emerald-700 font-medium">FREE</span>
                    ) : (
                      formatPrice(shippingPKR)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-stone-950 pt-2 border-t border-stone-200">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base font-bold tabular-nums text-amber-900">
                    {formatPrice(totalPKR)}
                  </span>
                </div>
              </div>

              {/* Primary Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    closeCart();
                    openCheckout();
                  }}
                  className="w-full py-3.5 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Direct WhatsApp Ordering */}
                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Instant Order on WhatsApp</span>
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
