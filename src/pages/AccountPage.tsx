import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Order } from '../types/jewelry';
import { 
  User, Package, MapPin, Heart, LogOut, ArrowLeft, Award, 
  Clock, Truck, CheckCircle2, Search, XCircle, AlertCircle, 
  Phone, ArrowRight, ShieldCheck 
} from 'lucide-react';

export const AccountPage: React.FC = () => {
  const { user, logout, navigate, formatPrice, isAdmin, allOrders } = useShop();

  // 'Track My Order' interactive lookup state
  const [searchOrderId, setSearchOrderId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F5]">
        <div className="w-16 h-16 rounded-full bg-stone-200 text-stone-600 flex items-center justify-center mb-4">
          <User className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl text-stone-900 font-medium mb-2">
          Customer Portal Sign In
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm max-w-sm mb-6">
          Please sign in with your email to view your past orders, tracking codes, and VIP member benefits.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3 bg-stone-950 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
        >
          Go to Sign In Page
        </button>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Track My Order Search Handler
  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const query = searchOrderId.trim().toLowerCase();

    if (!query) {
      setSearchError('Please enter an Order ID or Number (e.g. ZS-2026-8831).');
      return;
    }

    // Search across all orders in system or user orders (case-insensitive & matches orderNumber or id or trackingNumber)
    const combinedOrders = [...(allOrders || []), ...(user.orders || [])];
    const found = combinedOrders.find(
      (o) =>
        o.orderNumber.toLowerCase() === query ||
        o.id.toLowerCase() === query ||
        o.trackingNumber.toLowerCase() === query ||
        o.orderNumber.toLowerCase().includes(query) ||
        o.id.toLowerCase().includes(query)
    );

    setHasSearched(true);
    if (found) {
      setTrackedOrder(found);
    } else {
      setTrackedOrder(null);
      setSearchError(`No order found matching "${searchOrderId}". Please check the ID or contact support.`);
    }
  };

  const handleClearTrack = () => {
    setSearchOrderId('');
    setTrackedOrder(null);
    setHasSearched(false);
    setSearchError('');
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Dispatched':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-300';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-300';
    }
  };

  return (
    <div className="min-h-[85vh] py-10 bg-[#FAF8F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top return link */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Jewelry Boutique</span>
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs text-rose-700 hover:text-rose-900 font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* User VIP Profile Header */}
        <div className="bg-stone-950 text-white p-6 sm:p-8 rounded shadow-lg border border-stone-800 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-stone-900 border border-amber-500 flex items-center justify-center text-amber-300 font-serif font-bold text-xl">
              ZS
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-white">
                {user.name}
              </h1>
              <p className="text-xs text-stone-400 mt-0.5 font-mono">
                {user.email} · {user.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-stone-800 pt-4 sm:pt-0 sm:pl-8">
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Store Admin Panel</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                  {user.memberTier}
                </div>
                <div className="text-xs text-stone-300 font-mono">
                  {user.points} Reward Points
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/wishlist')}
              className="px-3 py-2 bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 text-xs rounded transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Wishlist</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* NEW FEATURE: 'TRACK MY ORDER' SEARCH & STATUS MODULE     */}
        {/* ======================================================== */}
        <div className="mb-8 bg-white border border-stone-200 rounded p-6 sm:p-8 shadow-xs">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-800 font-bold mb-1">
              <Truck className="w-4 h-4 text-amber-700" />
              <span>Express Delivery Tracking Service</span>
            </div>
            <h2 className="font-serif text-2xl font-medium text-stone-900 mb-2">
              Track My Order
            </h2>
            <p className="text-xs text-stone-600 mb-5 leading-relaxed">
              Enter your Order Number (e.g. <strong className="font-mono text-stone-900">ZS-2026-8831</strong>) or Courier Tracking ID to check live real-time status across Pakistan (Pending, Processing, Dispatched, or Delivered).
            </p>

            <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchOrderId}
                  onChange={(e) => setSearchOrderId(e.target.value)}
                  placeholder="Enter Order ID (e.g. ZS-2026-8831 or TCS tracking)..."
                  className="w-full text-xs font-mono pl-10 pr-4 py-3 bg-[#FAF8F5] border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-6 py-3 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Search className="w-3.5 h-3.5 text-amber-400" />
                  <span>Track Status</span>
                </button>
                {hasSearched && (
                  <button
                    type="button"
                    onClick={handleClearTrack}
                    className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>

            {/* Error / Not Found Alert */}
            {searchError && (
              <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{searchError}</span>
              </div>
            )}

            {/* Tracked Order Result Card */}
            {trackedOrder && (
              <div className="mt-6 border border-amber-300/80 rounded bg-amber-50/30 p-5 sm:p-6 transition-all duration-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-amber-200/70 gap-3">
                  <div>
                    <div className="text-[10px] uppercase font-mono tracking-wider text-amber-800 font-bold">
                      Order Located
                    </div>
                    <div className="font-serif text-xl font-medium text-stone-900">
                      {trackedOrder.orderNumber}
                    </div>
                    <div className="text-xs text-stone-500 font-mono">
                      Placed on {trackedOrder.date} · Payment: {trackedOrder.paymentMethod}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded text-xs font-bold font-mono uppercase border ${getStatusColor(trackedOrder.status)}`}>
                      Current Status: {trackedOrder.status}
                    </span>
                    <span className="font-mono font-bold text-stone-950 text-base">
                      {formatPrice(trackedOrder.totalPKR)}
                    </span>
                  </div>
                </div>

                {/* Status Progress Stepper Indicator */}
                <div className="py-6">
                  <div className="relative">
                    {/* Connecting line */}
                    <div className="absolute top-1/2 left-0 right-0 h-1 bg-stone-200 -translate-y-1/2 z-0" />
                    <div 
                      className={`absolute top-1/2 left-0 h-1 -translate-y-1/2 z-0 transition-all duration-500 ${
                        trackedOrder.status === 'Delivered' 
                          ? 'w-full bg-emerald-600' 
                          : trackedOrder.status === 'Dispatched' 
                          ? 'w-2/3 bg-amber-600' 
                          : 'w-1/3 bg-amber-600'
                      }`} 
                    />

                    {/* Stepper Points */}
                    <div className="relative z-10 flex justify-between">
                      {/* Step 1: Order Confirmed */}
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-stone-900 mt-2">Placed & Verified</span>
                        <span className="text-[10px] text-stone-500 font-mono">Confirmed</span>
                      </div>

                      {/* Step 2: Processing & Packaging */}
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                          trackedOrder.status === 'Processing' || trackedOrder.status === 'Dispatched' || trackedOrder.status === 'Delivered'
                            ? 'bg-amber-600 text-white'
                            : 'bg-stone-200 text-stone-500'
                        }`}>
                          <Clock className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-stone-900 mt-2">Packaging</span>
                        <span className="text-[10px] text-stone-500 font-mono">Velvet Box</span>
                      </div>

                      {/* Step 3: Dispatched */}
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                          trackedOrder.status === 'Dispatched' || trackedOrder.status === 'Delivered'
                            ? 'bg-amber-600 text-white'
                            : 'bg-stone-200 text-stone-500'
                        }`}>
                          <Truck className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-stone-900 mt-2">Dispatched</span>
                        <span className="text-[10px] text-stone-500 font-mono">TCS / Leopards</span>
                      </div>

                      {/* Step 4: Delivered */}
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${
                          trackedOrder.status === 'Delivered'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-stone-200 text-stone-500'
                        }`}>
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-stone-900 mt-2">Delivered</span>
                        <span className="text-[10px] text-stone-500 font-mono">At Doorstep</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Details & Courier Tracking */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-amber-200/60 text-xs">
                  <div className="space-y-1">
                    <div className="text-stone-500">Delivery Recipient:</div>
                    <div className="font-semibold text-stone-900">{trackedOrder.shippingAddress.fullName}</div>
                    <div className="text-stone-600">{trackedOrder.shippingAddress.street}, {trackedOrder.shippingAddress.city}</div>
                    <div className="font-mono text-stone-500">{trackedOrder.shippingAddress.phone}</div>
                  </div>

                  <div className="space-y-1.5 sm:text-right">
                    <div className="text-stone-500">Official Courier Tracking ID:</div>
                    <div className="font-mono font-bold text-amber-900 text-sm">{trackedOrder.trackingNumber}</div>
                    <div className="pt-1">
                      <a
                        href={`https://wa.me/923394028297?text=Assalam-o-Alaikum,%20I%20am%20tracking%20my%20order%20${trackedOrder.orderNumber}.%20Tracking%20number:%20${trackedOrder.trackingNumber}.%20Please%20update%20me%20on%20dispatch%20status.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold rounded transition-colors"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Instant WhatsApp Dispatch Update</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Items in this tracked order */}
                <div className="mt-4 pt-4 border-t border-amber-200/60">
                  <div className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold mb-2">
                    Included Jewelry Pieces ({trackedOrder.items.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {trackedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 bg-white p-2.5 rounded border border-stone-200 text-xs">
                        {item.image && (
                          <img src={item.image} alt="" className="w-9 h-9 object-cover rounded border" />
                        )}
                        <div className="flex-1 truncate">
                          <div className="font-medium text-stone-900 truncate">{item.productName}</div>
                          <div className="text-[10px] text-stone-500 font-mono">
                            {item.quantity}x · {item.selectedColor} · ₨ {item.pricePKR}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Two-column layout: Orders (Left 2/3), Addresses & VIP perks (Right 1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Orders Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h2 className="font-serif text-xl font-medium text-stone-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-800" />
                <span>My Complete Order History ({user.orders.length})</span>
              </h2>
              <span className="text-xs text-stone-500">Tracked with TCS & Leopards</span>
            </div>

            {user.orders.length === 0 ? (
              <div className="bg-white p-8 border border-stone-200 text-center rounded">
                <Package className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h4 className="font-serif text-base text-stone-800 font-medium">No orders yet</h4>
                <p className="text-xs text-stone-500 mt-1 mb-4">
                  Discover our anti-tarnish rings, pendants and bracelets.
                </p>
                <button
                  onClick={() => navigate('/')}
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-stone-800"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {user.orders.map((order) => (
                  <div key={order.id} className="bg-white border border-stone-200 rounded p-5 shadow-xs">
                    
                    {/* Order Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100 text-xs">
                      <div>
                        <span className="font-mono font-bold text-stone-900 text-sm">{order.orderNumber}</span>
                        <span className="text-stone-400 ml-2">Placed on {order.date}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                        <span className="font-mono font-bold text-stone-900 text-sm">
                          {formatPrice(order.totalPKR)}
                        </span>
                      </div>
                    </div>

                    {/* Tracking Info */}
                    <div className="py-2.5 flex items-center justify-between text-xs bg-stone-50 px-3 rounded mt-3">
                      <div className="flex items-center gap-2 text-stone-700">
                        <Truck className="w-4 h-4 text-amber-700" />
                        <span>Courier Tracking: <strong className="font-mono">{order.trackingNumber}</strong></span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchOrderId(order.orderNumber);
                            setTrackedOrder(order);
                            setHasSearched(true);
                            setSearchError('');
                            window.scrollTo({ top: 180, behavior: 'smooth' });
                          }}
                          className="text-stone-700 hover:text-stone-950 font-medium underline text-[11px] cursor-pointer"
                        >
                          Quick Track View
                        </button>
                        <a
                          href={`https://wa.me/923394028297?text=Please%20update%20me%20on%20order%20${order.orderNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-amber-800 hover:text-amber-950 font-medium underline text-[11px]"
                        >
                          Track on WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="divide-y divide-stone-100 mt-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.productName}
                                className="w-12 h-12 object-cover rounded bg-stone-100 border border-stone-200 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <div>
                              <div className="font-serif text-sm font-medium text-stone-900">
                                {item.productName}
                              </div>
                              <div className="text-[11px] text-stone-500">
                                Finish: {item.selectedColor}
                                {item.selectedSize && ` · Size: ${item.selectedSize}`} · Qty: {item.quantity}
                              </div>
                            </div>
                          </div>

                          <div className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                            {formatPrice(item.pricePKR * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer Address */}
                    <div className="pt-3 border-t border-stone-100 text-[11px] text-stone-500 flex justify-between items-center">
                      <span>Delivery to: {order.shippingAddress.street}, {order.shippingAddress.city}</span>
                      <span>Payment: {order.paymentMethod}</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Addresses & VIP Perks */}
          <div className="space-y-6">
            
            {/* Saved Addresses */}
            <div className="bg-white p-5 border border-stone-200 rounded">
              <h3 className="font-serif text-base font-semibold text-stone-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-700" />
                <span>Saved Shipping Address</span>
              </h3>

              {user.savedAddresses.map((addr, idx) => (
                <div key={idx} className="text-xs text-stone-600 bg-stone-50 p-3 rounded border border-stone-200">
                  <div className="font-semibold text-stone-900">{addr.fullName}</div>
                  <div>{addr.street}</div>
                  <div>{addr.city}, {addr.province} {addr.postalCode}</div>
                  <div className="mt-1 font-mono text-stone-500">{addr.phone}</div>
                </div>
              ))}
            </div>

            {/* VIP Member Tier Card */}
            <div className="bg-gradient-to-br from-amber-500 to-amber-700 text-white p-5 rounded shadow-md">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold mb-1">
                <Award className="w-4 h-4 text-white" />
                <span>ZS Gold Privilege Status</span>
              </div>
              <h4 className="font-serif text-lg font-medium text-white mb-2">
                15% Permanent Sale Discount
              </h4>
              <p className="text-xs text-amber-100 leading-relaxed mb-4">
                Use your private coupon code <strong className="font-mono text-white underline">ZS15</strong> at checkout anytime to redeem your 15% VIP member discount.
              </p>
              <div className="pt-3 border-t border-amber-400/40 text-[11px] text-amber-100">
                Complimentary lifetime jewelry cleaning & inspect service at our Lahore & Karachi ateliers.
              </div>
            </div>

            {/* Need Assistance? */}
            <div className="bg-white p-5 border border-stone-200 rounded text-xs space-y-2">
              <h4 className="font-semibold text-stone-900">VIP Concierge Helpline</h4>
              <p className="text-stone-600">
                Have questions about ring resizing, order tracking, or custom pieces? Reach our dedicated personal shopper.
              </p>
              <a
                href="https://wa.me/923394028297?text=Hi,%20I%20am%20a%20ZS%20account%20holder%20requesting%20assistance"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 font-medium text-emerald-700 hover:text-emerald-800 underline"
              >
                Connect on WhatsApp Concierge (+92 339 4028297)
              </a>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
