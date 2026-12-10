import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Order, UserAddress } from '../types/jewelry';
import { X, CheckCircle2, ShieldCheck, Truck, CreditCard, Banknote, Smartphone, ArrowRight } from 'lucide-react';

const PAKISTANI_CITIES = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad',
  'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Sukkur'
];

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    closeCheckout,
    cart,
    subtotalPKR,
    discountPKR,
    shippingPKR,
    giftWrapPKR,
    totalPKR,
    appliedCoupon,
    formatPrice,
    placeOrder,
    user
  } = useShop();

  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [formData, setFormData] = useState<UserAddress>({
    fullName: user?.name || '',
    phone: user?.phone || '+92 ',
    street: user?.savedAddresses[0]?.street || '',
    city: user?.savedAddresses[0]?.city || 'Lahore',
    province: 'Punjab',
    postalCode: '54000'
  });

  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Cash on Delivery (COD)');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const order = placeOrder(formData, paymentMethod, customerEmail);
      setPlacedOrder(order);
      setIsSubmitting(false);
    }, 800);
  };

  const handleWhatsAppShare = (order: Order) => {
    const text = encodeURIComponent(
      `*Order Placed at Premium Jewels by ZS!*\n\n*Order #:* ${order.orderNumber}\n*Total:* ₨ ${order.totalPKR}\n*Method:* ${order.paymentMethod}\n*Delivery to:* ${order.shippingAddress.fullName}, ${order.shippingAddress.city}\n\nPlease dispatch as soon as possible. Thank you!`
    );
    window.open(`https://wa.me/923394028297?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={() => !placedOrder && closeCheckout()}
        className="fixed inset-0 bg-stone-950/75 backdrop-blur-xs transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-3xl border border-stone-200">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#FAF8F5]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-stone-900 text-amber-300 font-serif font-bold text-xs flex items-center justify-center">
                ZS
              </div>
              <h2 className="font-serif text-lg font-medium text-stone-900">
                {placedOrder ? 'Order Confirmation' : 'Secure Express Checkout'}
              </h2>
            </div>
            <button
              onClick={closeCheckout}
              className="p-1.5 text-stone-400 hover:text-stone-900 rounded-full hover:bg-stone-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* If Order Placed: Show Confirmation State */}
          {placedOrder ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="font-serif text-2xl text-stone-900 font-medium mb-1">
                Thank You, {placedOrder.shippingAddress.fullName}!
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm mb-4">
                Your order <strong className="font-mono text-amber-800">{placedOrder.orderNumber}</strong> has been received and is being prepared with white-glove care.
              </p>

              {/* Order Details Receipt Box */}
              <div className="bg-[#FAF8F5] border border-stone-200 p-5 rounded text-left max-w-md mx-auto mb-6 text-xs space-y-2">
                <div className="flex justify-between pb-2 border-b border-stone-200 font-semibold text-stone-900">
                  <span>Tracking Number (TCS / Leopards):</span>
                  <span className="font-mono text-amber-900">{placedOrder.trackingNumber}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Payment Method:</span>
                  <span className="font-medium text-stone-900">{placedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping Address:</span>
                  <span className="font-medium text-stone-900 text-right">
                    {placedOrder.shippingAddress.street}, {placedOrder.shippingAddress.city}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Contact Phone:</span>
                  <span className="font-medium text-stone-900">{placedOrder.shippingAddress.phone}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-200 text-sm font-bold text-stone-950">
                  <span>Total Amount Due:</span>
                  <span className="font-mono text-amber-900">{formatPrice(placedOrder.totalPKR)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <button
                  onClick={() => handleWhatsAppShare(placedOrder)}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                >
                  <span>Send Confirmation on WhatsApp</span>
                </button>
                <button
                  onClick={closeCheckout}
                  className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* Checkout Form */
            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Left Column: Customer & Delivery Details */}
              <div className="space-y-4">
                <div className="text-xs uppercase tracking-wider font-semibold text-stone-800 border-b border-stone-200 pb-2">
                  1. Shipping Information (Pakistan)
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    placeholder="e.g. Ayesha Malik"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Email Address (For Instant Order Confirmation & Tracking) *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    placeholder="e.g. client@gmail.com"
                  />
                  <span className="text-[10px] text-amber-800 font-mono">
                    Instant confirmation email dispatched both to you and Admin (+92 339 4028297)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    WhatsApp / Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-xs font-mono px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    placeholder="+92 300 1234567"
                  />
                  <span className="text-[10px] text-stone-500">For courier delivery verification SMS/call</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Street Address & House / Flat # *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    placeholder="House #, Street #, Sector / Phase / Area"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      City *
                    </label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    >
                      {PAKISTANI_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Province
                    </label>
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    >
                      <option value="Punjab">Punjab</option>
                      <option value="Sindh">Sindh</option>
                      <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                      <option value="Balochistan">Balochistan</option>
                      <option value="Islamabad Capital">Islamabad Capital</option>
                    </select>
                  </div>
                </div>

                {/* Trust Seal */}
                <div className="bg-amber-50/60 p-3 border border-amber-200/60 rounded flex items-center gap-2.5 text-[11px] text-amber-900">
                  <Truck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Insured shipping dispatched via TCS / Leopard Courier with real-time SMS tracking.</span>
                </div>
              </div>

              {/* Right Column: Payment & Order Summary */}
              <div className="space-y-4">
                <div className="text-xs uppercase tracking-wider font-semibold text-stone-800 border-b border-stone-200 pb-2">
                  2. Payment Method
                </div>

                <div className="space-y-2">
                  {/* Option 1: COD */}
                  <label className={`flex items-start gap-3 p-3 border rounded cursor-pointer transition-colors ${
                    paymentMethod === 'Cash on Delivery (COD)' ? 'border-amber-700 bg-amber-50/50' : 'border-stone-200'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Cash on Delivery (COD)'}
                      onChange={() => setPaymentMethod('Cash on Delivery (COD)')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                        <Banknote className="w-4 h-4 text-emerald-700" /> Cash on Delivery (COD)
                      </div>
                      <div className="text-stone-500 text-[11px] mt-0.5">
                        Pay cash to rider upon inspecting parcel at your doorstep.
                      </div>
                    </div>
                  </label>

                  {/* Option 2: EasyPaisa / JazzCash */}
                  <label className={`flex items-start gap-3 p-3 border rounded cursor-pointer transition-colors ${
                    paymentMethod === 'EasyPaisa / JazzCash' ? 'border-amber-700 bg-amber-50/50' : 'border-stone-200'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'EasyPaisa / JazzCash'}
                      onChange={() => setPaymentMethod('EasyPaisa / JazzCash')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-amber-700" /> EasyPaisa / JazzCash
                      </div>
                      <div className="text-stone-500 text-[11px] mt-0.5">
                        Instant mobile transfer (Account: 0321-4567890).
                      </div>
                    </div>
                  </label>

                  {/* Option 3: Bank Transfer */}
                  <label className={`flex items-start gap-3 p-3 border rounded cursor-pointer transition-colors ${
                    paymentMethod === 'Bank Transfer' ? 'border-amber-700 bg-amber-50/50' : 'border-stone-200'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Bank Transfer'}
                      onChange={() => setPaymentMethod('Bank Transfer')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-blue-700" /> Direct Bank Transfer
                      </div>
                      <div className="text-stone-500 text-[11px] mt-0.5">
                        Meezan / HBL Bank account details provided after confirmation.
                      </div>
                    </div>
                  </label>

                  {/* Option 4: Card */}
                  <label className={`flex items-start gap-3 p-3 border rounded cursor-pointer transition-colors ${
                    paymentMethod === 'Credit/Debit Card' ? 'border-amber-700 bg-amber-50/50' : 'border-stone-200'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Credit/Debit Card'}
                      onChange={() => setPaymentMethod('Credit/Debit Card')}
                      className="mt-0.5 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-stone-700" /> Visa / Mastercard Debit or Credit
                      </div>
                      <div className="text-stone-500 text-[11px] mt-0.5">
                        Secure 256-bit encrypted card gateway.
                      </div>
                    </div>
                  </label>
                </div>

                {/* Order Summary Box */}
                <div className="bg-[#FAF8F5] p-3.5 border border-stone-200 rounded text-xs space-y-1.5 mt-4">
                  <div className="flex justify-between text-stone-600">
                    <span>Items ({cart.reduce((a, c) => a + c.quantity, 0)}):</span>
                    <span className="font-mono text-stone-900 tabular-nums">{formatPrice(subtotalPKR)}</span>
                  </div>
                  {discountPKR > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount ({appliedCoupon}):</span>
                      <span className="font-mono tabular-nums">- {formatPrice(discountPKR)}</span>
                    </div>
                  )}
                  {giftWrapPKR > 0 && (
                    <div className="flex justify-between text-stone-600">
                      <span>Velvet Gift Box:</span>
                      <span className="font-mono tabular-nums">{formatPrice(giftWrapPKR)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping:</span>
                    <span className="font-mono tabular-nums">
                      {shippingPKR === 0 ? <strong className="text-emerald-700 font-medium">FREE</strong> : formatPrice(shippingPKR)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-stone-950 pt-2 border-t border-stone-200">
                    <span>Grand Total:</span>
                    <span className="font-mono text-base text-amber-900">{formatPrice(totalPKR)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || cart.length === 0}
                  className="w-full py-3.5 bg-stone-950 hover:bg-stone-800 disabled:bg-stone-400 text-white text-xs font-semibold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  {isSubmitting ? (
                    <span>Placing Secure Order...</span>
                  ) : (
                    <>
                      <span>Confirm & Place Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};
