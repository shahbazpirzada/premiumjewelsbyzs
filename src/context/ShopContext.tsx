import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, CurrencyCode, CurrencyRate, UserProfile, Order, UserAddress, CategoryItem } from '../types/jewelry';
import { PRODUCTS, CATEGORIES, CURRENCIES } from '../data/products';
import { HeroSlide, SiteTextContent, INITIAL_HERO_SLIDES, INITIAL_SITE_TEXT } from '../data/siteConfig';

interface EmailLog {
  id: string;
  timestamp: string;
  to: string;
  subject: string;
  body: string;
  orderNumber: string;
  type: 'Customer Confirmation' | 'Admin Order Alert';
}

interface ShopContextType {
  // Navigation & Routing
  currentPath: string;
  navigate: (path: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: 'Yellow Gold' | 'White Rhodium' | 'Rose Gold', selectedSize?: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  cartCount: number;
  subtotalPKR: number;
  discountPKR: number;
  shippingPKR: number;
  giftWrapPKR: number;
  totalPKR: number;
  isGiftWrap: boolean;
  toggleGiftWrap: () => void;
  appliedCoupon: string;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Currency
  currency: CurrencyRate;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (pricePKR: number) => string;

  // Modals & Overlays
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  isSizeGuideOpen: boolean;
  openSizeGuide: () => void;
  closeSizeGuide: () => void;
  isCheckoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Dynamic Products & Categories Management
  products: Product[];
  categories: CategoryItem[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  reorderProducts: (orderedIds: string[]) => void;
  addCategory: (name: string, desc?: string) => CategoryItem;
  updateCategory: (id: string, updates: Partial<CategoryItem>) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;
  resetToDefaultCatalog: () => void;

  // Hero Slider Customization (Backend images & text)
  heroSlides: HeroSlide[];
  updateHeroSlide: (id: string, updates: Partial<HeroSlide>) => void;
  addHeroSlide: (slide: Omit<HeroSlide, 'id'>) => void;
  deleteHeroSlide: (id: string) => void;

  // Site-wide Editable Texts
  siteText: SiteTextContent;
  updateSiteText: (updates: Partial<SiteTextContent>) => void;
  resetSiteText: () => void;

  // Orders Management & Email Notifications
  allOrders: Order[];
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  emailLogs: EmailLog[];

  // Filtering & Catalog
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSubCategory: string | null;
  setSelectedSubCategory: (subCat: string | null) => void;
  isCategoryDrawerOpen: boolean;
  openCategoryDrawer: () => void;
  closeCategoryDrawer: () => void;

  // User Auth & Admin Rights
  user: UserProfile | null;
  isAdmin: boolean;
  login: (email: string, password?: string, name?: string, asAdmin?: boolean) => { success: boolean; message?: string };
  logout: () => void;
  placeOrder: (shippingAddress: UserAddress, paymentMethod: Order['paymentMethod'], customerEmail?: string) => Order;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const INITIAL_USER: UserProfile = {
  email: 'shezilancer@gmail.com',
  name: 'Shezi ZS Luxury',
  phone: '+92 339 4028297',
  memberTier: 'Gold Prestige Member',
  points: 450,
  savedAddresses: [
    {
      fullName: 'Shezi ZS',
      phone: '+92 339 4028297',
      street: 'House 42, Street 8, Phase 5, DHA',
      city: 'Lahore',
      province: 'Punjab',
      postalCode: '54000'
    }
  ],
  orders: [
    {
      id: 'ord-8831',
      orderNumber: 'ZS-2026-8831',
      date: 'Sep 18, 2026',
      items: [
        {
          productName: 'Royal Spark Tennis Bracelet',
          quantity: 1,
          pricePKR: 1450,
          selectedColor: 'Yellow Gold',
          image: PRODUCTS[6]?.image || ''
        },
        {
          productName: 'Mini Heart Dainty Pendant',
          quantity: 1,
          pricePKR: 450,
          selectedColor: 'Yellow Gold',
          image: PRODUCTS[3]?.image || ''
        }
      ],
      subtotalPKR: 1900,
      discountPKR: 285,
      shippingPKR: 200,
      giftWrapPKR: 0,
      totalPKR: 1815,
      status: 'Delivered',
      paymentMethod: 'Cash on Delivery (COD)',
      shippingAddress: {
        fullName: 'Shezi ZS',
        phone: '+92 339 4028297',
        street: 'House 42, Street 8, Phase 5, DHA',
        city: 'Lahore',
        province: 'Punjab',
        postalCode: '54000'
      },
      trackingNumber: 'TCS-994820149',
      customerEmail: 'shezilancer@gmail.com',
      customerName: 'Shezi ZS Luxury',
      adminNotifiedEmail: 'shezilancer@gmail.com',
      confirmationSentToCustomer: true
    }
  ]
};

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sync URL path state with browser history
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  const navigate = (path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('zs_cart');
      return saved ? JSON.parse(saved) : [
        {
          id: 'initial-item-1',
          product: PRODUCTS[0],
          quantity: 1,
          selectedColor: 'Yellow Gold'
        }
      ];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isGiftWrap, setIsGiftWrap] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState('ZS15'); // Summer sale default

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zs_wishlist');
      return saved ? JSON.parse(saved) : ['royal-spark-bracelet', 'regal-coin-pendant'];
    } catch {
      return ['royal-spark-bracelet'];
    }
  });

  // Currency
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>('PKR');

  // Modals
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);

  // Dynamic Products state (persisted to localStorage)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('zs_dynamic_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  });

  // Dynamic Categories state (persisted to localStorage)
  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('zs_dynamic_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return CATEGORIES;
    } catch {
      return CATEGORIES;
    }
  });

  // Hero Slider state (persisted to localStorage)
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => {
    try {
      const saved = localStorage.getItem('zs_hero_slides');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_HERO_SLIDES;
    } catch {
      return INITIAL_HERO_SLIDES;
    }
  });

  // Site-wide Editable Text state (persisted to localStorage)
  const [siteText, setSiteText] = useState<SiteTextContent>(() => {
    try {
      const saved = localStorage.getItem('zs_site_text');
      if (saved) {
        return { ...INITIAL_SITE_TEXT, ...JSON.parse(saved) };
      }
      return INITIAL_SITE_TEXT;
    } catch {
      return INITIAL_SITE_TEXT;
    }
  });

  // All Orders across the platform (persisted to localStorage)
  const [allOrders, setAllOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('zs_all_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      // Initial demo order
      return INITIAL_USER.orders.map((o) => ({
        ...o,
        customerEmail: 'shezilancer@gmail.com',
        customerName: 'Shezi ZS Luxury',
        adminNotifiedEmail: 'shezilancer@gmail.com',
        confirmationSentToCustomer: true
      }));
    } catch {
      return [];
    }
  });

  // Simulated email dispatch log (sent to customer and admin)
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(() => {
    try {
      const saved = localStorage.getItem('zs_email_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save hero slides
  useEffect(() => {
    try {
      localStorage.setItem('zs_hero_slides', JSON.stringify(heroSlides));
    } catch (e) {
      console.error(e);
    }
  }, [heroSlides]);

  // Save site text
  useEffect(() => {
    try {
      localStorage.setItem('zs_site_text', JSON.stringify(siteText));
    } catch (e) {
      console.error(e);
    }
  }, [siteText]);

  // Save all orders
  useEffect(() => {
    try {
      localStorage.setItem('zs_all_orders', JSON.stringify(allOrders));
    } catch (e) {
      console.error(e);
    }
  }, [allOrders]);

  // Save email logs
  useEffect(() => {
    try {
      localStorage.setItem('zs_email_logs', JSON.stringify(emailLogs));
    } catch (e) {
      console.error(e);
    }
  }, [emailLogs]);

  const updateHeroSlide = (id: string, updates: Partial<HeroSlide>) => {
    setHeroSlides((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const addHeroSlide = (slide: Omit<HeroSlide, 'id'>) => {
    const newSlide: HeroSlide = {
      ...slide,
      id: `slide-${Date.now().toString().slice(-4)}`
    };
    setHeroSlides((prev) => [...prev, newSlide]);
  };

  const deleteHeroSlide = (id: string) => {
    if (heroSlides.length <= 1) return; // Keep at least one slide
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const updateSiteText = (updates: Partial<SiteTextContent>) => {
    setSiteText((prev) => ({ ...prev, ...updates }));
  };

  const resetSiteText = () => {
    setSiteText(INITIAL_SITE_TEXT);
    localStorage.removeItem('zs_site_text');
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setAllOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );

    // If currently logged-in user has this order, update their view too
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        orders: prev.orders.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
      };
    });
  };

  // Save products when modified
  useEffect(() => {
    try {
      localStorage.setItem('zs_dynamic_products', JSON.stringify(products));
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  // Save categories when modified
  useEffect(() => {
    try {
      localStorage.setItem('zs_dynamic_categories', JSON.stringify(categories));
    } catch (e) {
      console.error(e);
    }
  }, [categories]);

  // User & Admin (Secure session)
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('zs_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const isAdmin = Boolean(
    user && user.isAdmin && (user.email.toLowerCase() === 'shezilancer@gmail.com' || user.role === 'admin')
  );

  // Dynamic Catalog Operations
  const addProduct = (newProdData: Omit<Product, 'id'>): Product => {
    const slug = newProdData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newProduct: Product = {
      ...newProdData,
      id: `${slug}-${Date.now().toString().slice(-4)}`,
      rating: newProdData.rating || 5.0,
      reviewsCount: newProdData.reviewsCount || 1,
      inStock: newProdData.inStock !== false,
      stockCount: newProdData.stockCount ?? 20,
      displayOrder: 0 // New products arrive at the top
    };

    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  };

  const reorderProducts = (orderedIds: string[]) => {
    setProducts((prev) => {
      const map = new Map(prev.map((p) => [p.id, p]));
      const reordered: Product[] = [];
      orderedIds.forEach((id, idx) => {
        const item = map.get(id);
        if (item) {
          reordered.push({ ...item, displayOrder: idx });
          map.delete(id);
        }
      });
      // Append any remaining
      map.forEach((item) => reordered.push(item));
      return reordered;
    });
  };

  const addCategory = (name: string, desc?: string): CategoryItem => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newCat: CategoryItem = {
      id: slug || `cat-${Date.now().toString().slice(-4)}`,
      name,
      desc: desc || `${name} collection`,
      count: 0
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const updateCategory = (id: string, updates: Partial<CategoryItem>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updates } : cat))
    );
  };

  const deleteCategory = (id: string) => {
    if (id === 'all') return; // Cannot delete "all"
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    if (selectedCategory === id) {
      setSelectedCategory('all');
    }
  };

  const reorderCategories = (orderedIds: string[]) => {
    setCategories((prev) => {
      const map = new Map(prev.map((c) => [c.id, c]));
      const reordered: CategoryItem[] = [];
      orderedIds.forEach((id) => {
        const item = map.get(id);
        if (item) {
          reordered.push(item);
          map.delete(id);
        }
      });
      map.forEach((item) => reordered.push(item));
      return reordered;
    });
  };

  const resetToDefaultCatalog = () => {
    setProducts(PRODUCTS);
    setCategories(CATEGORIES);
    localStorage.removeItem('zs_dynamic_products');
    localStorage.removeItem('zs_dynamic_categories');
  };

  // Save Cart to storage
  useEffect(() => {
    try {
      localStorage.setItem('zs_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Save Wishlist
  useEffect(() => {
    try {
      localStorage.setItem('zs_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Save User
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('zs_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('zs_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  // Cart operations (with immediate live inventory deduction & restoration)
  const addToCart = (
    product: Product,
    quantity = 1,
    selectedColor: 'Yellow Gold' | 'White Rhodium' | 'Rose Gold' = product.metalColor[0] || 'Yellow Gold',
    selectedSize?: string
  ) => {
    const liveProduct = products.find((p) => p.id === product.id) || product;
    const availableStock = liveProduct.stockCount ?? 20;
    if (availableStock <= 0) return;

    const qtyToAdd = Math.min(quantity, availableStock);
    const updatedStockCount = Math.max(0, availableStock - qtyToAdd);

    // 1) Immediately deduct from live product inventory
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id
          ? { ...p, stockCount: updatedStockCount, inStock: updatedStockCount > 0 }
          : p
      )
    );

    // 2) Add to cart
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qtyToAdd,
          product: { ...liveProduct, stockCount: updatedStockCount, inStock: updatedStockCount > 0 }
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            id: `${product.id}-${selectedColor}-${selectedSize || 'nosize'}-${Date.now()}`,
            product: { ...liveProduct, stockCount: updatedStockCount, inStock: updatedStockCount > 0 },
            quantity: qtyToAdd,
            selectedColor,
            selectedSize
          }
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    const targetItem = cart.find((item) => item.id === id);
    if (!targetItem) return;

    const diff = quantity - targetItem.quantity;
    if (diff === 0) return;

    const liveProduct = products.find((p) => p.id === targetItem.product.id) || targetItem.product;
    const availableStock = liveProduct.stockCount ?? 0;

    if (diff > 0 && availableStock < diff) {
      // Cap increase to available stock
      if (availableStock <= 0) return;
      const cappedQty = targetItem.quantity + availableStock;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === targetItem.product.id
            ? { ...p, stockCount: 0, inStock: false }
            : p
        )
      );
      setCart((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity: cappedQty } : item))
      );
      return;
    }

    const newStock = Math.max(0, availableStock - diff);
    setProducts((prev) =>
      prev.map((p) =>
        p.id === targetItem.product.id
          ? { ...p, stockCount: newStock, inStock: newStock > 0 }
          : p
      )
    );

    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (id: string) => {
    const targetItem = cart.find((item) => item.id === id);
    if (targetItem) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== targetItem.product.id) return p;
          const restoredStock = (p.stockCount ?? 0) + targetItem.quantity;
          return {
            ...p,
            stockCount: restoredStock,
            inStock: restoredStock > 0
          };
        })
      );
    }
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = (restoreStock = true) => {
    if (restoreStock && cart.length > 0) {
      setProducts((prev) =>
        prev.map((p) => {
          const qtyInCart = cart
            .filter((c) => c.product.id === p.id)
            .reduce((sum, c) => sum + c.quantity, 0);
          if (qtyInCart === 0) return p;
          const restoredStock = (p.stockCount ?? 0) + qtyInCart;
          return {
            ...p,
            stockCount: restoredStock,
            inStock: restoredStock > 0
          };
        })
      );
    }
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const applyCoupon = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'ZS15' || cleaned === 'SUMMER15') {
      setAppliedCoupon(cleaned);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon('');
  };

  const toggleGiftWrap = () => {
    setIsGiftWrap((prev) => !prev);
  };

  // Calculations
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalPKR = cart.reduce(
    (acc, item) => acc + item.product.pricePKR * item.quantity,
    0
  );

  // 15% discount if coupon applied
  const discountPKR = appliedCoupon ? Math.round(subtotalPKR * 0.15) : 0;
  const giftWrapPKR = isGiftWrap ? 250 : 0;
  // Free shipping on orders over 2000 PKR (Scraped official policy)
  const shippingPKR = subtotalPKR >= 2000 || subtotalPKR === 0 ? 0 : 200;
  const totalPKR = Math.max(0, subtotalPKR - discountPKR + giftWrapPKR + shippingPKR);

  // Currency conversion
  const currency = CURRENCIES[currencyCode];

  const formatPrice = (pricePKR: number) => {
    const converted = pricePKR * currency.rateAgainstPKR;
    if (currencyCode === 'PKR') {
      return `${currency.symbol} ${pricePKR.toLocaleString('en-PK')}`;
    }
    return `${currency.symbol}${converted.toFixed(converted < 50 ? 2 : 0)}`;
  };

  // User Actions with Secure Password Verification
  const login = (email: string, password = '', name?: string, asAdmin = false) => {
    const cleanEmail = email.trim().toLowerCase();
    const isOwnerEmail = cleanEmail === 'shezilancer@gmail.com' || cleanEmail === 'admin@premiumjewelsbyzs.com';

    // If attempting admin login or owner email, STRICT password validation is required
    if (asAdmin || isOwnerEmail) {
      // Secure Admin Secret Passwords
      const validAdminPasswords = ['Shezi@ZS2026', 'ZSadmin#786', 'Luxury@Jewels2026'];
      const isPasswordCorrect = validAdminPasswords.includes(password.trim());

      if (!isPasswordCorrect) {
        return {
          success: false,
          message: 'Incorrect Admin Password. Unauthorized access blocked.'
        };
      }

      setUser({
        email: cleanEmail,
        name: name || 'Shezi (ZS Founder & Admin)',
        phone: '+92 339 4028297',
        memberTier: 'VIP Diamond Client',
        points: 1000,
        role: 'admin',
        isAdmin: true,
        savedAddresses: [
          {
            fullName: 'Shezi ZS',
            phone: '+92 339 4028297',
            street: 'House 42, Street 8, Phase 5, DHA',
            city: 'Lahore',
            province: 'Punjab',
            postalCode: '54000'
          }
        ],
        orders: []
      });

      return {
        success: true,
        message: 'Admin credentials verified. Welcome back, Founder Shezi!'
      };
    }

    // Standard Customer Login
    if (password && password.length < 4) {
      return {
        success: false,
        message: 'Password must be at least 4 characters.'
      };
    }

    setUser({
      email: cleanEmail,
      name: name || 'Valued Collector',
      phone: '+92 300 1234567',
      memberTier: 'Gold Prestige Member',
      points: 200,
      role: 'customer',
      isAdmin: false,
      savedAddresses: [
        {
          fullName: name || 'Valued Collector',
          phone: '+92 300 1234567',
          street: 'Main Boulevard, Gulberg III',
          city: 'Lahore',
          province: 'Punjab',
          postalCode: '54000'
        }
      ],
      orders: []
    });

    return {
      success: true,
      message: 'Signed in successfully!'
    };
  };

  const logout = () => {
    setUser(null);
  };

  const placeOrder = (
    shippingAddress: UserAddress,
    paymentMethod: Order['paymentMethod'],
    customerEmail?: string
  ): Order => {
    const orderItems = cart.map((item) => ({
      productName: item.product.name,
      quantity: item.quantity,
      pricePKR: item.product.pricePKR,
      selectedColor: item.selectedColor,
      selectedSize: item.selectedSize,
      image: item.product.image
    }));

    const finalEmail = customerEmail?.trim() || user?.email || 'customer@gmail.com';
    const finalName = shippingAddress.fullName || user?.name || 'Valued Client';
    const orderNum = `ZS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const newOrder: Order = {
      id: `ord-${Date.now().toString().slice(-6)}`,
      orderNumber: orderNum,
      date: nowStr,
      items: orderItems,
      subtotalPKR,
      discountPKR,
      shippingPKR,
      giftWrapPKR,
      totalPKR,
      status: 'Processing',
      paymentMethod,
      shippingAddress,
      trackingNumber: `TCS-${Math.floor(100000000 + Math.random() * 900000000)}`,
      customerEmail: finalEmail,
      customerName: finalName,
      adminNotifiedEmail: 'shezilancer@gmail.com',
      confirmationSentToCustomer: true
    };

    // 1) Save to allOrders global repository
    setAllOrders((prev) => [newOrder, ...prev]);

    // 2) Generate Automated Dual Emails (Both Sites: Customer & Admin)
    const itemsSummary = orderItems.map((i) => `• ${i.quantity}x ${i.productName} (${i.selectedColor}) - ₨ ${i.pricePKR}`).join('\n');

    const customerEmailRecord: EmailLog = {
      id: `mail-${Date.now()}-cust`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      to: finalEmail,
      subject: `Order Confirmed #${orderNum} - Premium Jewels by ZS`,
      body: `Assalam-o-Alaikum ${finalName},\n\nThank you for ordering with Premium Jewels by ZS! Your order has been placed successfully.\n\nOrder #: ${orderNum}\nDate: ${nowStr}\n\nItems:\n${itemsSummary}\n\nTotal Amount: ₨ ${totalPKR.toLocaleString()}\nPayment Method: ${paymentMethod}\nShipping To: ${shippingAddress.street}, ${shippingAddress.city}\n\nTrack via WhatsApp: +92 339 4028297\nWith warm regards,\nPremium Jewels by ZS Concierge`,
      orderNumber: orderNum,
      type: 'Customer Confirmation'
    };

    const adminEmailRecord: EmailLog = {
      id: `mail-${Date.now()}-adm`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      to: 'shezilancer@gmail.com',
      subject: `🚨 NEW ORDER RECEIVED #${orderNum} - ₨ ${totalPKR.toLocaleString()} (${finalName})`,
      body: `Founder Shezi,\n\nA new order has just been placed on Premium Jewels by ZS storefront!\n\nOrder #: ${orderNum}\nCustomer: ${finalName} (${finalEmail})\nPhone: ${shippingAddress.phone}\nCity: ${shippingAddress.city}, ${shippingAddress.province}\nAddress: ${shippingAddress.street}\n\nItems Ordered:\n${itemsSummary}\n\nSubtotal: ₨ ${subtotalPKR.toLocaleString()}\nDiscount: ₨ ${discountPKR.toLocaleString()}\nShipping: ₨ ${shippingPKR.toLocaleString()}\nTotal Bill: ₨ ${totalPKR.toLocaleString()}\nPayment: ${paymentMethod}\n\nPlease prepare packaging for dispatch via TCS/Leopards.`,
      orderNumber: orderNum,
      type: 'Admin Order Alert'
    };

    setEmailLogs((prev) => [customerEmailRecord, adminEmailRecord, ...prev]);

    if (user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              orders: [newOrder, ...prev.orders],
              points: prev.points + Math.round(totalPKR / 100)
            }
          : prev
      );
    }

    // Stock was already deducted live when items were added to cart, so do not restore stock on order completion
    clearCart(false);
    return newOrder;
  };

  return (
    <ShopContext.Provider
      value={{
        currentPath,
        navigate,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        cartCount,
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
        wishlist,
        toggleWishlist,
        isInWishlist,
        currency,
        setCurrency: setCurrencyCode,
        formatPrice,
        quickViewProduct,
        openQuickView: setQuickViewProduct,
        closeQuickView: () => setQuickViewProduct(null),
        isSizeGuideOpen,
        openSizeGuide: () => setIsSizeGuideOpen(true),
        closeSizeGuide: () => setIsSizeGuideOpen(false),
        isCheckoutOpen,
        openCheckout: () => setIsCheckoutOpen(true),
        closeCheckout: () => setIsCheckoutOpen(false),
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        searchQuery,
        setSearchQuery,
        products,
        categories,
        addProduct,
        updateProduct,
        deleteProduct,
        reorderProducts,
        addCategory,
        updateCategory,
        deleteCategory,
        reorderCategories,
        resetToDefaultCatalog,
        heroSlides,
        updateHeroSlide,
        addHeroSlide,
        deleteHeroSlide,
        siteText,
        updateSiteText,
        resetSiteText,
        allOrders,
        updateOrderStatus,
        emailLogs,
        selectedCategory,
        setSelectedCategory,
        selectedSubCategory,
        setSelectedSubCategory,
        isCategoryDrawerOpen,
        openCategoryDrawer: () => setIsCategoryDrawerOpen(true),
        closeCategoryDrawer: () => setIsCategoryDrawerOpen(false),
        user,
        isAdmin,
        login,
        logout,
        placeOrder
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
