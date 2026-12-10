import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Product, Order } from '../types/jewelry';
import { HeroSlide } from '../data/siteConfig';
import { generateWordPressThemeZip } from '../utils/wordpressThemeGenerator';
import { 
  ArrowLeft, Plus, Trash2, Edit3, ArrowUp, ArrowDown, 
  Tag, Layers, Sparkles, Check, AlertCircle, RotateCcw, 
  DollarSign, Image, Eye, Package, Mail, Sliders, Type, 
  Clock, Truck, CheckCircle2, XCircle, Phone, Upload, AlertTriangle, Box,
  Download, FileCode
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { 
    navigate, 
    isAdmin, 
    products, 
    categories, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    reorderProducts,
    addCategory, 
    updateCategory, 
    deleteCategory, 
    resetToDefaultCatalog,
    formatPrice,
    heroSlides,
    updateHeroSlide,
    addHeroSlide,
    deleteHeroSlide,
    siteText,
    updateSiteText,
    resetSiteText,
    allOrders,
    updateOrderStatus,
    emailLogs
  } = useShop();

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'order' | 'slider' | 'texts' | 'orders' | 'wordpress'>('wordpress');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'out'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Selected Order for Modal/Detailed Inspection
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // New/Edit product form state
  const [productForm, setProductForm] = useState<{
    name: string;
    category: string;
    subCategory: string;
    pricePKR: number;
    originalPricePKR: number;
    isSale: boolean;
    image: string;
    description: string;
    material: string;
    stoneType: string;
    isBestSeller: boolean;
    isNew: boolean;
    stockCount: number;
  }>({
    name: '',
    category: categories[1]?.id || 'pendants',
    subCategory: 'Stainless Steel Jewelry',
    pricePKR: 599,
    originalPricePKR: 1200,
    isSale: true,
    image: '',
    description: 'High-quality anti-tarnish stainless steel luxury jewelry handcrafted for daily wear.',
    material: '316L Surgical Stainless Steel & 18K PVD Gold Plating',
    stoneType: '5A Brilliant Hearts & Arrows Cut Zircon',
    isBestSeller: false,
    isNew: true,
    stockCount: 20
  });

  // Category form state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  // Hero Slide Form state
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState<Omit<HeroSlide, 'id'>>({
    image: '',
    tagline: '',
    headline: '',
    description: '',
    ctaText: 'Shop All Collections',
    category: 'all'
  });

  // Site Text Form State (Local copy for live edits and save)
  const [textForm, setTextForm] = useState(siteText);

  // Synchronize when siteText changes
  React.useEffect(() => {
    setTextForm(siteText);
  }, [siteText]);

  // If user is not admin, show access restricted screen with instant login option
  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F5]">
        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl text-stone-900 font-medium mb-2">
          Administrator Access Required
        </h2>
        <p className="text-stone-600 text-xs sm:text-sm max-w-md mb-6">
          You must log in with administrator credentials (e.g. <strong className="font-mono text-stone-900">shezilancer@gmail.com</strong>) to manage orders, slides, texts, categories, and products.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded"
          >
            Go to Admin Login
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-medium rounded"
          >
            Back to Store
          </button>
        </div>
      </div>
    );
  }

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4500);
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: categories.find(c => c.id !== 'all')?.id || 'pendants',
      subCategory: 'Stainless Steel Jewelry',
      pricePKR: 599,
      originalPricePKR: 1199,
      isSale: true,
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
      description: 'Handcrafted luxury piece in permanent anti-tarnish 316L stainless steel with radiant 18k gold luster.',
      material: 'High-Grade 316L Stainless Steel',
      stoneType: 'Brilliant Diamond-Cut Zircon',
      isBestSeller: false,
      isNew: true,
      stockCount: 25
    });
    setActiveTab('products');
    setIsAddingProduct(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      subCategory: prod.subCategory,
      pricePKR: prod.pricePKR,
      originalPricePKR: prod.originalPricePKR || Math.round(prod.pricePKR * 1.5),
      isSale: prod.isSale || (prod.originalPricePKR ? prod.originalPricePKR > prod.pricePKR : false),
      image: prod.image,
      description: prod.description,
      material: prod.material,
      stoneType: prod.stoneType,
      isBestSeller: Boolean(prod.isBestSeller),
      isNew: Boolean(prod.isNew),
      stockCount: prod.stockCount ?? 20
    });
    setActiveTab('products');
    setIsAddingProduct(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) return;
    const cleanStock = Math.max(0, Number(productForm.stockCount));

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: productForm.name,
        category: productForm.category,
        subCategory: productForm.subCategory,
        pricePKR: Number(productForm.pricePKR),
        originalPricePKR: productForm.isSale ? Number(productForm.originalPricePKR) : undefined,
        isSale: productForm.isSale,
        image: productForm.image,
        description: productForm.description,
        material: productForm.material,
        stoneType: productForm.stoneType,
        isBestSeller: productForm.isBestSeller,
        isNew: productForm.isNew,
        stockCount: cleanStock,
        inStock: cleanStock > 0
      });
      triggerSuccess(`Updated "${productForm.name}" (Stock: ${cleanStock} units) successfully!`);
    } else {
      addProduct({
        name: productForm.name,
        category: productForm.category,
        subCategory: productForm.subCategory,
        pricePKR: Number(productForm.pricePKR),
        originalPricePKR: productForm.isSale ? Number(productForm.originalPricePKR) : undefined,
        isSale: productForm.isSale,
        image: productForm.image || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
        description: productForm.description,
        material: productForm.material,
        stoneType: productForm.stoneType,
        metalColor: ['Yellow Gold', 'White Rhodium', 'Rose Gold'],
        inStock: cleanStock > 0,
        stockCount: cleanStock,
        rating: 5.0,
        reviewsCount: 12,
        isBestSeller: productForm.isBestSeller,
        isNew: productForm.isNew,
        sku: `ZS-${Math.floor(100 + Math.random() * 900)}`,
        features: [
          '100% Anti-Tarnish & Sweat-Proof',
          'Shower & Perfume Safe',
          'Hypoallergenic Surgical Steel',
          'Official Premium Jewels by ZS Authenticity'
        ]
      });
      triggerSuccess(`Added new product "${productForm.name}" with ${cleanStock} units in stock!`);
    }

    setIsAddingProduct(false);
    setEditingProduct(null);
  };

  // Direct Device Image File Upload Helper (Converts file to DataURL)
  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setProductForm((prev) => ({ ...prev, image: reader.result as string }));
        triggerSuccess(`Uploaded product image "${file.name}" from device!`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSlideImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setSlideForm((prev) => ({ ...prev, image: reader.result as string }));
        triggerSuccess(`Uploaded slider image "${file.name}" from device!`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickStockChange = (prod: Product, newCount: number) => {
    const clean = Math.max(0, newCount);
    updateProduct(prod.id, {
      stockCount: clean,
      inStock: clean > 0
    });
  };

  const lowStockProducts = products.filter((p) => (p.stockCount ?? 20) > 0 && (p.stockCount ?? 20) < 5);
  const outOfStockProducts = products.filter((p) => (p.stockCount ?? 20) <= 0);
  const totalInventoryUnits = products.reduce((sum, p) => sum + (p.stockCount ?? 20), 0);

  const filteredProductsList = products.filter((p) => {
    const count = p.stockCount ?? 20;
    if (inventoryFilter === 'low') return count > 0 && count < 5;
    if (inventoryFilter === 'out') return count <= 0;
    return true;
  });

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    addCategory(newCategoryName.trim(), newCategoryDesc.trim());
    triggerSuccess(`Created new category "${newCategoryName.trim()}"!`);
    setNewCategoryName('');
    setNewCategoryDesc('');
  };

  const handleMoveProduct = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= products.length) return;

    const list = [...products];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    reorderProducts(list.map((p) => p.id));
    triggerSuccess(`Updated display order: "${temp.name}" moved ${direction}!`);
  };

  // Save All Custom Site Texts
  const handleSaveSiteTexts = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteText(textForm);
    triggerSuccess('Saved all customized storefront texts successfully!');
  };

  // Slide Form Submit
  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.image.trim()) return;

    if (editingSlideId) {
      updateHeroSlide(editingSlideId, slideForm);
      triggerSuccess('Hero slider slide updated successfully!');
      setEditingSlideId(null);
    } else {
      addHeroSlide(slideForm);
      triggerSuccess('New hero slide added to homepage carousel!');
    }
    setSlideForm({
      image: '',
      tagline: '',
      headline: '',
      description: '',
      ctaText: 'Shop All Collections',
      category: 'all'
    });
  };

  const handleEditSlideClick = (slide: HeroSlide) => {
    setEditingSlideId(slide.id);
    setSlideForm({
      image: slide.image,
      tagline: slide.tagline,
      headline: slide.headline,
      description: slide.description,
      ctaText: slide.ctaText,
      category: slide.category
    });
  };

  const handleDownloadWordPressZip = () => {
    const result = generateWordPressThemeZip({
      products,
      categories,
      heroSlides,
      siteText
    });
    const url = URL.createObjectURL(result.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    triggerSuccess(`Downloaded "${result.filename}"! Upload it directly in WordPress -> Appearance -> Themes -> Add New -> Upload Theme.`);
  };

  return (
    <div className="min-h-screen py-10 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-stone-200 gap-4">
          <div>
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Live Boutique</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[0.25em] text-amber-800 font-bold">
                Founder Control Room
              </span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono px-2 py-0.5 rounded font-semibold">
                FULL EDIT RIGHTS
              </span>
              <span className="bg-amber-100 text-amber-900 text-[10px] font-mono px-2 py-0.5 rounded font-medium">
                WA: +92 339 4028297
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-950 font-normal">
              Storefront Customization & Central Command
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadWordPressZip}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Download complete installable WordPress Theme (.ZIP) with PKR prices & live inventory"
            >
              <Download className="w-4 h-4 text-stone-950" />
              <span>Download WordPress Theme (.ZIP)</span>
            </button>
            <button
              onClick={handleOpenAddProduct}
              className="px-4 py-2.5 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add New Product</span>
            </button>
            <button
              onClick={() => {
                if (confirm('Reset catalog back to initial 11 products?')) {
                  resetToDefaultCatalog();
                  triggerSuccess('Reset to original catalog!');
                }
              }}
              className="px-3 py-2.5 bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-medium rounded transition-colors flex items-center gap-1 cursor-pointer"
              title="Restore initial products & categories"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Catalog</span>
            </button>
          </div>
        </div>

        {/* Global Toast Alert */}
        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded flex items-center justify-between text-xs font-medium animate-in fade-in">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              {successMessage}
            </span>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-950">
              Dismiss
            </button>
          </div>
        )}

        {/* LOW STOCK & OUT OF STOCK NOTIFICATION BANNER (UNDER 5 UNITS) */}
        {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-600 p-4 sm:p-5 rounded shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-200/80 text-amber-900 rounded-full shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-amber-950">
                      Inventory Alert: {lowStockProducts.length} Low Stock (Under 5 Units)
                      {outOfStockProducts.length > 0 && ` & ${outOfStockProducts.length} Sold Out`}
                    </h3>
                    <span className="text-[10px] font-mono uppercase bg-amber-200 text-amber-950 px-2 py-0.5 rounded font-bold">
                      Live Cart Deduction Active
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/90 mt-1">
                    Jab bhi koi customer item <strong>Add to Bag</strong> karta hai to stock foran kam ho jata hai. Niche diye gaye items 5 units se kam reh gaye hain:
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {outOfStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="inline-flex items-center gap-2 bg-rose-100 border border-rose-300 text-rose-950 px-2.5 py-1 rounded text-xs font-medium"
                      >
                        <span className="font-bold">{p.name}:</span>
                        <span className="font-mono font-bold text-rose-700">0 LEFT (SOLD OUT)</span>
                        <button
                          onClick={() => {
                            handleQuickStockChange(p, (p.stockCount ?? 0) + 10);
                            triggerSuccess(`Restocked "${p.name}" (+10 units)!`);
                          }}
                          className="ml-1 px-1.5 py-0.5 bg-rose-800 hover:bg-rose-950 text-white text-[10px] font-mono rounded cursor-pointer"
                        >
                          +10 Restock
                        </button>
                      </div>
                    ))}
                    {lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="inline-flex items-center gap-2 bg-white border border-amber-300 text-stone-900 px-2.5 py-1 rounded text-xs font-medium shadow-2xs"
                      >
                        <span>{p.name}:</span>
                        <span className="font-mono font-bold text-amber-800">Only {p.stockCount} left</span>
                        <button
                          onClick={() => {
                            handleQuickStockChange(p, (p.stockCount ?? 0) + 10);
                            triggerSuccess(`Restocked "${p.name}" (+10 units)!`);
                          }}
                          className="ml-1 px-1.5 py-0.5 bg-amber-700 hover:bg-amber-800 text-white text-[10px] font-mono rounded cursor-pointer"
                        >
                          +10 Restock
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setActiveTab('products');
                    setInventoryFilter('low');
                  }}
                  className="px-3.5 py-2 bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold rounded transition-colors cursor-pointer"
                >
                  Filter Low Stock ({lowStockProducts.length})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap border-b border-stone-200 mb-8 bg-white p-1 rounded border gap-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 min-w-[140px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-amber-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Customer Orders ({allOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('slider')}
            className={`flex-1 min-w-[140px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'slider'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Hero Slider ({heroSlides.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('texts')}
            className={`flex-1 min-w-[140px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'texts'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <Type className="w-4 h-4" />
            <span>Edit All Texts</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('products');
              setIsAddingProduct(false);
            }}
            className={`flex-1 min-w-[160px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'products'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Products & Inventory ({products.length})</span>
            {(lowStockProducts.length + outOfStockProducts.length) > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-500 text-stone-950 rounded-full text-[10px] font-mono font-bold">
                {lowStockProducts.length + outOfStockProducts.length} Low
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab('categories');
              setIsAddingProduct(false);
            }}
            className={`flex-1 min-w-[140px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'categories'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Categories ({categories.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('order');
              setIsAddingProduct(false);
            }}
            className={`flex-1 min-w-[140px] py-3 text-xs font-semibold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'order'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
            }`}
          >
            <ArrowUp className="w-4 h-4" />
            <span>Sequence ("Pehle/Baad")</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('wordpress');
              setIsAddingProduct(false);
            }}
            className={`flex-1 min-w-[170px] py-3 text-xs font-bold uppercase tracking-wider rounded text-center cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'wordpress'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'bg-amber-50 text-amber-950 hover:bg-amber-100 border border-amber-300'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>WordPress Theme (.ZIP)</span>
          </button>
        </div>

        {/* TAB: ORDERS MANAGEMENT & DUAL EMAIL AUDIT */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            {/* Orders Header info banner */}
            <div className="bg-amber-900 text-amber-100 p-5 rounded border border-amber-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-amber-300 font-semibold mb-1">
                  Centralized Order Fulfillment
                </div>
                <h3 className="font-serif text-xl text-white font-medium">
                  All Client Orders & Instant Dual Email Dispatch
                </h3>
                <p className="text-xs text-amber-200/90 mt-1 max-w-2xl">
                  Har naya order aane par dono jagah email alert generate hoti hai: Ek customer ko order confirmation email aur doosri aapko (<strong className="text-white">shezilancer@gmail.com</strong>) with full product details, address, and total amount.
                </p>
              </div>
              <div className="bg-amber-950/60 p-3 rounded border border-amber-700/50 font-mono text-xs">
                <div className="text-amber-300 font-semibold">Store Orders: {allOrders.length}</div>
                <div className="text-stone-300 text-[11px]">Dispatched TCS/Leopards</div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white border border-stone-200 rounded overflow-hidden shadow-xs">
              <div className="p-4 border-b border-stone-200 bg-[#FAF8F5] flex items-center justify-between">
                <h3 className="font-serif text-base font-medium text-stone-900">
                  Client Orders List
                </h3>
                <span className="text-xs text-stone-500">
                  Click 'Status' to update (Processing → Dispatched → Delivered)
                </span>
              </div>

              {allOrders.length === 0 ? (
                <div className="p-12 text-center text-stone-500 text-xs">
                  No orders placed yet. As soon as a customer checks out, the order and dual emails will appear here.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-stone-100/70 text-stone-700 font-semibold border-b border-stone-200">
                      <tr>
                        <th className="p-3">Order # & Date</th>
                        <th className="p-3">Customer & Contact</th>
                        <th className="p-3">Products Ordered</th>
                        <th className="p-3">Total Amount</th>
                        <th className="p-3">Payment</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {allOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-amber-50/40 transition-colors">
                          <td className="p-3">
                            <div className="font-mono font-bold text-amber-900 text-sm">
                              {ord.orderNumber}
                            </div>
                            <div className="text-[11px] text-stone-500 font-mono">
                              {ord.date}
                            </div>
                            <div className="text-[10px] text-stone-400 font-mono mt-0.5">
                              Tracking: {ord.trackingNumber}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="font-medium text-stone-900">
                              {ord.customerName || ord.shippingAddress.fullName}
                            </div>
                            <div className="text-[11px] text-stone-600 font-mono">
                              {ord.customerEmail}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              {ord.shippingAddress.phone} · {ord.shippingAddress.city}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="space-y-1 max-w-xs">
                              {ord.items.map((item, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-[11px]">
                                  <span className="font-semibold text-stone-900">{item.quantity}x</span>
                                  <span className="text-stone-700 truncate">{item.productName}</span>
                                  <span className="text-stone-400">({item.selectedColor})</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-3 font-mono font-bold text-stone-900 tabular-nums text-sm">
                            {formatPrice(ord.totalPKR)}
                          </td>
                          <td className="p-3">
                            <span className="bg-stone-100 text-stone-800 px-2 py-0.5 rounded text-[11px]">
                              {ord.paymentMethod}
                            </span>
                          </td>
                          <td className="p-3">
                            <select
                              value={ord.status}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value as Order['status'])}
                              className={`text-[11px] font-semibold px-2 py-1 rounded border cursor-pointer ${
                                ord.status === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : ord.status === 'Dispatched'
                                  ? 'bg-blue-50 text-blue-800 border-blue-300'
                                  : ord.status === 'Cancelled'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                            >
                              <option value="Processing">Processing</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedOrder(ord)}
                                className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded text-[11px] font-medium"
                              >
                                View Receipt
                              </button>
                              <a
                                href={`https://wa.me/${ord.shippingAddress.phone.replace(/[^0-9]/g, '')}?text=Assalam-o-Alaikum%20${encodeURIComponent(ord.shippingAddress.fullName)},%20your%20order%20${ord.orderNumber}%20from%20Premium%20Jewels%20by%20ZS%20is%20${ord.status}.%20Total:%20₨${ord.totalPKR}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded transition-colors"
                                title="Contact Customer on WhatsApp"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Email Dispatch Audit Log Box */}
            <div className="bg-white border border-stone-200 rounded p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-amber-700" />
                  <h3 className="font-serif text-lg font-medium text-stone-900">
                    Dual-Email Notification Log (Customer & Admin)
                  </h3>
                </div>
                <span className="text-xs text-stone-500 font-mono">
                  {emailLogs.length} Automated Emails Dispatched
                </span>
              </div>

              <div className="space-y-3">
                {emailLogs.length === 0 ? (
                  <p className="text-stone-500 text-xs py-4 text-center">
                    Email logs will record here automatically when an order is created.
                  </p>
                ) : (
                  emailLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 bg-stone-50 border border-stone-200 rounded text-xs space-y-1.5 hover:border-amber-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                          log.type === 'Admin Order Alert'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {log.type}
                        </span>
                        <span className="text-stone-400 font-mono text-[11px]">
                          {log.timestamp} · Sent to: <strong className="text-stone-800">{log.to}</strong>
                        </span>
                      </div>
                      <div className="font-semibold text-stone-900">{log.subject}</div>
                      <pre className="text-[11px] text-stone-600 whitespace-pre-wrap font-sans bg-white p-2.5 rounded border border-stone-200/70">
                        {log.body}
                      </pre>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Detailed Order Receipt Modal */}
            {selectedOrder && (
              <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white max-w-lg w-full rounded p-6 shadow-2xl border border-stone-200 text-left">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                    <h4 className="font-serif text-lg font-medium text-stone-900">
                      Order Receipt #{selectedOrder.orderNumber}
                    </h4>
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="text-stone-400 hover:text-stone-700 text-xs px-2 py-1 font-bold"
                    >
                      ✕ Close
                    </button>
                  </div>

                  <div className="py-4 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2 bg-stone-50 p-3 rounded">
                      <div>
                        <span className="text-stone-500 block">Customer Name:</span>
                        <strong className="text-stone-900">{selectedOrder.customerName || selectedOrder.shippingAddress.fullName}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Customer Email:</span>
                        <strong className="font-mono text-stone-900">{selectedOrder.customerEmail}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Phone:</span>
                        <span className="font-mono text-stone-900">{selectedOrder.shippingAddress.phone}</span>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Tracking:</span>
                        <span className="font-mono text-amber-900 font-bold">{selectedOrder.trackingNumber}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-stone-500 block mb-1 font-semibold">Delivery Address:</span>
                      <p className="text-stone-800 bg-stone-50 p-2 rounded">
                        {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.province}
                      </p>
                    </div>

                    <div>
                      <span className="text-stone-500 block mb-1 font-semibold">Items List:</span>
                      <div className="divide-y divide-stone-100 border border-stone-200 rounded overflow-hidden">
                        {selectedOrder.items.map((it, idx) => (
                          <div key={idx} className="p-2.5 flex items-center justify-between bg-white text-xs">
                            <div className="flex items-center gap-2">
                              <img src={it.image} alt="" className="w-8 h-8 rounded object-cover border" />
                              <div>
                                <span className="font-medium text-stone-900">{it.productName}</span>
                                <span className="text-stone-400 text-[10px] block">{it.selectedColor}</span>
                              </div>
                            </div>
                            <div className="text-right font-mono">
                              <div>{it.quantity} x ₨ {it.pricePKR}</div>
                              <div className="font-bold text-stone-900">₨ {it.quantity * it.pricePKR}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-stone-200 space-y-1 text-right font-mono">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>{formatPrice(selectedOrder.subtotalPKR)}</span>
                      </div>
                      {selectedOrder.discountPKR > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Discount:</span>
                          <span>- {formatPrice(selectedOrder.discountPKR)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-stone-600">
                        <span>Shipping:</span>
                        <span>{selectedOrder.shippingPKR === 0 ? 'FREE' : formatPrice(selectedOrder.shippingPKR)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-stone-950 pt-1 border-t">
                        <span>Grand Total:</span>
                        <span className="text-amber-900">{formatPrice(selectedOrder.totalPKR)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex justify-end">
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="px-4 py-2 bg-stone-900 text-white text-xs font-semibold rounded"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: HERO SLIDER CUSTOMIZATION */}
        {activeTab === 'slider' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form to Add / Edit Slide */}
            <div className="bg-white p-6 border border-stone-200 rounded shadow-xs">
              <h3 className="font-serif text-lg font-medium text-stone-950 mb-2 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-700" />
                <span>{editingSlideId ? 'Edit Hero Slide' : 'Add New Hero Slide'}</span>
              </h3>
              <p className="text-stone-500 text-xs mb-4">
                Backend par nayi image upload/paste karein jo homepage slider me live change ho jaye.
              </p>

              <form onSubmit={handleSaveSlide} className="space-y-4 text-xs">
                <div className="space-y-2">
                  <label className="block font-semibold text-stone-800">
                    Slide Image (Upload from Device or Paste URL) *
                  </label>

                  {/* Direct File Upload Button */}
                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-dashed border-amber-400 rounded cursor-pointer transition-colors font-medium">
                    <Upload className="w-4 h-4 text-amber-800" />
                    <span>Upload Image from Computer / Phone</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSlideImageUpload}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    required
                    value={slideForm.image}
                    onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                    placeholder="Or paste https://... image URL"
                    className="w-full px-3 py-2 border border-stone-300 rounded font-mono focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />

                  {slideForm.image && (
                    <div className="relative h-28 w-full rounded overflow-hidden border border-stone-200 bg-stone-100">
                      <img src={slideForm.image} alt="Slide preview" className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 bg-stone-950/80 text-white text-[10px] px-2 py-0.5 rounded">
                        Live Preview
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Tagline / Kicker *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.tagline}
                    onChange={(e) => setSlideForm({ ...slideForm, tagline: e.target.value })}
                    placeholder="e.g. Haute Joaillerie 2026"
                    className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Headline Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.headline}
                    onChange={(e) => setSlideForm({ ...slideForm, headline: e.target.value })}
                    placeholder="e.g. Elegance forged in anti-tarnish gold & brilliant zircon."
                    className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-800 mb-1">
                    Description Prose *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={slideForm.description}
                    onChange={(e) => setSlideForm({ ...slideForm, description: e.target.value })}
                    placeholder="Discover everyday luxury crafted with medical-grade stainless steel..."
                    className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-800 mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      value={slideForm.ctaText}
                      onChange={(e) => setSlideForm({ ...slideForm, ctaText: e.target.value })}
                      placeholder="Shop All Collections"
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-800 mb-1">
                      Target Category
                    </label>
                    <select
                      value={slideForm.category}
                      onChange={(e) => setSlideForm({ ...slideForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  {editingSlideId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlideId(null);
                        setSlideForm({
                          image: '',
                          tagline: '',
                          headline: '',
                          description: '',
                          ctaText: 'Shop All Collections',
                          category: 'all'
                        });
                      }}
                      className="flex-1 py-2.5 border border-stone-300 text-stone-700 font-semibold rounded hover:bg-stone-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-stone-950 hover:bg-stone-800 text-white font-semibold uppercase tracking-wider rounded transition-colors"
                  >
                    {editingSlideId ? 'Save Slide Changes' : 'Add Slide to Carousel'}
                  </button>
                </div>
              </form>
            </div>

            {/* Current Active Hero Slides List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <h3 className="font-serif text-lg font-medium text-stone-900">
                  Live Homepage Slides ({heroSlides.length})
                </h3>
                <span className="text-xs text-stone-500">Auto-rotates every 6 seconds on homepage</span>
              </div>

              {heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="bg-white border border-stone-200 rounded overflow-hidden shadow-xs flex flex-col md:flex-row hover:border-amber-400 transition-colors"
                >
                  <div className="md:w-48 h-36 md:h-auto bg-stone-100 shrink-0 relative">
                    <img
                      src={slide.image}
                      alt={slide.headline}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-2 left-2 bg-stone-950 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                      Slide #{idx + 1}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between text-xs">
                    <div>
                      <div className="text-[10px] uppercase font-mono text-amber-800 font-bold">
                        {slide.tagline}
                      </div>
                      <h4 className="font-serif text-base font-semibold text-stone-900 mt-1 line-clamp-1">
                        {slide.headline}
                      </h4>
                      <p className="text-stone-600 text-xs mt-1 line-clamp-2">
                        {slide.description}
                      </p>
                      <div className="mt-2 text-[11px] text-stone-400 font-mono">
                        CTA: <strong className="text-stone-700">"{slide.ctaText}"</strong> → Category: <strong className="text-stone-700">{slide.category}</strong>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 mt-3">
                      <button
                        onClick={() => handleEditSlideClick(slide)}
                        className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium rounded text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Slide</span>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this slide from carousel?')) {
                            deleteHeroSlide(slide.id);
                            triggerSuccess('Slide removed from carousel!');
                          }
                        }}
                        disabled={heroSlides.length <= 1}
                        className="p-1 text-stone-400 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed rounded"
                        title="Delete Slide"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: EDIT ALL SITE TEXTS (FULL EDIT RIGHTS) */}
        {activeTab === 'texts' && (
          <div className="bg-white border border-stone-200 rounded p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-stone-200 gap-2">
              <div>
                <h3 className="font-serif text-xl font-medium text-stone-900 flex items-center gap-2">
                  <Type className="w-5 h-5 text-amber-700" />
                  <span>Site-Wide Text Customization ("Apni Marzi Se Text Changed Karein")</span>
                </h3>
                <p className="text-stone-500 text-xs mt-1">
                  Yahan se aap announcements, brand story, guaranteed promises aur phone numbers apni marzi se badal kar save kar sakte hain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Reset all texts back to original ZS defaults?')) {
                    resetSiteText();
                    triggerSuccess('Reset texts to default!');
                  }
                }}
                className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs rounded transition-colors self-start sm:self-auto"
              >
                Reset Default Texts
              </button>
            </div>

            <form onSubmit={handleSaveSiteTexts} className="space-y-6 text-xs">
              {/* Section 1: Contact & WhatsApp */}
              <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded space-y-3">
                <h4 className="font-semibold text-amber-950 uppercase tracking-wider text-[11px]">
                  1. WhatsApp & Official Helpline Number
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Display Support Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={textForm.supportPhone}
                      onChange={(e) => setTextForm({ ...textForm, supportPhone: e.target.value })}
                      placeholder="+92 339 4028297"
                      className="w-full px-3 py-2 border border-stone-300 rounded font-mono bg-white focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      WhatsApp Clean Digits (For API link) *
                    </label>
                    <input
                      type="text"
                      required
                      value={textForm.whatsappNumber}
                      onChange={(e) => setTextForm({ ...textForm, whatsappNumber: e.target.value.replace(/[^0-9]/g, '') })}
                      placeholder="923394028297"
                      className="w-full px-3 py-2 border border-stone-300 rounded font-mono bg-white focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Announcement & Sale Bar */}
              <div className="space-y-4">
                <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px] border-b pb-1">
                  2. Top Announcement Bar Messages
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Promotional Discount Message
                    </label>
                    <input
                      type="text"
                      value={textForm.announcementPromo}
                      onChange={(e) => setTextForm({ ...textForm, announcementPromo: e.target.value })}
                      placeholder="Sale: Enjoy 15% Off with code ZS15"
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Shipping Announcement
                    </label>
                    <input
                      type="text"
                      value={textForm.announcementShipping}
                      onChange={(e) => setTextForm({ ...textForm, announcementShipping: e.target.value })}
                      placeholder="Free Express Shipping Across Pakistan..."
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Brand Story & Philosophy */}
              <div className="space-y-4">
                <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px] border-b pb-1">
                  3. Atelier Brand Story & Philosophy
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Story Main Heading Title
                    </label>
                    <input
                      type="text"
                      value={textForm.brandStoryTitle}
                      onChange={(e) => setTextForm({ ...textForm, brandStoryTitle: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none font-serif text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Editorial Subtitle / Quote
                    </label>
                    <input
                      type="text"
                      value={textForm.brandStorySubtitle}
                      onChange={(e) => setTextForm({ ...textForm, brandStorySubtitle: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Story Paragraph 1
                    </label>
                    <textarea
                      rows={2}
                      value={textForm.brandStoryParagraph1}
                      onChange={(e) => setTextForm({ ...textForm, brandStoryParagraph1: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Story Paragraph 2
                    </label>
                    <textarea
                      rows={2}
                      value={textForm.brandStoryParagraph2}
                      onChange={(e) => setTextForm({ ...textForm, brandStoryParagraph2: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Founder Signature Text
                    </label>
                    <input
                      type="text"
                      value={textForm.brandStorySignature}
                      onChange={(e) => setTextForm({ ...textForm, brandStorySignature: e.target.value })}
                      placeholder="Shezi — Founder, Premium Jewels by ZS"
                      className="w-full px-3 py-2 border border-stone-300 rounded font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Trust Guarantees */}
              <div className="space-y-4">
                <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px] border-b pb-1">
                  4. Trust Ribbon Pillars
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Pillar 1 (Waterproof)
                    </label>
                    <input
                      type="text"
                      value={textForm.guaranteeWaterproof}
                      onChange={(e) => setTextForm({ ...textForm, guaranteeWaterproof: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Pillar 2 (Anti-Tarnish)
                    </label>
                    <input
                      type="text"
                      value={textForm.guaranteeAntiTarnish}
                      onChange={(e) => setTextForm({ ...textForm, guaranteeAntiTarnish: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Pillar 3 (Shipping)
                    </label>
                    <input
                      type="text"
                      value={textForm.guaranteeShipping}
                      onChange={(e) => setTextForm({ ...textForm, guaranteeShipping: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-800 font-semibold mb-1">
                      Pillar 4 (Packaging)
                    </label>
                    <input
                      type="text"
                      value={textForm.guaranteePackaging}
                      onChange={(e) => setTextForm({ ...textForm, guaranteePackaging: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-4 border-t border-stone-200 flex justify-end">
                <button
                  type="submit"
                  className="px-8 py-3 bg-stone-950 hover:bg-stone-800 text-white font-bold uppercase tracking-wider text-xs rounded transition-colors shadow-sm cursor-pointer"
                >
                  Save All Customized Texts
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: PRODUCTS LIST & ADD/EDIT MODAL */}
        {activeTab === 'products' && (
          <div>
            {/* Modal for Add / Edit Product */}
            {isAddingProduct && (
              <div className="mb-8 bg-white border border-stone-300 p-6 sm:p-8 rounded shadow-lg">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-200">
                  <h3 className="font-serif text-xl font-medium text-stone-950 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-700" />
                    <span>{editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Jewelry Item'}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setIsAddingProduct(false);
                      setEditingProduct(null);
                    }}
                    className="text-stone-400 hover:text-stone-700 text-xs px-2 py-1"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-1">
                        Product Title / Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g. Royal Baguette Solitaire Ring"
                        className="w-full text-xs px-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                      />
                    </div>

                    {/* Category Selection */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-1">
                        Category *
                      </label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        className="w-full text-xs px-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                      >
                        {categories
                          .filter((c) => c.id !== 'all')
                          .map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Sub-Category or Tag */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-1">
                        Sub-Category / Badge Text
                      </label>
                      <input
                        type="text"
                        value={productForm.subCategory}
                        onChange={(e) => setProductForm({ ...productForm, subCategory: e.target.value })}
                        placeholder="e.g. Stainless Steel Ring / Floral Tops"
                        className="w-full text-xs px-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                      />
                    </div>

                    {/* Image Upload + URL */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-1">
                        Product Image (Upload File or Paste URL) *
                      </label>
                      <div className="flex flex-col gap-2">
                        <label className="flex items-center justify-center gap-2 w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-dashed border-amber-400 rounded cursor-pointer transition-colors text-xs font-semibold">
                          <Upload className="w-4 h-4 text-amber-800" />
                          <span>Choose Image File from Computer / Mobile</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProductImageUpload}
                            className="hidden"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            value={productForm.image}
                            onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                            placeholder="Or paste https://... image link"
                            className="flex-1 text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none font-mono"
                          />
                          {productForm.image && (
                            <img
                              src={productForm.image}
                              alt="Preview"
                              className="w-9 h-9 object-cover rounded border border-stone-300 shrink-0"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stock Quantity */}
                    <div>
                      <label className="block text-xs font-semibold text-stone-800 mb-1">
                        Available Stock Quantity (Inventory Units) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={productForm.stockCount}
                        onChange={(e) => setProductForm({ ...productForm, stockCount: Math.max(0, Number(e.target.value)) })}
                        className="w-full text-xs font-mono font-bold px-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                      />
                      <span className="text-[11px] text-stone-500 mt-1 block">
                        Products under 5 units are automatically flagged as <strong className="text-amber-800">Low Stock</strong>.
                      </span>
                    </div>
                  </div>

                  {/* Pricing & Sale Section with Cross-Price functionality */}
                  <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-amber-800" />
                        <span>Pricing & Sale Customization (Cross / Discount Price)</span>
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold text-amber-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={productForm.isSale}
                          onChange={(e) => setProductForm({ ...productForm, isSale: e.target.checked })}
                          className="rounded border-amber-400 text-amber-700 focus:ring-amber-600"
                        />
                        <span>Enable Sale (Show Original Crossed Price)</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-800 mb-1">
                          Selling Price (PKR) *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={productForm.pricePKR}
                          onChange={(e) => setProductForm({ ...productForm, pricePKR: Number(e.target.value) })}
                          className="w-full text-xs font-mono font-bold px-3 py-2.5 border border-stone-300 rounded bg-white focus:ring-1 focus:ring-amber-600"
                        />
                        <span className="text-[11px] text-stone-500 mt-1 block">
                          Current live price: <strong className="text-stone-900 font-mono">{formatPrice(productForm.pricePKR)}</strong>
                        </span>
                      </div>

                      {productForm.isSale && (
                        <div>
                          <label className="block text-xs font-semibold text-stone-800 mb-1">
                            Original Cross Price (Line-Through) *
                          </label>
                          <input
                            type="number"
                            required
                            min={productForm.pricePKR + 1}
                            value={productForm.originalPricePKR}
                            onChange={(e) => setProductForm({ ...productForm, originalPricePKR: Number(e.target.value) })}
                            className="w-full text-xs font-mono px-3 py-2.5 border border-stone-300 rounded bg-white focus:ring-1 focus:ring-amber-600"
                          />
                          <span className="text-[11px] text-amber-800 mt-1 block">
                            Displayed on card as: <span className="line-through font-mono text-stone-400">{formatPrice(productForm.originalPricePKR)}</span> → <strong className="font-mono text-stone-900">{formatPrice(productForm.pricePKR)}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-800 mb-1">
                      Product Description
                    </label>
                    <textarea
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                    />
                  </div>

                  {/* Badges toggles */}
                  <div className="flex flex-wrap gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm.isBestSeller}
                        onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                        className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                      />
                      <span>Mark as "Best Seller"</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm.isNew}
                        onChange={(e) => setProductForm({ ...productForm, isNew: e.target.checked })}
                        className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                      />
                      <span>Mark as "New Arrival"</span>
                    </label>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingProduct(false);
                        setEditingProduct(null);
                      }}
                      className="px-4 py-2 border border-stone-300 text-stone-700 text-xs font-medium rounded hover:bg-stone-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
                    >
                      {editingProduct ? 'Save Changes' : 'Create Product'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Inventory Summary KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div
                onClick={() => setInventoryFilter('all')}
                className={`p-4 rounded border cursor-pointer transition-all ${
                  inventoryFilter === 'all'
                    ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                    : 'bg-white text-stone-900 border-stone-200 hover:border-stone-400'
                }`}
              >
                <div className="text-[11px] uppercase font-mono tracking-wider opacity-75">Total Catalog Items</div>
                <div className="font-mono text-2xl font-bold mt-1">{products.length} Products</div>
                <div className="text-[11px] opacity-75 mt-1 font-mono">{totalInventoryUnits} Total Units in Stock</div>
              </div>

              <div
                onClick={() => setInventoryFilter('low')}
                className={`p-4 rounded border cursor-pointer transition-all ${
                  inventoryFilter === 'low'
                    ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                    : 'bg-amber-50/70 text-amber-950 border-amber-300 hover:border-amber-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-mono tracking-wider font-bold">Low Stock (&lt; 5 Units)</span>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="font-mono text-2xl font-bold mt-1">{lowStockProducts.length} Flagged</div>
                <div className="text-[11px] opacity-80 mt-1">Click to filter low stock items</div>
              </div>

              <div
                onClick={() => setInventoryFilter('out')}
                className={`p-4 rounded border cursor-pointer transition-all ${
                  inventoryFilter === 'out'
                    ? 'bg-rose-800 text-white border-rose-800 shadow-sm'
                    : 'bg-rose-50/70 text-rose-950 border-rose-200 hover:border-rose-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase font-mono tracking-wider font-bold">Out of Stock (0 Units)</span>
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                </div>
                <div className="font-mono text-2xl font-bold mt-1">{outOfStockProducts.length} Sold Out</div>
                <div className="text-[11px] opacity-80 mt-1">Auto-locks Add to Cart button</div>
              </div>

              <div className="p-4 rounded border border-emerald-200 bg-emerald-50/60 text-emerald-950">
                <div className="text-[11px] uppercase font-mono tracking-wider font-bold text-emerald-800">
                  Real-Time Cart Sync
                </div>
                <div className="font-serif text-base font-bold mt-1">Auto-Deduct Active</div>
                <div className="text-[11px] text-emerald-800 mt-1">
                  Every "Add to Bag" immediately reduces stock count
                </div>
              </div>
            </div>

            {/* Product & Inventory Table */}
            <div className="bg-white border border-stone-200 rounded overflow-hidden shadow-xs">
              <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F5]">
                <div className="flex items-center gap-3">
                  <h3 className="font-serif text-base font-medium text-stone-900">
                    {inventoryFilter === 'low'
                      ? `Low Stock Products (< 5 Units) (${filteredProductsList.length})`
                      : inventoryFilter === 'out'
                      ? `Out of Stock Products (${filteredProductsList.length})`
                      : `All Active Products & Live Inventory (${filteredProductsList.length})`}
                  </h3>
                  {inventoryFilter !== 'all' && (
                    <button
                      onClick={() => setInventoryFilter('all')}
                      className="text-xs text-amber-800 underline font-medium cursor-pointer"
                    >
                      Show All ({products.length})
                    </button>
                  )}
                </div>
                <span className="text-xs text-stone-500">
                  Use <strong>- / +</strong> buttons to adjust stock or click 'Edit' to upload images &amp; prices
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-100/70 text-stone-700 font-semibold border-b border-stone-200">
                    <tr>
                      <th className="p-3 w-14">Image</th>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Live Price</th>
                      <th className="p-3">Live Stock Quantity</th>
                      <th className="p-3">Inventory Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProductsList.map((prod) => {
                      const stock = prod.stockCount ?? 20;
                      const isLow = stock > 0 && stock < 5;
                      const isOut = stock <= 0;

                      return (
                        <tr
                          key={prod.id}
                          className={`transition-colors ${
                            isOut
                              ? 'bg-rose-50/40 hover:bg-rose-50/80'
                              : isLow
                              ? 'bg-amber-50/50 hover:bg-amber-50/90'
                              : 'hover:bg-stone-50'
                          }`}
                        >
                          <td className="p-3">
                            <img
                              src={prod.image}
                              alt=""
                              className="w-10 h-10 object-cover rounded bg-stone-100 border border-stone-200"
                              referrerPolicy="no-referrer"
                            />
                          </td>
                          <td className="p-3">
                            <div className="font-serif font-medium text-stone-900 text-sm flex items-center gap-1.5">
                              <span>{prod.name}</span>
                              {isLow && (
                                <span title="Low stock: under 5 units!">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-stone-400 font-mono">
                              SKU: {prod.sku} {prod.originalPricePKR ? `· Cross: ₨ ${prod.originalPricePKR}` : ''}
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded text-[11px] font-mono">
                              {prod.category}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-bold text-stone-900 tabular-nums">
                            {formatPrice(prod.pricePKR)}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleQuickStockChange(prod, stock - 1)}
                                className="w-6 h-6 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Decrease stock by 1"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min="0"
                                value={stock}
                                onChange={(e) => handleQuickStockChange(prod, Number(e.target.value))}
                                className={`w-14 text-center font-mono font-bold text-xs py-1 border rounded ${
                                  isOut
                                    ? 'border-rose-400 bg-rose-50 text-rose-900'
                                    : isLow
                                    ? 'border-amber-400 bg-amber-50 text-amber-950'
                                    : 'border-stone-300 bg-white text-stone-900'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => handleQuickStockChange(prod, stock + 1)}
                                className="w-6 h-6 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 font-mono font-bold flex items-center justify-center cursor-pointer"
                                title="Increase stock by 1"
                              >
                                +
                              </button>
                              {(isLow || isOut) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleQuickStockChange(prod, stock + 10);
                                    triggerSuccess(`Added +10 units to "${prod.name}"!`);
                                  }}
                                  className="ml-1 px-2 py-1 bg-amber-800 hover:bg-amber-900 text-white font-mono text-[10px] rounded cursor-pointer"
                                  title="Quick restock +10 units"
                                >
                                  +10
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            {isOut ? (
                              <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                                <AlertCircle className="w-3 h-3" />
                                Out of Stock (0)
                              </span>
                            ) : isLow ? (
                              <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                                <AlertTriangle className="w-3 h-3 text-amber-700" />
                                Low Stock ({stock} Left)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold px-2 py-0.5 rounded font-mono">
                                In Stock ({stock} units)
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditProduct(prod)}
                                className="p-1.5 text-stone-600 hover:text-amber-900 hover:bg-stone-100 rounded transition-colors cursor-pointer"
                                title="Edit product, upload photo or change price"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete "${prod.name}" from your store?`)) {
                                    deleteProduct(prod.id);
                                    triggerSuccess(`Deleted "${prod.name}"`);
                                  }
                                }}
                                className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                                title="Delete product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Create Category Form */}
            <div className="bg-white p-6 border border-stone-200 rounded shadow-xs self-start">
              <h3 className="font-serif text-lg font-medium text-stone-950 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-700" />
                <span>Add New Category</span>
              </h3>
              <p className="text-stone-500 text-xs mb-4">
                Create a new jewelry category. Once added, you can assign new products to it.
              </p>

              <form onSubmit={handleAddCategorySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Rings, Chokers, Brooches"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Description / Subtitle
                  </label>
                  <input
                    type="text"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    placeholder="e.g. Handcrafted wedding rings"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors"
                >
                  Create Category
                </button>
              </form>
            </div>

            {/* Existing Categories List */}
            <div className="md:col-span-2 bg-white border border-stone-200 rounded overflow-hidden shadow-xs">
              <div className="p-4 border-b border-stone-200 bg-[#FAF8F5] flex items-center justify-between">
                <h3 className="font-serif text-base font-medium text-stone-900">
                  Live Store Categories ({categories.length})
                </h3>
              </div>

              <div className="divide-y divide-stone-100">
                {categories.map((cat) => {
                  const prodCount = products.filter((p) => p.category === cat.id).length;
                  return (
                    <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-stone-50 transition-colors">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif text-sm font-semibold text-stone-900">
                            {cat.name}
                          </h4>
                          <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
                            slug: {cat.id}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {cat.desc || 'Atelier Collection'} · <strong className="text-stone-800 font-mono">{prodCount} products</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {cat.id !== 'all' && (
                          <button
                            onClick={() => {
                              if (confirm(`Delete category "${cat.name}"? Products in it will remain in database.`)) {
                                deleteCategory(cat.id);
                                triggerSuccess(`Deleted category "${cat.name}"`);
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Delete category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCT PRIORITY & CUSTOM SEQUENCE */}
        {activeTab === 'order' && (
          <div className="bg-white border border-stone-200 rounded shadow-xs p-6">
            <div className="pb-4 mb-6 border-b border-stone-200">
              <h3 className="font-serif text-xl font-medium text-stone-900">
                Customize Store Display Sequence ("Yeh Pehle Aaye Ga, Yeh Baad Mai")
              </h3>
              <p className="text-stone-500 text-xs mt-1">
                Use the Move Up (▲) and Move Down (▼) buttons below to order which jewelry pieces customers see first on the homepage boutique catalog.
              </p>
            </div>

            <div className="space-y-2">
              {products.map((prod, index) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between p-3 bg-stone-50 border border-stone-200 rounded hover:border-amber-400 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-stone-900 text-amber-300 font-mono text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <img
                      src={prod.image}
                      alt=""
                      className="w-10 h-10 object-cover rounded bg-stone-200 border border-stone-300 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-serif text-sm font-medium text-stone-900">
                        {prod.name}
                      </h4>
                      <div className="text-[11px] text-stone-500 font-mono">
                        Category: {prod.category} · Price: {formatPrice(prod.pricePKR)}
                      </div>
                    </div>
                  </div>

                  {/* Ordering Arrows */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleMoveProduct(index, 'up')}
                      disabled={index === 0}
                      className="p-1.5 text-stone-600 hover:text-stone-950 disabled:opacity-30 disabled:cursor-not-allowed bg-white border border-stone-300 rounded shadow-xs cursor-pointer"
                      title="Move higher in catalog (Show First)"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleMoveProduct(index, 'down')}
                      disabled={index === products.length - 1}
                      className="p-1.5 text-stone-600 hover:text-stone-950 disabled:opacity-30 disabled:cursor-not-allowed bg-white border border-stone-300 rounded shadow-xs cursor-pointer"
                      title="Move lower in catalog (Show Later)"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-stone-200 flex justify-end">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-2.5 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-stone-800 transition-colors cursor-pointer"
              >
                View Updated Store Sequence
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: 1-CLICK INSTALLABLE WORDPRESS THEME (.ZIP) GENERATOR */}
        {activeTab === 'wordpress' && (
          <div className="space-y-6">
            <div className="bg-stone-950 text-white p-6 sm:p-8 rounded border border-stone-800 shadow-lg">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="max-w-2xl space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono font-bold">
                    <FileCode className="w-4 h-4" />
                    <span>Ready-to-Install WordPress + WooCommerce Theme Package (v3.2.0 Luxury Edition)</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                    Convert &amp; Download Complete Store as a WordPress Theme (<span className="font-mono text-amber-300">.zip</span>)
                  </h2>
                  <div className="p-3 bg-emerald-950/80 border border-emerald-600/70 rounded text-xs text-emerald-200 space-y-1">
                    <div className="font-bold">✓ v3.2.0 Nayi Features Shamil Hain:</div>
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-emerald-300">
                      <li><strong>Categories &amp; Sub-Categories Side Panel:</strong> Left side drawer with expandable categories, sub-categories, counts &amp; instant filters.</li>
                      <li><strong>WordPress WP-Admin Orders Menu:</strong> WordPress dashboard (<code>/wp-admin</code>) me "ZS Boutique &rarr; Orders" ka mukammal menu jahan customer name, phone, address, items &amp; PKR total live nazar aaye ga.</li>
                      <li><strong>Automatic Email Alerts:</strong> Checkout par customer ko professional HTML invoice aur store admin ko instant email notification via WordPress!</li>
                      <li><strong>Stuck Popup 100% Fixed:</strong> Express Checkout modal load hone par nahi phanse ga, sirf user action par khule ga.</li>
                    </ul>
                  </div>
                  <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                    Is button par click karne se aapka poora store—jis me <strong>"Premium jewels by ZS"</strong> header, aapke tamam <strong>{products.length} products</strong> (PKR ₨ prices, crossed sale prices &amp; stock counts), <strong>{heroSlides.length} Hero Slider slides</strong>, <strong>Categories Side Panel</strong>, <strong>Live Cart Stock Deduction</strong>, aur <strong>WP Order &amp; Email System</strong> shamil hain—ek standard WordPress Theme ZIP file (<code>premium-jewels-by-zs-theme.zip</code>) me download ho jaye ga.
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    onClick={handleDownloadWordPressZip}
                    className="w-full sm:w-auto px-7 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2.5 shadow-lg cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download WordPress Theme (.ZIP)</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Step-by-Step Installation Guide in Urdu/English */}
              <div className="bg-white p-6 border border-stone-200 rounded shadow-xs space-y-4">
                <h3 className="font-serif text-lg font-medium text-stone-950 border-b border-stone-200 pb-3">
                  WordPress Me Theme Install Karne Ka Tareeqa (Step-by-Step)
                </h3>
                <ol className="space-y-3 text-xs text-stone-700 list-decimal list-inside leading-relaxed">
                  <li>
                    Upar diye gaye પીلے (Yellow) button <strong>"Download WordPress Theme (.ZIP)"</strong> par click karein. Aapke computer/phone me <code>premium-jewels-by-zs-theme.zip</code> file download ho jaye gi.
                  </li>
                  <li>
                    Apne WordPress Admin panel (<code>yoursite.com/wp-admin</code>) me login karein.
                  </li>
                  <li>
                    Left sidebar me <strong>Appearance &rarr; Themes</strong> par jayein aur upar <strong>Add New Theme &rarr; Upload Theme</strong> par click karein.
                  </li>
                  <li>
                    <code>premium-jewels-by-zs-theme.zip</code> ko select kar ke <strong>Install Now</strong> dabayein aur phir <strong>Activate</strong> par click kar dein!
                  </li>
                  <li>
                    <strong>Bonus (1-Click WooCommerce Sync):</strong> Theme activate karne ke baad agar aap chahein to <em>WP Admin &rarr; Appearance &rarr; ZS Jewelry Setup</em> me ja kar 1 click se saare products WooCommerce me bhi import kar sakte hain!
                  </li>
                </ol>
              </div>

              {/* Included Theme Files Manifest */}
              <div className="bg-white p-6 border border-stone-200 rounded shadow-xs space-y-4">
                <h3 className="font-serif text-lg font-medium text-stone-950 border-b border-stone-200 pb-3">
                  ZIP Package Me Shamil WordPress Theme Files
                </h3>
                <div className="space-y-2 text-xs">
                  {generateWordPressThemeZip({ products, categories, heroSlides, siteText }).fileList.map((f) => (
                    <div key={f.path} className="flex items-start justify-between gap-3 p-2.5 bg-stone-50 border border-stone-200/80 rounded">
                      <span className="font-mono font-bold text-amber-900 shrink-0">{f.path}</span>
                      <span className="text-stone-600 text-right text-[11px]">{f.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
