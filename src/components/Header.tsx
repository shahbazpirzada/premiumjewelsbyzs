import React from 'react';
import { useShop } from '../context/ShopContext';
import { Search, Heart, ShoppingBag, User as UserIcon, Sparkles, Settings } from 'lucide-react';
import { SITE_LOGO } from '../data/products';

export const Header: React.FC = () => {
  const {
    navigate,
    currentPath,
    cartCount,
    wishlist,
    openCart,
    openSearch,
    openCategoryDrawer,
    setSelectedCategory,
    categories,
    user,
    isAdmin
  } = useShop();

  const handleNavClick = (category: string) => {
    setSelectedCategory(category);
    if (currentPath !== '/') {
      navigate('/');
    }
    // Smooth scroll to catalog section if already on home
    const catalogEl = document.getElementById('collection-catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = categories.slice(0, 5).map((cat) => ({
    label: cat.id === 'all' ? 'All Jewels' : cat.name,
    id: cat.id
  }));

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Zone 1: 3-Lines Side Menu Button & Brand wordmark */}
          <div className="flex items-center gap-2 sm:gap-3.5">
            {/* 3-Lines Hamburger Menu Button (Desktop & Mobile) - Opens side panel with all menus & subcategories */}
            <button
              onClick={openCategoryDrawer}
              className="flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 text-stone-800 hover:text-amber-900 hover:bg-amber-50/80 rounded transition-all cursor-pointer group border border-stone-300/80 bg-white/80 shadow-2xs"
              aria-label="Open side menu with categories and sub-menus"
              title="Open Side Menu & Categories"
            >
              <div className="flex flex-col justify-center items-start gap-1 w-4 sm:w-4.5 py-0.5">
                <span className="w-4 sm:w-4.5 h-0.5 bg-stone-900 group-hover:bg-amber-800 transition-colors rounded-full"></span>
                <span className="w-3 sm:w-3.5 h-0.5 bg-stone-900 group-hover:bg-amber-800 transition-colors rounded-full"></span>
                <span className="w-4 sm:w-4.5 h-0.5 bg-stone-900 group-hover:bg-amber-800 transition-colors rounded-full"></span>
              </div>
              <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-widest text-stone-900 group-hover:text-amber-900 font-mono">
                Menu
              </span>
            </button>

            <button
              onClick={() => navigate('/')}
              className="group flex items-center gap-2.5 text-left focus:outline-none"
              aria-label="Premium Jewels by ZS Home"
            >
              {/* Authentic Scraped Logo */}
              <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-stone-900 flex items-center justify-center shadow-sm shrink-0">
                <img
                  src={SITE_LOGO}
                  alt="Premium Jewels by ZS Official Logo"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.innerHTML = '<span class="font-display font-bold text-amber-300 text-sm">ZS</span>';
                    }
                  }}
                />
              </div>
              
              <div className="flex items-center">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wide text-stone-950">
                  Premium jewels by ZS
                </span>
              </div>
            </button>
          </div>

          {/* Zone 2: Clean text navigation links with subtle hover underlines */}
          <nav className="hidden lg:flex items-center space-x-7 text-xs tracking-wider uppercase font-medium text-stone-700">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="hover:text-amber-800 transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-amber-600 hover:after:w-full after:transition-all cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1-2 primary actions (Search, Wishlist, Account URL, Shopping Bag) */}
          <div className="flex items-center space-x-1 sm:space-x-3">
            {/* Search Trigger */}
            <button
              onClick={openSearch}
              className="p-2 text-stone-700 hover:text-stone-950 hover:bg-stone-200/50 rounded-full transition-colors"
              aria-label="Search jewelry"
              title="Search catalog"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Wishlist */}
            <button
              onClick={() => navigate('/wishlist')}
              className="p-2 text-stone-700 hover:text-stone-950 hover:bg-stone-200/50 rounded-full transition-colors relative"
              aria-label="View wishlist"
              title="Wishlist"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-amber-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Admin Dashboard Quick Button if Admin */}
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className={`p-2 rounded-full transition-colors flex items-center gap-1.5 ${
                  currentPath === '/admin'
                    ? 'bg-amber-800 text-amber-200'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                }`}
                title="Admin Dashboard: Manage Products & Categories"
              >
                <Settings className="w-4 h-4 text-amber-900" />
                <span className="hidden sm:inline text-xs font-semibold">Admin</span>
              </button>
            )}

            {/* Account / Login - Direct URL change */}
            <button
              onClick={() => navigate(user ? '/account' : '/login')}
              className={`p-2 rounded-full transition-colors flex items-center gap-1.5 ${
                currentPath.startsWith('/login') || currentPath.startsWith('/account')
                  ? 'bg-stone-900 text-amber-300'
                  : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/50'
              }`}
              aria-label={user ? 'Customer Account' : 'Sign in to account'}
              title={user ? `Account (${user.name})` : 'Sign In'}
            >
              <UserIcon className="w-4 h-4" />
              {user ? (
                <span className="hidden xl:inline text-xs font-medium max-w-[80px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              ) : (
                <span className="hidden xl:inline text-xs font-medium">Login</span>
              )}
            </button>

            {/* Cart Drawer Trigger */}
            <button
              onClick={openCart}
              className="flex items-center gap-2 px-3 py-2 bg-stone-900 text-stone-100 hover:bg-stone-800 rounded-md transition-colors shadow-sm ml-1 text-xs font-medium tracking-wide uppercase cursor-pointer"
              aria-label="Open Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Bag</span>
              <span className="px-1.5 py-0.2 bg-amber-500 text-stone-950 font-bold text-[11px] rounded font-mono">
                {cartCount}
              </span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
