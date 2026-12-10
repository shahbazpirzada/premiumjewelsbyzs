export type ProductCategory = string;

export interface CategoryItem {
  id: string;
  name: string;
  count?: number;
  desc?: string;
  order?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  pricePKR: number;
  originalPricePKR?: number;
  image: string;
  secondaryImage?: string;
  allImages?: string[];
  rating: number;
  reviewsCount: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isSale?: boolean;
  material: string;
  metalColor: ('Yellow Gold' | 'White Rhodium' | 'Rose Gold')[];
  stoneType: string;
  sizes?: string[];
  inStock: boolean;
  stockCount: number;
  description: string;
  features: string[];
  sku: string;
  displayOrder?: number;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColor: 'Yellow Gold' | 'White Rhodium' | 'Rose Gold';
  selectedSize?: string;
}

export type CurrencyCode = 'PKR' | 'USD' | 'AED' | 'GBP' | 'SAR';

export interface CurrencyRate {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateAgainstPKR: number; // 1 PKR in this currency
}

export interface UserAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode?: string;
}

export interface OrderItem {
  productName: string;
  quantity: number;
  pricePKR: number;
  selectedColor: string;
  selectedSize?: string;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  items: OrderItem[];
  subtotalPKR: number;
  discountPKR: number;
  shippingPKR: number;
  giftWrapPKR: number;
  totalPKR: number;
  status: 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';
  paymentMethod: 'Cash on Delivery (COD)' | 'EasyPaisa / JazzCash' | 'Bank Transfer' | 'Credit/Debit Card';
  shippingAddress: UserAddress;
  trackingNumber: string;
  customerEmail: string;
  customerName?: string;
  adminNotifiedEmail?: string;
  confirmationSentToCustomer?: boolean;
  notes?: string;
}

export interface UserProfile {
  email: string;
  name: string;
  phone: string;
  memberTier: 'Silver Member' | 'Gold Prestige Member' | 'VIP Diamond Client';
  points: number;
  savedAddresses: UserAddress[];
  orders: Order[];
  role?: 'admin' | 'customer';
  isAdmin?: boolean;
}
