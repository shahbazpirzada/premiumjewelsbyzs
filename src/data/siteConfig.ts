import { heroLuxury } from './products';
import productSilkPetalEarrings from '../assets/images/product_silk_petal_earrings_1790629228473.jpg';
import productRoyalSparkBracelet from '../assets/images/product_royal_spark_bracelet_1790629200644.jpg';
import productRegalCoinPendant from '../assets/images/product_regal_coin_pendant_1790629213269.jpg';

export interface HeroSlide {
  id: string;
  image: string;
  tagline: string;
  headline: string;
  description: string;
  ctaText: string;
  category: string;
}

export interface SiteTextContent {
  announcementPromo: string;
  announcementShipping: string;
  brandStoryTitle: string;
  brandStorySubtitle: string;
  brandStoryParagraph1: string;
  brandStoryParagraph2: string;
  brandStorySignature: string;
  guaranteeWaterproof: string;
  guaranteeAntiTarnish: string;
  guaranteeShipping: string;
  guaranteePackaging: string;
  heroKicker: string;
  heroHeadline: string;
  heroDescription: string;
  saleBadgeText: string;
  supportPhone: string;
  whatsappNumber: string;
}

export const INITIAL_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    image: heroLuxury,
    tagline: 'Haute Joaillerie · The Sovereign Collection',
    headline: 'Elegance forged in anti-tarnish gold & brilliant zircon.',
    description: 'Discover everyday luxury crafted with medical-grade stainless steel and triple 18K gold vermeil. Shower, swim, and celebrate without discoloration.',
    ctaText: 'Shop All Collections',
    category: 'all'
  },
  {
    id: 'slide-2',
    image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-12-at-8.31.13-PM-1.jpeg',
    tagline: 'Signature Handcuffs & Tennis Pieces',
    headline: 'Royal Spark Tennis Bracelets with Unmatched Brilliance.',
    description: 'Precision handset pavé zircons that catch every ray of light. Engineered with hypoallergenic clasp for seamless daily elegance.',
    ctaText: 'Explore Bracelets',
    category: 'bracelets'
  },
  {
    id: 'slide-3',
    image: 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-10-at-10.10.27-PM-1.jpeg',
    tagline: 'Artisanal Floral Sculptures',
    headline: 'Silk Petal Statement Earrings & Radiant Tops.',
    description: 'Delicate organic curves sculpted in anti-tarnish stainless steel. Lightweight comfort designed to turn heads at every evening gathering.',
    ctaText: 'Discover Earrings',
    category: 'earrings'
  }
];

export const INITIAL_SITE_TEXT: SiteTextContent = {
  announcementPromo: 'Sale: Enjoy 15% Off with code ZS15',
  announcementShipping: 'Free Express Shipping Across Pakistan On Orders Above ₨ 2,000',
  brandStoryTitle: 'The ZS Philosophy of Everlasting Radiance',
  brandStorySubtitle: 'Redefining affordable luxury fine jewelry in Pakistan',
  brandStoryParagraph1: 'Founded with a singular dedication to timeless sophistication, Premium Jewels by ZS eliminates the compromise between precious-metal allure and everyday durability.',
  brandStoryParagraph2: 'Every creation is sculpted from medical-grade 316L stainless steel, sealed in permanent 18K gold vermeil, and handset with flawless brilliant-cut zircons that never discolor.',
  brandStorySignature: 'Shezi — Founder, Premium Jewels by ZS',
  guaranteeWaterproof: '100% Waterproof & Sweat-Proof',
  guaranteeAntiTarnish: 'Anti-Tarnish Lifetime Promise',
  guaranteeShipping: 'Free Express Delivery > ₨ 2,000',
  guaranteePackaging: 'Signature Velvet Keepsake Box',
  heroKicker: 'Haute Joaillerie 2026 · The Sovereign Collection',
  heroHeadline: 'Elegance forged in anti-tarnish gold & brilliant zircon.',
  heroDescription: 'Discover everyday luxury crafted with medical-grade stainless steel and triple 18K gold vermeil. Shower, swim, and celebrate without discoloration or green skin.',
  saleBadgeText: 'Sale',
  supportPhone: '+92 339 4028297',
  whatsappNumber: '923394028297'
};
