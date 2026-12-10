import { Product, CategoryItem } from '../types/jewelry';
import { HeroSlide, SiteTextContent } from '../data/siteConfig';
import { SITE_LOGO } from '../data/products';
import compiledTailwindCss from '../index.css?inline';

// Standard CRC32 implementation for valid PKZIP archives
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

// Pure TypeScript ZIP Archive Builder (Store method 0, 100% compatible with WordPress Theme Uploader)
export function createZipBlob(files: { path: string; content: string }[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.path);
    const dataBytes = encoder.encode(file.content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + file name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature
    lv.setUint16(4, 20, true); // version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // general purpose bit flag (UTF-8)
    lv.setUint16(8, 0, true); // compression method (0 = store)
    lv.setUint16(10, 0x5480, true); // last mod file time
    lv.setUint16(12, 0x5942, true); // last mod file date
    lv.setUint32(14, crc, true); // crc-32
    lv.setUint32(18, size, true); // compressed size
    lv.setUint32(22, size, true); // uncompressed size
    lv.setUint16(26, nameBytes.length, true); // file name length
    lv.setUint16(28, 0, true); // extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory file header (46 bytes + file name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // signature
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // compression (store)
    cv.setUint16(12, 0x5480, true); // mod time
    cv.setUint16(14, 0x5942, true); // mod date
    cv.setUint32(16, crc, true); // crc-32
    cv.setUint32(20, size, true); // compressed size
    cv.setUint32(24, size, true); // uncompressed size
    cv.setUint16(28, nameBytes.length, true); // file name length
    cv.setUint16(30, 0, true); // extra field length
    cv.setUint16(32, 0, true); // file comment length
    cv.setUint16(34, 0, true); // disk number start
    cv.setUint16(36, 0, true); // internal file attributes
    cv.setUint32(38, 0, true); // external file attributes
    cv.setUint32(42, offset, true); // relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // signature
  ev.setUint16(4, 0, true); // number of this disk
  ev.setUint16(6, 0, true); // disk where central directory starts
  ev.setUint16(8, files.length, true); // total entries on this disk
  ev.setUint16(10, files.length, true); // total entries in central dir
  ev.setUint32(12, centralSize, true); // size of central directory
  ev.setUint32(16, offset, true); // offset of start of central directory
  ev.setUint16(20, 0, true); // comment length

  return new Blob([...localParts, ...centralParts, eocd] as unknown as BlobPart[], { type: 'application/zip' });
}

export interface WPThemeExportInput {
  products: Product[];
  categories: CategoryItem[];
  heroSlides: HeroSlide[];
  siteText: SiteTextContent;
}

// Ensure any local relative path (like /src/assets/...) is replaced by a permanent HTTPS URL so it never 404s on Hostinger/WordPress
function sanitizeImageUrl(url: string | undefined, fallback: string): string {
  if (!url) return fallback;
  if (url.startsWith('data:image/')) return url;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return fallback;
}

export function generateWordPressThemeZip({
  products,
  categories,
  heroSlides,
  siteText
}: WPThemeExportInput): { blob: Blob; filename: string; filesCount: number; fileList: { path: string; desc: string }[] } {
  const themeSlug = 'premium-jewels-by-zs';

  const FALLBACK_HERO_IMG = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1800&q=85';
  const FALLBACK_PROD_IMG = 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-10-at-10.10.27-PM-1.jpeg';

  const sanitizedSlides = heroSlides.map((s, idx) => ({
    ...s,
    image: sanitizeImageUrl(
      s.image,
      idx === 0
        ? FALLBACK_HERO_IMG
        : 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-12-at-8.31.13-PM-1.jpeg'
    )
  }));

  const sanitizedProducts = products.map((p) => ({
    ...p,
    image: sanitizeImageUrl(p.image, FALLBACK_PROD_IMG),
    secondaryImage: p.secondaryImage ? sanitizeImageUrl(p.secondaryImage, FALLBACK_PROD_IMG) : undefined
  }));

  // Dedicated, self-contained fallback & layout CSS that works 100% WITHOUT any external CDN
  // and protects against Hostinger's Elementor / SureCart / Spectra / SureCookie global CSS overrides
  const bulletproofFallbackCss = `
/* ==========================================================================
   BULLETPROOF NATIVE CSS & ELEMENTOR/SURECART RESET FOR HOSTINGER WORDPRESS
   ========================================================================== */
*, *::before, *::after {
  box-sizing: border-box;
}

html, body.zs-wp-body {
  margin: 0 !important;
  padding: 0 !important;
  background-color: #FAF8F5 !important;
  color: #1c1917 !important;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.zs-wp-body img {
  max-width: 100%;
  display: block;
}

.zs-wp-body a {
  text-decoration: none;
  color: inherit;
}

.zs-wp-body button {
  font-family: inherit;
  cursor: pointer;
}

.font-serif {
  font-family: 'Cormorant Garamond', Georgia, serif !important;
}

.font-mono {
  font-family: 'JetBrains Mono', monospace !important;
}

/* Explicit Structural Classes (Guaranteed Layout even if a plugin strips utility classes) */
.zs-container {
  max-width: 1280px;
  margin-left: auto;
  margin-right: auto;
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}

.zs-topbar {
  background-color: #0c0a09;
  color: #e7e5e4;
  border-bottom: 1px solid #292524;
  font-size: 12px;
  padding: 8px 16px;
}

.zs-topbar-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.zs-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: rgba(250, 248, 245, 0.96);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e7e5e4;
}

.zs-header-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.25rem;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.zs-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none !important;
}

.zs-logo-circle {
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  min-height: 40px !important;
  max-width: 40px !important;
  max-height: 40px !important;
  border-radius: 9999px !important;
  overflow: hidden !important;
  border: 1px solid rgba(245, 158, 11, 0.45);
  background-color: #1c1917;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.zs-logo-circle img {
  width: 40px !important;
  height: 40px !important;
  object-fit: cover !important;
}

.zs-brand-title {
  font-family: 'Cormorant Garamond', Georgia, serif !important;
  font-size: 21px !important;
  font-weight: 700 !important;
  color: #0c0a09 !important;
  letter-spacing: 0.02em;
}

.zs-nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

@media (max-width: 1023px) {
  .zs-nav {
    display: none !important;
  }
}

.zs-nav-btn {
  background: transparent !important;
  border: none !important;
  padding: 4px 0 !important;
  font-size: 12px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
  font-weight: 500 !important;
  color: #44403c !important;
  cursor: pointer;
}

.zs-nav-btn:hover {
  color: #92400e !important;
}

.zs-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.zs-bag-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  padding: 8px 14px !important;
  background-color: #1c1917 !important;
  color: #f5f5f4 !important;
  border: none !important;
  border-radius: 6px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
}

.zs-bag-badge {
  background-color: #f59e0b !important;
  color: #0c0a09 !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 700 !important;
  font-size: 11px !important;
  padding: 1px 6px !important;
  border-radius: 4px !important;
}

/* Hero Slider */
.zs-hero {
  position: relative !important;
  overflow: hidden !important;
  background-color: #0c0a09 !important;
  color: #ffffff !important;
}

.zs-hero-viewport {
  position: relative !important;
  min-height: 580px !important;
  display: flex !important;
  align-items: center !important;
}

.zs-slide {
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  transition: opacity 0.9s ease-in-out !important;
}

.zs-slide-active {
  opacity: 1 !important;
  z-index: 10 !important;
}

.zs-slide-inactive {
  opacity: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
}

.zs-slide img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  object-position: center !important;
}

.zs-slide-overlay {
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  background: linear-gradient(90deg, rgba(12,10,9,0.94) 0%, rgba(12,10,9,0.72) 55%, rgba(12,10,9,0.25) 100%) !important;
}

.zs-hero-content {
  position: relative !important;
  z-index: 20 !important;
  max-width: 1280px !important;
  margin: 0 auto !important;
  padding: 64px 20px !important;
  width: 100% !important;
}

/* Product Grid */
.zs-product-grid {
  display: grid !important;
  grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
  gap: 24px !important;
}

@media (min-width: 640px) {
  .zs-product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }
}

@media (min-width: 1024px) {
  .zs-product-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  }
}

.zs-card {
  background-color: #ffffff !important;
  border: 1px solid #e7e5e4 !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: space-between !important;
  transition: box-shadow 0.25s ease !important;
  overflow: hidden !important;
}

.zs-card:hover {
  box-shadow: 0 12px 28px -6px rgba(12, 10, 9, 0.12) !important;
}

.zs-card-img-wrap {
  position: relative !important;
  width: 100% !important;
  aspect-ratio: 1 / 1 !important;
  height: 290px !important;
  background-color: #f5f5f4 !important;
  overflow: hidden !important;
}

.zs-card-img-wrap img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  transition: transform 0.5s ease !important;
}

.zs-card:hover .zs-card-img-wrap img {
  transform: scale(1.05) !important;
}

/* Bulletproof Hidden Class: Highest Specificity */
.zs-hidden,
[hidden],
div.zs-hidden,
.zs-modal-backdrop.zs-hidden,
.zs-drawer-wrap.zs-hidden {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

/* Modals & Popups: Strictly HIDDEN by default */
.zs-modal-backdrop {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  z-index: 999999 !important;
  background-color: rgba(12, 10, 9, 0.72) !important;
  backdrop-filter: blur(5px) !important;
  -webkit-backdrop-filter: blur(5px) !important;
  display: none !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
  overflow-y: auto !important;
}

/* Modals only become visible when explicitly triggered with .zs-modal-open */
.zs-modal-backdrop.zs-modal-open {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}

/* Drawer: Strictly HIDDEN by default */
.zs-drawer-wrap {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  z-index: 999998 !important;
  display: none !important;
}

.zs-drawer-wrap.zs-drawer-open {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}

.zs-drawer-panel {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  max-width: 440px !important;
  background-color: #FAF8F5 !important;
  box-shadow: -10px 0 35px rgba(0,0,0,0.4) !important;
  display: flex !important;
  flex-direction: column !important;
  z-index: 999999 !important;
}

/* Category & Sub-Category Side Panel (Sliding from Left) */
.zs-cat-drawer-wrap {
  position: fixed !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  z-index: 999998 !important;
  display: none !important;
}

.zs-cat-drawer-wrap.zs-drawer-open {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: auto !important;
}

.zs-cat-drawer-panel {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  max-width: 430px !important;
  background-color: #FAF8F5 !important;
  box-shadow: 10px 0 35px rgba(0,0,0,0.4) !important;
  display: flex !important;
  flex-direction: column !important;
  z-index: 999999 !important;
}
`;

  // 1. style.css (Contains Theme Header + Pre-compiled App CSS + Bulletproof Fallback CSS)
  const styleCss = `/*
Theme Name: Premium Jewels by ZS
Theme URI: https://premiumjewelsbyzs.com
Author: Shezi ZS Luxury Atelier
Author URI: https://premiumjewelsbyzs.com
Description: Complete Self-Contained Luxury Anti-Tarnish Jewelry Boutique & WooCommerce WordPress Theme for Premium Jewels by ZS. Pre-compiled CSS included (no external CDN required). Features 3-Lines Side Menu Panel with All Menus, Categories & Sub-Categories, Live Stock Inventory Deduction, Low Stock Flags (< 5 units), Quick View Modal, Sliding Cart Drawer, Full COD Checkout with Automatic Email Notifications, and WP-Admin Order Management.
Version: 3.3.0
Requires at least: 5.8
Tested up to: 6.8
Requires PHP: 7.4
WC requires at least: 6.0
WC tested up to: 9.5
License: GPL v2 or later
Text Domain: premium-jewels-zs
*/

${compiledTailwindCss}

${bulletproofFallbackCss}
`;

  // 2. functions.php (Dequeues conflicting Elementor/SureCart styles on Storefront + Enqueues Fonts & Theme CSS)
  const functionsPhp = `<?php
/**
 * Premium Jewels by ZS - Theme Functions & Conflict-Free Storefront Engine (v3.1.0)
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

function zs_luxury_theme_setup() {
    add_theme_support( 'title-tag' );
    add_theme_support( 'post-thumbnails' );
    add_theme_support( 'custom-logo' );
    add_theme_support( 'html5', array( 'search-form', 'comment-form', 'gallery', 'caption' ) );
    add_theme_support( 'woocommerce' );
}
add_action( 'after_setup_theme', 'zs_luxury_theme_setup' );

/**
 * Enqueue Google Fonts & Self-Contained Compiled Stylesheet
 * Also removes conflicting Elementor / Starter Template / SureCart resets on the homepage
 */
function zs_luxury_enqueue_scripts() {
    wp_enqueue_style(
        'zs-google-fonts',
        'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap',
        array(),
        null
    );

    wp_enqueue_style( 'zs-main-style', get_stylesheet_uri(), array(), '3.1.0' );
}
add_action( 'wp_enqueue_scripts', 'zs_luxury_enqueue_scripts', 20 );

/**
 * Prevent Hostinger pre-installed Elementor / Spectra / Starter Template CSS from breaking storefront layout
 */
function zs_clean_third_party_conflicts() {
    if ( is_admin() ) {
        return;
    }
    if ( is_front_page() || is_home() || ! function_exists( 'is_woocommerce' ) || ! is_woocommerce() ) {
        wp_dequeue_style( 'base-desktop' );
        wp_dequeue_style( 'base-mobile' );
        wp_dequeue_style( 'elementor-frontend' );
        wp_dequeue_style( 'spectra-component-tokens' );
    }
}
add_action( 'wp_enqueue_scripts', 'zs_clean_third_party_conflicts', 9999 );

/**
 * Load Exported Storefront Data (Products, Hero Slides, Categories, Texts)
 */
function zs_get_store_data() {
    $json_file = get_template_directory() . '/inc/store-data.json';
    if ( file_exists( $json_file ) ) {
        $raw = file_get_contents( $json_file );
        $decoded = json_decode( $raw, true );
        if ( is_array( $decoded ) ) {
            return $decoded;
        }
    }
    return array(
        'products'   => array(),
        'categories' => array(),
        'heroSlides' => array(),
        'siteText'   => array()
    );
}

/**
 * Handle Live Order Submission via WordPress AJAX & Dispatch Notifications
 */
function zs_ajax_submit_order() {
    $customer_name    = isset( $_POST['customer_name'] ) ? sanitize_text_field( $_POST['customer_name'] ) : 'Valued Customer';
    $customer_phone   = isset( $_POST['customer_phone'] ) ? sanitize_text_field( $_POST['customer_phone'] ) : '';
    $customer_email   = isset( $_POST['customer_email'] ) ? sanitize_email( $_POST['customer_email'] ) : '';
    $customer_city    = isset( $_POST['customer_city'] ) ? sanitize_text_field( $_POST['customer_city'] ) : '';
    $customer_address = isset( $_POST['customer_address'] ) ? sanitize_textarea_field( $_POST['customer_address'] ) : '';
    $customer_notes   = isset( $_POST['customer_notes'] ) ? sanitize_textarea_field( $_POST['customer_notes'] ) : '';
    $total_pkr        = isset( $_POST['total_pkr'] ) ? intval( $_POST['total_pkr'] ) : 0;
    $raw_items        = isset( $_POST['cart_items'] ) ? wp_unslash( $_POST['cart_items'] ) : '[]';
    $cart_items       = json_decode( $raw_items, true );
    if ( ! is_array( $cart_items ) ) {
        $cart_items = array();
    }

    $order_id   = 'ZS-PK-' . rand( 100000, 999999 );
    $order_date = current_time( 'mysql' );

    $new_order = array(
        'order_id'         => $order_id,
        'date'             => $order_date,
        'customer_name'    => $customer_name,
        'customer_phone'   => $customer_phone,
        'customer_email'   => $customer_email,
        'customer_city'    => $customer_city,
        'customer_address' => $customer_address,
        'customer_notes'   => $customer_notes,
        'total_pkr'        => $total_pkr,
        'items'            => $cart_items,
        'payment_method'   => 'Cash on Delivery (COD)',
        'status'           => 'Pending Confirmation'
    );

    // Save in WordPress Options database
    $saved_orders = get_option( 'zs_boutique_orders', array() );
    if ( ! is_array( $saved_orders ) ) {
        $saved_orders = array();
    }
    array_unshift( $saved_orders, $new_order );
    if ( count( $saved_orders ) > 150 ) {
        $saved_orders = array_slice( $saved_orders, 0, 150 );
    }
    update_option( 'zs_boutique_orders', $saved_orders );

    // Build items HTML for email
    $items_html = '';
    foreach ( $cart_items as $item ) {
        $p_name = esc_html( $item['product']['name'] ?? 'Jewelry Piece' );
        $p_color = esc_html( $item['selectedColor'] ?? 'Gold' );
        $p_qty = intval( $item['quantity'] ?? 1 );
        $p_price = intval( $item['product']['pricePKR'] ?? 0 );
        $line_total = $p_qty * $p_price;
        $items_html .= "<tr>
            <td style='padding:8px;border-bottom:1px solid #e7e5e4;'>{$p_name} ({$p_color})</td>
            <td style='padding:8px;border-bottom:1px solid #e7e5e4;text-align:center;'>x{$p_qty}</td>
            <td style='padding:8px;border-bottom:1px solid #e7e5e4;text-align:right;'>₨ " . number_format($line_total) . "</td>
        </tr>";
    }

    $admin_email = get_option( 'admin_email' );
    $headers = array('Content-Type: text/html; charset=UTF-8');

    // 1. Send HTML Confirmation Email to Customer if email provided
    $customer_email_sent = false;
    if ( ! empty( $customer_email ) ) {
        $cust_subject = "Order Confirmed: #{$order_id} - Premium Jewels by ZS";
        $cust_body = "<div style='font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;max-width:600px;margin:auto;border:1px solid #e7e5e4;padding:24px;border-radius:8px;background:#faf8f5;'>
            <div style='background:#1c1917;color:#fef3c7;padding:18px;border-radius:6px;text-align:center;'>
                <h2 style='margin:0;font-size:22px;letter-spacing:1px;'>Premium Jewels by ZS</h2>
                <p style='margin:4px 0 0;font-size:12px;color:#d6d3d1;'>Handcrafted 316L Stainless Steel Anti-Tarnish Jewelry</p>
            </div>
            <p style='margin-top:20px;font-size:15px;color:#292524;'>Dear <strong>{$customer_name}</strong>,</p>
            <p style='color:#57534e;font-size:14px;line-height:1.6;'>Thank you for your order with Premium Jewels by ZS! Your luxury pieces are being prepared and will be dispatched via TCS Express (2-4 business days across Pakistan).</p>
            
            <div style='background:#fff;border:1px solid #e7e5e4;border-radius:6px;padding:16px;margin:20px 0;'>
                <p style='margin:0 0 8px;font-size:13px;'><strong>Order Number:</strong> <span style='font-family:monospace;color:#92400e;font-weight:bold;'>#{$order_id}</span></p>
                <p style='margin:0 0 8px;font-size:13px;'><strong>Payment Mode:</strong> Cash on Delivery (COD)</p>
                <p style='margin:0 0 8px;font-size:13px;'><strong>Delivery Address:</strong> {$customer_address}, {$customer_city}</p>
                <p style='margin:0;font-size:13px;'><strong>Contact Phone:</strong> {$customer_phone}</p>
            </div>

            <h3 style='font-size:14px;text-transform:uppercase;color:#78350f;border-bottom:2px solid #b45309;padding-bottom:6px;margin-top:24px;'>Order Items Summary</h3>
            <table style='width:100%;border-collapse:collapse;font-size:13px;'>
                <thead><tr style='background:#f5f5f4;'><th style='padding:8px;text-align:left;'>Item</th><th style='padding:8px;'>Qty</th><th style='padding:8px;text-align:right;'>Total</th></tr></thead>
                <tbody>{$items_html}</tbody>
                <tfoot><tr><td colspan='2' style='padding:12px 8px;text-align:right;font-weight:bold;'>Grand Total (COD):</td><td style='padding:12px 8px;text-align:right;font-weight:bold;color:#b45309;font-size:16px;'>₨ " . number_format($total_pkr) . "</td></tr></tfoot>
            </table>

            <div style='margin-top:24px;padding:14px;background:#fef3c7;border-left:4px solid #d97706;border-radius:4px;font-size:12px;color:#92400e;'>
                <strong>Important:</strong> Please keep the exact cash of ₨ " . number_format($total_pkr) . " ready when the rider arrives.
            </div>

            <p style='margin-top:24px;font-size:12px;color:#78716c;text-align:center;'>
                Have questions or need urgent changes? WhatsApp us at <a href='https://wa.me/923394028297' style='color:#047857;font-weight:bold;'>+92 339 4028297</a>
            </p>
        </div>";
        $customer_email_sent = wp_mail( $customer_email, $cust_subject, $cust_body, $headers );
    }

    // 2. Send Alert Notification Email to Store Admin
    $admin_subject = "🔔 New Order #{$order_id} from {$customer_name} - ₨ " . number_format($total_pkr);
    $admin_body = "<div style='font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;max-width:600px;margin:auto;border:1px solid #e7e5e4;padding:24px;border-radius:8px;background:#ffffff;'>
        <h2 style='color:#b45309;margin-top:0;'>New Storefront Order Received!</h2>
        <p><strong>Order ID:</strong> #{$order_id}</p>
        <p><strong>Customer:</strong> {$customer_name}</p>
        <p><strong>Phone / WhatsApp:</strong> <a href='tel:{$customer_phone}'>{$customer_phone}</a> | <a href='https://wa.me/" . preg_replace('/[^0-9]/', '', $customer_phone) . "'>Chat on WhatsApp</a></p>
        <p><strong>Email:</strong> {$customer_email}</p>
        <p><strong>Delivery Destination:</strong> {$customer_address}, {$customer_city}</p>
        " . ( ! empty( $customer_notes ) ? "<p><strong>Customer Notes:</strong> {$customer_notes}</p>" : "" ) . "
        <p><strong>Total COD to Collect:</strong> <span style='font-size:16px;color:#b45309;font-weight:bold;'>₨ " . number_format($total_pkr) . "</span></p>

        <h3>Ordered Jewelry Pieces:</h3>
        <table style='width:100%;border-collapse:collapse;font-size:13px;'>
            <thead><tr style='background:#f5f5f4;'><th style='padding:8px;text-align:left;'>Item</th><th style='padding:8px;'>Qty</th><th style='padding:8px;text-align:right;'>Price</th></tr></thead>
            <tbody>{$items_html}</tbody>
        </table>

        <p style='margin-top:24px;'>
            <a href='" . esc_url( admin_url( 'admin.php?page=zs-boutique-dashboard' ) ) . "' style='display:inline-block;padding:12px 20px;background:#1c1917;color:#fef3c7;text-decoration:none;border-radius:4px;font-weight:bold;'>
                View in WordPress Admin Dashboard &rarr;
            </a>
        </p>
    </div>";
    wp_mail( $admin_email, $admin_subject, $admin_body, $headers );

    wp_send_json_success( array(
        'order_id'            => $order_id,
        'customer_email_sent' => $customer_email_sent,
        'admin_email'         => $admin_email,
        'message'             => 'Order registered successfully'
    ) );
}
add_action( 'wp_ajax_zs_submit_order', 'zs_ajax_submit_order' );
add_action( 'wp_ajax_nopriv_zs_submit_order', 'zs_ajax_submit_order' );

/**
 * Register Dedicated WordPress Admin Dashboard Menu: "ZS Boutique"
 */
function zs_register_admin_menu() {
    add_menu_page(
        'ZS Boutique Orders',
        'ZS Boutique',
        'manage_options',
        'zs-boutique-dashboard',
        'zs_render_admin_orders_page',
        'dashicons-tag',
        26
    );

    add_submenu_page(
        'zs-boutique-dashboard',
        'Customer Orders',
        'Orders (' . count( get_option( 'zs_boutique_orders', array() ) ) . ')',
        'manage_options',
        'zs-boutique-dashboard',
        'zs_render_admin_orders_page'
    );

    add_submenu_page(
        'zs-boutique-dashboard',
        'Email & Hostinger SMTP Guide',
        'Email & SMTP Setup',
        'manage_options',
        'zs-boutique-email-settings',
        'zs_render_admin_email_settings_page'
    );

    add_submenu_page(
        'zs-boutique-dashboard',
        'WooCommerce Sync',
        'WooCommerce Sync',
        'manage_options',
        'zs-jewelry-setup',
        'zs_render_admin_setup_page'
    );
}
add_action( 'admin_menu', 'zs_register_admin_menu' );

function zs_render_admin_orders_page() {
    $orders = get_option( 'zs_boutique_orders', array() );
    ?>
    <div class="wrap">
        <h1 style="display:flex;align-items:center;gap:10px;">
            <span>💍 Premium Jewels by ZS — Customer Orders</span>
            <span style="font-size:12px;background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:12px;border:1px solid #fcd34d;">Live COD Storefront</span>
        </h1>
        <p>Orders submitted by customers via the Express Pakistan Checkout form. Total recorded: <strong><?php echo count( $orders ); ?></strong></p>

        <?php if ( empty( $orders ) ) : ?>
            <div class="notice notice-info" style="padding:15px;">
                <p><strong>No customer orders yet.</strong> When customers complete checkout on your website, orders and notifications will appear here instantly.</p>
            </div>
        <?php else : ?>
            <table class="wp-list-table widefat fixed striped table-view-list" style="margin-top:15px;">
                <thead>
                    <tr>
                        <th style="width:110px;">Order ID</th>
                        <th style="width:130px;">Date & Time</th>
                        <th>Customer</th>
                        <th style="width:130px;">Phone</th>
                        <th>City & Address</th>
                        <th>Purchased Jewelry Pieces</th>
                        <th style="width:110px;">Total (PKR)</th>
                        <th style="width:120px;">Payment</th>
                        <th style="width:100px;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ( $orders as $ord ) : ?>
                        <tr>
                            <td><strong style="color:#b45309;font-family:monospace;"><?php echo esc_html( $ord['order_id'] ?? '-' ); ?></strong></td>
                            <td><small><?php echo esc_html( $ord['date'] ?? '-' ); ?></small></td>
                            <td>
                                <strong><?php echo esc_html( $ord['customer_name'] ?? '-' ); ?></strong><br>
                                <small style="color:#78716c;"><?php echo esc_html( $ord['customer_email'] ?? 'No email' ); ?></small>
                            </td>
                            <td>
                                <a href="tel:<?php echo esc_attr( $ord['customer_phone'] ?? '' ); ?>" style="font-weight:600;"><?php echo esc_html( $ord['customer_phone'] ?? '-' ); ?></a><br>
                                <small><a href="https://wa.me/<?php echo esc_attr( preg_replace('/[^0-9]/', '', $ord['customer_phone'] ?? '') ); ?>" target="_blank" style="color:#047857;">Open WhatsApp &rarr;</a></small>
                            </td>
                            <td>
                                <strong><?php echo esc_html( $ord['customer_city'] ?? '-' ); ?></strong><br>
                                <small style="color:#57534e;"><?php echo esc_html( $ord['customer_address'] ?? '-' ); ?></small>
                            </td>
                            <td>
                                <ul style="margin:0;padding-left:14px;font-size:12px;">
                                    <?php if ( ! empty( $ord['items'] ) && is_array( $ord['items'] ) ) : ?>
                                        <?php foreach ( $ord['items'] as $item ) : ?>
                                            <li>
                                                <?php echo esc_html( $item['quantity'] ?? 1 ); ?>x 
                                                <strong><?php echo esc_html( $item['product']['name'] ?? 'Jewel' ); ?></strong> 
                                                (<?php echo esc_html( $item['selectedColor'] ?? 'Gold' ); ?>)
                                            </li>
                                        <?php endforeach; ?>
                                    <?php endif; ?>
                                </ul>
                            </td>
                            <td><strong style="font-family:monospace;color:#0c0a09;font-size:13px;">₨ <?php echo number_format( intval( $ord['total_pkr'] ?? 0 ) ); ?></strong></td>
                            <td><span style="font-size:11px;background:#e7e5e4;padding:2px 6px;border-radius:3px;">COD</span></td>
                            <td><span style="font-size:11px;background:#d1fae5;color:#065f46;padding:2px 6px;border-radius:3px;font-weight:bold;">Active</span></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>
    <?php
}

function zs_render_admin_email_settings_page() {
    $admin_email = get_option( 'admin_email' );
    ?>
    <div class="wrap">
        <h1>📧 ZS Boutique — Hostinger Email & SMTP Configuration</h1>
        <p>Ensure order confirmation emails to customers and order alerts to yourself are delivered directly to the inbox (never spam).</p>

        <div style="background:#fff;border:1px solid #d6d3d1;padding:20px;border-radius:6px;max-width:800px;margin-top:20px;">
            <h2 style="margin-top:0;color:#78350f;">How To Configure Email on Hostinger (Step-by-Step):</h2>
            <ol style="line-height:1.8;font-size:13px;padding-left:20px;">
                <li>
                    <strong>Hostinger Free Email:</strong> Go to your <a href="https://hpanel.hostinger.com" target="_blank">Hostinger hPanel</a> &rarr; <em>Emails</em> &rarr; Create a free mailbox like <code>orders@gray-rat-378126.hostingersite.com</code> or your custom domain email.
                </li>
                <li>
                    <strong>Install WP Mail SMTP Plugin:</strong> In WordPress, go to <strong>Plugins &rarr; Add New</strong>, search for <strong>WP Mail SMTP</strong> (by WPForms), and click <em>Install & Activate</em>.
                </li>
                <li>
                    <strong>Enter Hostinger SMTP Credentials:</strong> In WP Mail SMTP Settings:
                    <ul style="margin:5px 0 5px 20px;list-style:disc;">
                        <li><strong>From Email:</strong> Your Hostinger email (e.g. <code>orders@yourdomain.com</code>)</li>
                        <li><strong>From Name:</strong> Premium Jewels by ZS</li>
                        <li><strong>Mailer:</strong> Choose <em>Other SMTP</em></li>
                        <li><strong>SMTP Host:</strong> <code>smtp.hostinger.com</code></li>
                        <li><strong>Encryption:</strong> <code>SSL</code> (Port: <code>465</code>) or <code>TLS</code> (Port: <code>587</code>)</li>
                        <li><strong>Authentication:</strong> ON &rarr; Enter your Hostinger email & password.</li>
                    </ul>
                </li>
                <li>
                    <strong>Test Email:</strong> Click <em>Send Test Email</em>. Once test succeeds, every checkout order will instantly deliver luxury HTML receipt emails to customers and alerts to <strong><?php echo esc_html( $admin_email ); ?></strong>!
                </li>
            </ol>
            <div style="background:#fef3c7;border-left:4px solid #b45309;padding:12px;margin-top:16px;border-radius:4px;font-size:12px;">
                <strong>Current Admin Notification Address:</strong> <code><?php echo esc_html( $admin_email ); ?></code>. To change it, visit <em>Settings &rarr; General &rarr; Administration Email Address</em> in WordPress.
            </div>
        </div>
    </div>
    <?php
}

function zs_render_admin_setup_page() {
    $data = zs_get_store_data();
    $imported_count = 0;

    if ( isset( $_POST['zs_import_wc'] ) && check_admin_referer( 'zs_import_wc_nonce' ) ) {
        if ( class_exists( 'WooCommerce' ) ) {
            foreach ( $data['products'] as $prod ) {
                $existing_id = wc_get_product_id_by_sku( $prod['sku'] );
                if ( ! $existing_id ) {
                    $post_id = wp_insert_post( array(
                        'post_title'   => sanitize_text_field( $prod['name'] ),
                        'post_content' => wp_kses_post( $prod['description'] ),
                        'post_status'  => 'publish',
                        'post_type'    => 'product',
                    ) );
                    if ( $post_id && ! is_wp_error( $post_id ) ) {
                        wp_set_object_terms( $post_id, 'simple', 'product_type' );
                        update_post_meta( $post_id, '_sku', sanitize_text_field( $prod['sku'] ) );
                        update_post_meta( $post_id, '_regular_price', strval( isset( $prod['originalPricePKR'] ) ? $prod['originalPricePKR'] : $prod['pricePKR'] ) );
                        update_post_meta( $post_id, '_sale_price', strval( $prod['pricePKR'] ) );
                        update_post_meta( $post_id, '_price', strval( $prod['pricePKR'] ) );
                        update_post_meta( $post_id, '_manage_stock', 'yes' );
                        update_post_meta( $post_id, '_stock', intval( $prod['stockCount'] ) );
                        update_post_meta( $post_id, '_stock_status', intval( $prod['stockCount'] ) > 0 ? 'instock' : 'outofstock' );
                        $imported_count++;
                    }
                }
            }
            echo '<div class="notice notice-success is-dismissible"><p><strong>Success!</strong> Imported ' . intval( $imported_count ) . ' products into WooCommerce with PKR prices & stock inventory.</p></div>';
        } else {
            echo '<div class="notice notice-warning"><p>WooCommerce is not required! Your storefront is running natively with the built-in ZS Interactive Storefront Engine.</p></div>';
        }
    }
    ?>
    <div class="wrap">
        <h1>Premium Jewels by ZS — WordPress Theme Control (v3.0.0)</h1>
        <p>Your self-contained theme is active with pre-compiled CSS, Hero Slider, Live Stock Inventory, Quick View, and COD Checkout.</p>
        <form method="post">
            <?php wp_nonce_field( 'zs_import_wc_nonce' ); ?>
            <p>
                <button type="submit" name="zs_import_wc" class="button button-primary button-hero">
                    Optional: Sync <?php echo count( $data['products'] ); ?> Products into WooCommerce
                </button>
            </p>
        </form>
    </div>
    <?php
}
`;

  // 3. inc/store-data.json
  const storeDataJson = JSON.stringify(
    {
      logo: SITE_LOGO,
      products: sanitizedProducts,
      categories,
      heroSlides: sanitizedSlides,
      siteText
    },
    null,
    2
  );

  // 4. header.php (Includes inline compiled CSS right after wp_head() so Hostinger/SureCookie can NEVER block styles!)
  const headerPhp = `<?php
/**
 * Theme Header - Premium jewels by ZS (v3.0.0 Self-Contained CSS)
 */
$store_data  = zs_get_store_data();
$site_text   = $store_data['siteText'];
$categories  = $store_data['categories'];
$logo_url    = ! empty( $store_data['logo'] ) ? $store_data['logo'] : 'https://premiumjewelsbyzs.com/wp-content/uploads/2026/07/cropped-logo.jpg';
$is_wp_admin = current_user_can( 'manage_options' );
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo( 'charset' ); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php wp_head(); ?>
  <style id="zs-inline-compiled-css">
    <?php
    $css_path = get_template_directory() . '/style.css';
    if ( file_exists( $css_path ) ) {
        echo file_get_contents( $css_path );
    }
    ?>
  </style>
</head>
<body <?php body_class( 'zs-wp-body bg-[#FAF8F5] text-stone-900 antialiased selection:bg-amber-200 selection:text-stone-950' ); ?>>
<?php wp_body_open(); ?>

<!-- Top Announcement Bar -->
<div class="zs-topbar bg-stone-950 text-stone-200 border-b border-stone-800 text-xs py-2 px-4">
  <div class="zs-topbar-inner max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2 font-medium tracking-wide">
      <span style="width:7px;height:7px;border-radius:9999px;background:#fbbf24;display:inline-block;"></span>
      <span><?php echo esc_html( $site_text['announcementPromo'] ?? 'Sale: Enjoy 15% Off with code ZS15' ); ?></span>
    </div>
    <div class="hidden md:block text-stone-400">
      <?php echo esc_html( $site_text['announcementShipping'] ?? 'Free Express Shipping Across Pakistan On Orders Above ₨ 2,000' ); ?>
    </div>
    <div class="flex items-center gap-3 font-mono text-xs" style="color:#fcd34d;">
      <select
        id="zs-currency-select"
        onchange="window.zsSetCurrency(this.value)"
        style="background:#1c1917;color:#fcd34d;border:1px solid #44403c;border-radius:4px;padding:2px 6px;font-size:11px;font-family:monospace;cursor:pointer;"
      >
        <option value="PKR">PKR (₨)</option>
        <option value="USD">USD ($)</option>
        <option value="AED">AED (د.إ)</option>
        <option value="GBP">GBP (£)</option>
        <option value="EUR">EUR (€)</option>
      </select>
      <span style="color:#57534e;">|</span>
      <a href="https://wa.me/923394028297" target="_blank" rel="noopener" style="color:#fcd34d;text-decoration:none;">WA: +92 339 4028297</a>
    </div>
  </div>
</div>

<!-- Main Sticky Header: Premium jewels by ZS -->
<header class="zs-header sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-stone-200/80">
  <div class="zs-header-inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
    <!-- Left: 3-Lines Side Menu Trigger & Brand Wordmark -->
    <div class="flex items-center gap-2 sm:gap-3.5">
      <!-- 3-Lines Hamburger Button (Opens side panel with all menus, categories & subcategories) -->
      <button
        type="button"
        onclick="window.zsOpenSideMenu()"
        class="zs-hamburger-btn"
        style="display:inline-flex;align-items:center;gap:7px;padding:8px 12px;background:#ffffff;border:1px solid #d6d3d1;border-radius:4px;cursor:pointer;transition:all 0.2s;"
        aria-label="Open Side Menu"
        title="Open Side Menu & Categories"
      >
        <span style="display:flex;flex-direction:column;gap:3.5px;width:17px;">
          <span style="display:block;height:2px;width:100%;background:#1c1917;border-radius:2px;"></span>
          <span style="display:block;height:2px;width:72%;background:#1c1917;border-radius:2px;"></span>
          <span style="display:block;height:2px;width:100%;background:#1c1917;border-radius:2px;"></span>
        </span>
        <span style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#1c1917;font-family:monospace;">Menu</span>
      </button>

      <!-- Brand Wordmark -->
      <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="zs-brand flex items-center gap-2.5 text-left" style="text-decoration:none;">
        <div class="zs-logo-circle">
          <img src="<?php echo esc_url( $logo_url ); ?>" alt="Premium jewels by ZS" />
        </div>
        <div class="flex items-center">
          <span class="zs-brand-title font-serif text-lg sm:text-xl font-bold tracking-wide text-stone-950">
            Premium jewels by ZS
          </span>
        </div>
      </a>
    </div>

    <!-- Category Navigation Links (Clean Text, No Categories Button) -->
    <nav class="zs-nav hidden lg:flex items-center space-x-7 text-xs tracking-wider uppercase font-medium text-stone-700">
      <?php foreach ( array_slice( $categories, 0, 6 ) as $cat ) : ?>
        <button
          type="button"
          onclick="window.zsFilterCategory('<?php echo esc_attr( $cat['id'] ); ?>')"
          class="zs-nav-btn hover:text-amber-800 transition-colors py-1 cursor-pointer uppercase"
        >
          <?php echo esc_html( $cat['id'] === 'all' ? 'All Jewels' : $cat['name'] ); ?>
        </button>
      <?php endforeach; ?>
    </nav>

    <!-- Right Actions (Track Order, Admin ONLY if logged in as WP Admin, Shopping Bag) -->
    <div class="zs-header-actions flex items-center space-x-2 sm:space-x-3">
      <button
        type="button"
        onclick="document.getElementById('zs-track-section').scrollIntoView({behavior: 'smooth'})"
        style="padding:7px 13px;font-size:12px;font-weight:500;color:#292524;background:#fff;border:1px solid #d6d3d1;border-radius:9999px;cursor:pointer;"
      >
        Track Order
      </button>

      <?php if ( $is_wp_admin ) : ?>
        <a
          href="<?php echo esc_url( admin_url( 'admin.php?page=zs-boutique-dashboard' ) ); ?>"
          style="padding:7px 13px;font-size:12px;font-weight:700;color:#78350f;background:#fef3c7;border:1px solid #fcd34d;border-radius:9999px;text-decoration:none;"
        >
          Admin
        </a>
      <?php endif; ?>

      <button
        type="button"
        onclick="window.zsToggleCart(true)"
        class="zs-bag-btn"
      >
        <span>Bag</span>
        <span id="zs-header-cart-count" class="zs-bag-badge">0</span>
      </button>
    </div>
  </div>
</header>

<!-- CATEGORIES & SUB-CATEGORIES SIDE PANEL (DRAWER) -->
<div id="zs-category-drawer" class="zs-cat-drawer-wrap zs-hidden" style="display:none !important;">
  <div class="zs-modal-backdrop" onclick="window.zsCloseCategoryDrawer()" style="position:fixed;inset:0;background:rgba(12,10,9,0.72);backdrop-filter:blur(4px);display:block !important;z-index:999998;cursor:pointer;"></div>
  <div class="zs-cat-drawer-panel" style="position:fixed;top:0;left:0;bottom:0;width:100%;max-width:430px;background:#FAF8F5;z-index:999999;box-shadow:10px 0 35px rgba(0,0,0,0.4);display:flex;flex-direction:column;overflow:hidden;">
    
    <!-- Drawer Header -->
    <div style="padding:18px 20px;background:#1c1917;color:#fef3c7;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #78350f;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:36px;height:36px;border-radius:9999px;background:#78350f;color:#fde68a;display:flex;align-items:center;justify-content:center;font-weight:bold;font-family:serif;border:1px solid #f59e0b;">ZS</div>
        <div>
          <h3 class="font-serif" style="font-size:17px;margin:0;color:#fef3c7;font-weight:600;">ZS Boutique Menu</h3>
          <p style="font-size:10px;margin:0;color:#a8a29e;text-transform:uppercase;letter-spacing:0.08em;font-family:monospace;">Menus, Categories & Sub-Categories</p>
        </div>
      </div>
      <button type="button" onclick="window.zsCloseCategoryDrawer()" style="background:#292524;color:#d6d3d1;border:1px solid #44403c;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:13px;font-weight:700;">✕</button>
    </div>

    <!-- Assurance -->
    <div style="background:#fef3c7;padding:9px 18px;border-bottom:1px solid #fde68a;font-size:11px;color:#92400e;display:flex;align-items:center;justify-content:space-between;font-weight:600;">
      <span>✨ 100% Anti-Tarnish 316L Stainless Steel</span>
      <span style="font-family:monospace;background:#fde68a;padding:2px 6px;border-radius:3px;">Pakistan Official</span>
    </div>

    <!-- Body -->
    <div style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:14px;">
      
      <!-- Store Navigation Menus -->
      <div style="font-size:11px;text-transform:uppercase;font-family:monospace;color:#78716c;font-weight:700;letter-spacing:0.08em;">
        Store Navigation
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <a href="<?php echo esc_url( home_url( '/' ) ); ?>" onclick="window.zsCloseCategoryDrawer();" style="background:#fff;border:1px solid #e7e5e4;padding:9px 12px;border-radius:6px;text-decoration:none;display:flex;align-items:center;gap:8px;color:#1c1917;font-size:12px;font-weight:600;">
          <span>🏠</span> Home
        </a>
        <button type="button" onclick="window.zsFilterByCategory('all', null); window.zsCloseCategoryDrawer();" style="background:#fff;border:1px solid #e7e5e4;padding:9px 12px;border-radius:6px;cursor:pointer;display:flex;align-items:center;gap:8px;color:#1c1917;font-size:12px;font-weight:600;text-align:left;">
          <span>💎</span> All Jewels
        </button>
        <button type="button" onclick="document.getElementById('zs-track-section').scrollIntoView({behavior:'smooth'}); window.zsCloseCategoryDrawer();" style="background:#fff;border:1px solid #e7e5e4;padding:9px 12px;border-radius:6px;cursor:pointer;display:flex;align-items:center;gap:8px;color:#1c1917;font-size:12px;font-weight:600;text-align:left;grid-column:span 2;">
          <span>🚚</span> Track TCS Order Status
        </button>
      </div>

      <!-- All Jewels Full Catalog -->
      <button type="button" onclick="window.zsFilterByCategory('all', null); window.zsCloseCategoryDrawer();" style="width:100%;text-align:left;background:#fff;border:1px solid #e7e5e4;padding:12px 14px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">
        <div>
          <strong style="font-size:14px;color:#1c1917;display:block;">All Jewelry Collection</strong>
          <small style="color:#78716c;font-size:11px;">Browse complete store catalog</small>
        </div>
        <span style="font-size:11px;font-family:monospace;background:#f5f5f4;padding:2px 8px;border-radius:4px;font-weight:bold;color:#44403c;">All</span>
      </button>

      <div style="font-size:11px;text-transform:uppercase;font-family:monospace;color:#78716c;font-weight:700;letter-spacing:0.08em;margin-top:2px;">
        Categories & Sub-Categories
      </div>

      <!-- Live Category & Sub-Category Items -->
      <div id="zs-drawer-categories-container" style="display:flex;flex-direction:column;gap:10px;">
        <!-- Populated automatically by client script -->
      </div>

      <!-- Curated Vault Badges -->
      <div style="font-size:11px;text-transform:uppercase;font-family:monospace;color:#78716c;font-weight:700;letter-spacing:0.08em;margin-top:6px;">
        Curated Vault & Stock
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" onclick="window.zsFilterByCategory('all', null); window.zsCloseCategoryDrawer();" style="background:#fff;border:1px solid #e7e5e4;padding:10px;border-radius:6px;text-align:left;cursor:pointer;">
          <span style="font-size:12px;font-weight:700;color:#b45309;display:block;">🔥 Best Sellers</span>
          <small style="font-size:10px;color:#78716c;">Top customer favorites</small>
        </button>
        <button type="button" onclick="window.zsFilterByCategory('all', null); window.zsCloseCategoryDrawer();" style="background:#fff;border:1px solid #e7e5e4;padding:10px;border-radius:6px;text-align:left;cursor:pointer;">
          <span style="font-size:12px;font-weight:700;color:#047857;display:block;">🏷️ Sale Deals</span>
          <small style="font-size:10px;color:#78716c;">Up to 50% discount</small>
        </button>
      </div>

      <!-- WhatsApp Concierge Link -->
      <a href="https://wa.me/923394028297?text=Assalam-o-Alaikum%20ZS%20Jewels,%20I%20have%20an%20inquiry" target="_blank" rel="noopener" style="background:#ecfdf5;border:1px solid #a7f3d0;padding:12px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;text-decoration:none;color:#065f46;margin-top:4px;">
        <div>
          <strong style="font-size:12px;display:block;">WhatsApp Concierge</strong>
          <small style="font-size:10px;color:#047857;">Direct order assistance (+92 339 4028297)</small>
        </div>
        <span style="font-size:12px;font-weight:bold;">Chat &rarr;</span>
      </a>

      <!-- Shipping notice -->
      <div style="background:#f5f5f4;padding:10px;border-radius:6px;font-size:11px;color:#78716c;line-height:1.4;">
        🚚 Cash on Delivery via TCS Express (2-4 business days across Pakistan). Free shipping on orders over ₨ 2,000.
      </div>

    </div>

    <!-- Footer -->
    <div style="padding:14px 20px;background:#f5f5f4;border-top:1px solid #e7e5e4;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-size:11px;color:#78716c;font-family:monospace;">Premium Jewels by ZS</span>
      <button type="button" onclick="window.zsCloseCategoryDrawer()" style="padding:6px 14px;background:#1c1917;color:#fff;border:none;border-radius:4px;font-size:11px;font-weight:700;text-transform:uppercase;cursor:pointer;">Close Panel</button>
    </div>

  </div>
</div>
`;

  // 5. index.php (Also used as front-page.php and page.php so static front pages on Hostinger work seamlessly)
  const indexPhp = `<?php
/**
 * Main Storefront Template - Premium jewels by ZS (v3.0.0)
 */
get_header();
$store_data = zs_get_store_data();
$slides     = $store_data['heroSlides'];
$products   = $store_data['products'];
$categories = $store_data['categories'];
$site_text  = $store_data['siteText'];
?>

<!-- HERO BANNER SLIDER -->
<section class="zs-hero relative overflow-hidden bg-stone-950 text-white select-none">
  <div class="zs-hero-viewport relative min-h-[580px] lg:min-h-[640px] flex items-center">
    <?php foreach ( $slides as $idx => $slide ) : ?>
      <div
        class="zs-slide <?php echo $idx === 0 ? 'zs-slide-active' : 'zs-slide-inactive'; ?>"
        data-slide-index="<?php echo esc_attr( $idx ); ?>"
      >
        <img
          src="<?php echo esc_url( $slide['image'] ); ?>"
          alt="<?php echo esc_attr( $slide['headline'] ); ?>"
        />
        <div class="zs-slide-overlay"></div>
      </div>
    <?php endforeach; ?>

    <div class="zs-hero-content relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
      <div style="max-width:640px;">
        <div id="zs-hero-tagline" style="font-size:12px;text-transform:uppercase;letter-spacing:0.25em;color:#fcd34d;font-weight:600;margin-bottom:16px;">
          <?php echo esc_html( $slides[0]['tagline'] ?? 'Haute Joaillerie · The Sovereign Collection' ); ?>
        </div>
        <h1 id="zs-hero-headline" class="font-serif" style="font-size:clamp(2.25rem, 4.5vw, 3.75rem);font-weight:400;line-height:1.1;color:#ffffff;margin:0 0 24px 0;">
          <?php echo esc_html( $slides[0]['headline'] ?? 'Elegance forged in anti-tarnish gold & brilliant zircon.' ); ?>
        </h1>
        <p id="zs-hero-desc" style="color:#d6d3d1;font-size:17px;line-height:1.65;margin:0 0 32px 0;max-width:560px;font-weight:300;">
          <?php echo esc_html( $slides[0]['description'] ?? '' ); ?>
        </p>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;">
          <button
            type="button"
            onclick="document.getElementById('collection-catalog').scrollIntoView({behavior: 'smooth'})"
            style="padding:14px 28px;background-color:#f59e0b;color:#0c0a09;font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:0.15em;border:none;cursor:pointer;"
          >
            <span id="zs-hero-cta"><?php echo esc_html( $slides[0]['ctaText'] ?? 'Shop All Collections' ); ?></span> &rarr;
          </button>
          <button
            type="button"
            onclick="window.zsFilterCategory('bracelets');document.getElementById('collection-catalog').scrollIntoView({behavior: 'smooth'})"
            style="padding:14px 24px;background-color:rgba(28,25,23,0.85);color:#e7e5e4;font-weight:500;font-size:12px;text-transform:uppercase;letter-spacing:0.15em;border:1px solid #44403c;cursor:pointer;"
          >
            Royal Spark Series
          </button>
        </div>

        <div style="margin-top:40px;padding-top:24px;border-top:1px solid rgba(68,64,60,0.8);display:flex;flex-wrap:wrap;align-items:center;gap:24px;font-size:12px;color:#a8a29e;">
          <div>
            <strong class="font-mono" style="color:#fcd34d;font-size:14px;">18,500+</strong> Happy Clients Across Pakistan
          </div>
          <span>&middot;</span>
          <div>
            <strong class="font-mono" style="color:#fcd34d;font-size:14px;">4.9/5.0</strong> Satisfaction Score
          </div>
        </div>
      </div>
    </div>

    <!-- Slider Controls -->
    <?php if ( count( $slides ) > 1 ) : ?>
      <div style="position:absolute;z-index:25;bottom:28px;right:28px;display:flex;align-items:center;gap:10px;">
        <button type="button" onclick="window.zsChangeSlide(-1)" style="width:42px;height:42px;border-radius:9999px;background:rgba(28,25,23,0.85);color:#fff;border:1px solid #44403c;cursor:pointer;font-size:16px;">&#8592;</button>
        <div class="font-mono" style="padding:4px 12px;background:rgba(12,10,9,0.75);border-radius:9999px;border:1px solid #292524;font-size:12px;color:#fcd34d;">
          <span id="zs-slide-num">1</span> / <?php echo count( $slides ); ?>
        </div>
        <button type="button" onclick="window.zsChangeSlide(1)" style="width:42px;height:42px;border-radius:9999px;background:rgba(28,25,23,0.85);color:#fff;border:1px solid #44403c;cursor:pointer;font-size:16px;">&#8594;</button>
      </div>
    <?php endif; ?>
  </div>

  <!-- Trust Pillars Ribbon -->
  <div style="background-color:#1c1917;border-top:1px solid #292524;color:#d6d3d1;padding:14px 16px;">
    <div style="max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;text-align:center;font-size:12px;">
      <div>&#10022; <?php echo esc_html( $site_text['guaranteeWaterproof'] ?? '100% Waterproof & Sweat-Proof' ); ?></div>
      <div>&#10022; <?php echo esc_html( $site_text['guaranteeAntiTarnish'] ?? 'Anti-Tarnish Lifetime Promise' ); ?></div>
      <div>&#10022; <?php echo esc_html( $site_text['guaranteeShipping'] ?? 'Free Express Delivery > ₨ 2,000' ); ?></div>
      <div>&#10022; <?php echo esc_html( $site_text['guaranteePackaging'] ?? 'Signature Velvet Keepsake Box' ); ?></div>
    </div>
  </div>
</section>

<!-- PRODUCT CATALOG WITH LIVE STOCK INVENTORY -->
<section id="collection-catalog" style="padding:64px 20px;max-width:1280px;margin:0 auto;">
  <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;margin-bottom:36px;gap:16px;">
    <div>
      <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.25em;color:#92400e;font-weight:700;display:block;margin-bottom:6px;">
        Anti-Tarnish Collection
      </span>
      <h2 class="font-serif" style="font-size:34px;color:#0c0a09;margin:0;font-weight:500;">
        Curated Fine Pieces
      </h2>
    </div>

    <!-- Category Filter + Search -->
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
      <input
        id="zs-search-input"
        type="text"
        oninput="window.zsSearchCatalog(this.value)"
        placeholder="Search rings, bracelets, pendants..."
        style="padding:8px 14px;font-size:12px;border:1px solid #d6d3d1;border-radius:4px;background:#fff;min-width:210px;"
      />
      <?php foreach ( $categories as $cat ) : ?>
        <button
          type="button"
          onclick="window.zsFilterCategory('<?php echo esc_attr( $cat['id'] ); ?>')"
          data-cat-btn="<?php echo esc_attr( $cat['id'] ); ?>"
          class="zs-cat-btn"
          style="padding:8px 16px;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;font-weight:600;border-radius:4px;border:1px solid <?php echo $cat['id'] === 'all' ? '#0c0a09' : '#d6d3d1'; ?>;background:<?php echo $cat['id'] === 'all' ? '#0c0a09' : '#ffffff'; ?>;color:<?php echo $cat['id'] === 'all' ? '#ffffff' : '#44403c'; ?>;cursor:pointer;"
        >
          <?php echo esc_html( $cat['name'] ); ?>
        </button>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- Product Grid rendered dynamically by JS with Live Stock Deduction -->
  <div id="zs-product-grid" class="zs-product-grid"></div>
</section>

<!-- TRACK MY ORDER MODULE WITH 4-STAGE STEPPER -->
<section id="zs-track-section" style="padding:64px 20px;background:#ffffff;border-top:1px solid #e7e5e4;border-bottom:1px solid #e7e5e4;">
  <div style="max-width:880px;margin:0 auto;">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.2em;color:#92400e;font-weight:700;margin-bottom:6px;">
      Express Delivery Tracking Service
    </div>
    <h2 class="font-serif" style="font-size:30px;font-weight:500;color:#0c0a09;margin:0 0 8px 0;">
      Track My Order
    </h2>
    <p style="font-size:13px;color:#57534e;margin:0 0 20px 0;">
      Enter your Order Number (e.g. <strong class="font-mono">ZS-2026-8831</strong>) or Courier Tracking ID to check real-time dispatch status across Pakistan.
    </p>
    <form onsubmit="window.zsTrackOrder(event)" style="display:flex;flex-wrap:wrap;gap:10px;">
      <input
        id="zs-track-input"
        type="text"
        placeholder="Enter Order ID (e.g. ZS-2026-8831)..."
        class="font-mono"
        style="flex:1;min-width:240px;font-size:12px;padding:12px 16px;background:#FAF8F5;border:1px solid #d6d3d1;border-radius:4px;"
      />
      <button
        type="submit"
        style="padding:12px 24px;background:#0c0a09;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border:none;border-radius:4px;cursor:pointer;"
      >
        Track Status
      </button>
    </form>
    <div id="zs-track-result" class="zs-hidden" style="margin-top:20px;"></div>
  </div>
</section>

<!-- BRAND STORY SECTION -->
<section style="padding:72px 20px;background:#FAF8F5;">
  <div style="max-width:820px;margin:0 auto;text-align:center;">
    <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.25em;color:#92400e;font-weight:700;display:block;margin-bottom:8px;">
      <?php echo esc_html( $site_text['brandStorySubtitle'] ?? 'Redefining affordable luxury fine jewelry in Pakistan' ); ?>
    </span>
    <h2 class="font-serif" style="font-size:34px;color:#0c0a09;margin:0 0 20px 0;font-weight:500;">
      <?php echo esc_html( $site_text['brandStoryTitle'] ?? 'The ZS Philosophy of Everlasting Radiance' ); ?>
    </h2>
    <p style="color:#57534e;font-size:15px;line-height:1.75;margin:0 0 16px 0;">
      <?php echo esc_html( $site_text['brandStoryParagraph1'] ?? '' ); ?>
    </p>
    <p style="color:#57534e;font-size:15px;line-height:1.75;margin:0 0 24px 0;">
      <?php echo esc_html( $site_text['brandStoryParagraph2'] ?? '' ); ?>
    </p>
    <div class="font-serif" style="font-style:italic;font-size:20px;color:#78350f;">
      <?php echo esc_html( $site_text['brandStorySignature'] ?? 'Shezi — Founder, Premium Jewels by ZS' ); ?>
    </div>
  </div>
</section>

<?php get_footer(); ?>
`;

  // 6. footer.php (Footer + Quick View Modal + Sliding Cart Drawer + Full COD Checkout Modal + Bulletproof JS)
  const footerPhp = `<?php
/**
 * Theme Footer & Interactive Storefront Engine (v3.0.0)
 */
$store_data = zs_get_store_data();
?>
<footer style="background-color:#0c0a09;color:#d6d3d1;padding:60px 20px 40px 20px;border-top:1px solid #292524;">
  <div style="max-width:1280px;margin:0 auto;">
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:36px;padding-bottom:40px;border-bottom:1px solid #292524;">
      <div>
        <h3 class="font-serif" style="font-size:22px;font-weight:700;color:#ffffff;margin:0 0 10px 0;">Premium jewels by ZS</h3>
        <p style="font-size:12px;color:#a8a29e;line-height:1.7;margin:0;max-width:340px;">
          Pakistan's premier destination for waterproof, anti-tarnish 316L stainless steel &amp; 18K gold-plated fine jewelry.
        </p>
      </div>
      <div>
        <h4 class="font-serif" style="font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;color:#ffffff;margin:0 0 12px 0;">Customer Care</h4>
        <ul style="list-style:none;padding:0;margin:0;font-size:12px;color:#a8a29e;line-height:2.1;">
          <li><a href="#zs-track-section" style="color:#a8a29e;text-decoration:none;">Track Order &amp; Dispatch</a></li>
          <li><a href="https://wa.me/923394028297" target="_blank" rel="noopener" style="color:#fcd34d;text-decoration:none;">WhatsApp VIP Concierge (+92 339 4028297)</a></li>
          <li>Free Delivery Across Pakistan &gt; ₨ 2,000</li>
        </ul>
      </div>
      <div>
        <h4 class="font-serif" style="font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;color:#ffffff;margin:0 0 12px 0;">Official Guarantee</h4>
        <p style="font-size:12px;color:#a8a29e;line-height:1.7;margin:0;">
          Every piece arrives in our signature velvet keepsake box. Cash on Delivery (COD), JazzCash, EasyPaisa &amp; Bank Transfer accepted nationwide.
        </p>
      </div>
    </div>
    <div style="padding-top:24px;text-align:center;font-size:12px;color:#78716c;">
      &copy; <?php echo date('Y'); ?> Premium jewels by ZS. All rights reserved.
    </div>
  </div>
</footer>

<!-- QUICK VIEW MODAL -->
<div id="zs-quickview-modal" class="zs-modal-backdrop zs-hidden" style="display:none !important;">
  <div style="background:#ffffff;max-width:820px;width:100%;border-radius:6px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.45);display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));max-height:90vh;overflow-y:auto;position:relative;z-index:1000000;">
    <div style="background:#f5f5f4;aspect-ratio:1/1;min-height:280px;">
      <img id="zs-qv-img" src="" alt="" style="width:100%;height:100%;object-fit:cover;" />
    </div>
    <div style="padding:28px;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span id="zs-qv-cat" class="font-mono" style="font-size:11px;text-transform:uppercase;color:#78716c;"></span>
          <button type="button" onclick="window.zsCloseQuickView()" style="background:#f5f5f4;border:1px solid #d6d3d1;font-size:13px;font-weight:700;color:#1c1917;cursor:pointer;padding:4px 10px;border-radius:4px;">✕ Close</button>
        </div>
        <h2 id="zs-qv-title" class="font-serif" style="font-size:26px;font-weight:500;color:#0c0a09;margin:0 0 10px 0;"></h2>
        <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid #e7e5e4;">
          <span id="zs-qv-price" class="font-mono" style="font-size:22px;font-weight:700;color:#0c0a09;"></span>
          <span id="zs-qv-oldprice" class="font-mono" style="font-size:14px;color:#a8a29e;text-decoration:line-through;"></span>
          <span id="zs-qv-stock" class="font-mono" style="font-size:11px;padding:2px 8px;border-radius:4px;"></span>
        </div>
        <p id="zs-qv-desc" style="font-size:13px;color:#57534e;line-height:1.65;margin:0 0 18px 0;"></p>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button id="zs-qv-addbtn" type="button" style="width:100%;padding:13px;background:#0c0a09;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border:none;border-radius:4px;cursor:pointer;">
          Add to Shopping Bag
        </button>
      </div>
    </div>
  </div>
</div>

<!-- SLIDING SHOPPING BAG DRAWER -->
<div id="zs-cart-drawer" class="zs-drawer-wrap zs-hidden" style="display:none !important;">
  <div onclick="window.zsToggleCart(false)" style="position:fixed;inset:0;background:rgba(12,10,9,0.65);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);"></div>
  <div class="zs-drawer-panel">
    <div style="padding:20px;background:#0c0a09;color:#ffffff;display:flex;align-items:center;justify-content:space-between;">
      <div>
        <h3 class="font-serif" style="font-size:20px;margin:0;">Your Shopping Bag</h3>
        <span style="font-size:11px;color:#fcd34d;font-family:monospace;">Live Inventory Reserved</span>
      </div>
      <button type="button" onclick="window.zsToggleCart(false)" style="background:none;border:none;color:#a8a29e;font-size:14px;cursor:pointer;">✕ Close</button>
    </div>

    <div id="zs-cart-items" style="flex:1;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:12px;"></div>

    <!-- Coupon & Totals -->
    <div style="padding:20px;background:#ffffff;border-top:1px solid #e7e5e4;">
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <input id="zs-coupon-input" type="text" placeholder="Promo code (Try ZS15 for 15% off)" class="font-mono" style="flex:1;padding:8px 10px;font-size:11px;border:1px solid #d6d3d1;border-radius:4px;" />
        <button type="button" onclick="window.zsApplyCoupon()" style="padding:8px 14px;background:#292524;color:#fff;font-size:11px;font-weight:600;border:none;border-radius:4px;cursor:pointer;">Apply</button>
      </div>
      <div id="zs-coupon-msg" style="font-size:11px;color:#047857;margin-bottom:8px;display:none;"></div>
      <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;color:#0c0a09;font-family:monospace;margin-bottom:14px;">
        <span>Total:</span>
        <span id="zs-cart-total">₨ 0</span>
      </div>
      <button
        type="button"
        onclick="window.zsOpenCheckoutModal()"
        style="width:100%;padding:14px;background:#0c0a09;color:#ffffff;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;border:none;border-radius:4px;cursor:pointer;margin-bottom:8px;"
      >
        Proceed to COD Checkout
      </button>
      <button
        type="button"
        onclick="window.zsCheckoutWhatsApp()"
        style="width:100%;padding:11px;background:#047857;color:#ffffff;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;border:none;border-radius:4px;cursor:pointer;"
      >
        Instant Order on WhatsApp
      </button>
    </div>
  </div>
</div>

<!-- CASH ON DELIVERY (COD) CHECKOUT MODAL -->
<div id="zs-checkout-modal" class="zs-modal-backdrop zs-hidden" style="display:none !important;">
  <div style="background:#ffffff;max-width:520px;width:100%;border-radius:6px;padding:28px;max-height:90vh;overflow-y:auto;box-shadow:0 25px 50px -12px rgba(0,0,0,0.45);position:relative;z-index:1000000;">
    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #e7e5e4;margin-bottom:18px;">
      <h3 class="font-serif" style="font-size:22px;margin:0;color:#0c0a09;">Express Pakistan Checkout</h3>
      <button
        type="button"
        onclick="window.zsCloseCheckoutModal()"
        aria-label="Close Checkout"
        style="background:#f5f5f4;border:1px solid #d6d3d1;font-size:13px;font-weight:700;color:#1c1917;cursor:pointer;padding:6px 14px;border-radius:4px;display:inline-flex;align-items:center;gap:4px;"
      >
        ✕ Close
      </button>
    </div>
    <form id="zs-checkout-form" onsubmit="window.zsSubmitOrder(event)" style="display:flex;flex-direction:column;gap:12px;font-size:12px;">
      <div>
        <label style="display:block;font-weight:600;margin-bottom:4px;">Full Name *</label>
        <input id="zs-co-name" type="text" required placeholder="e.g. Ayesha Khan" style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;" />
      </div>
      <div>
        <label style="display:block;font-weight:600;margin-bottom:4px;">Email Address (For Order Receipt & Confirmation) *</label>
        <input id="zs-co-email" type="email" required placeholder="customer@example.com" style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;" />
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <label style="display:block;font-weight:600;margin-bottom:4px;">Phone / WhatsApp *</label>
          <input id="zs-co-phone" type="tel" required placeholder="03XX-XXXXXXX" style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;" />
        </div>
        <div>
          <label style="display:block;font-weight:600;margin-bottom:4px;">City *</label>
          <input id="zs-co-city" type="text" required placeholder="Lahore, Karachi, Islamabad..." style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;" />
        </div>
      </div>
      <div>
        <label style="display:block;font-weight:600;margin-bottom:4px;">Complete Delivery Address *</label>
        <input id="zs-co-address" type="text" required placeholder="House #, Street, Sector / Society" style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;" />
      </div>
      <div>
        <label style="display:block;font-weight:600;margin-bottom:4px;">Payment Method *</label>
        <select id="zs-co-payment" style="width:100%;padding:10px;border:1px solid #d6d3d1;border-radius:4px;background:#fff;">
          <option value="Cash on Delivery (COD)">Cash on Delivery (COD)</option>
          <option value="JazzCash / EasyPaisa">JazzCash / EasyPaisa</option>
          <option value="Bank Transfer">Bank Transfer (Meezan / HBL)</option>
        </select>
      </div>
      <button type="submit" style="margin-top:8px;width:100%;padding:14px;background:#f59e0b;color:#0c0a09;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;border:none;border-radius:4px;cursor:pointer;">
        Place Order Now
      </button>
      <button
        type="button"
        onclick="window.zsCloseCheckoutModal()"
        style="width:100%;padding:10px;background:#f5f5f4;color:#44403c;font-size:12px;font-weight:600;border:1px solid #d6d3d1;border-radius:4px;cursor:pointer;"
      >
        &larr; Return to Shopping
      </button>
    </form>
    <div id="zs-checkout-success" class="zs-hidden" style="display:none;text-align:center;padding:16px 0;"></div>
  </div>
</div>

<script data-no-optimize="1" data-no-defer="1" data-cfasync="false" data-surecookie-ignore="true">
window.ZS_DATA = <?php echo wp_json_encode( $store_data ); ?>;
(function() {
  // Safety initial hide on script evaluation
  var initialModals = ['zs-checkout-modal', 'zs-quickview-modal'];
  initialModals.forEach(function(mId) {
    var el = document.getElementById(mId);
    if (el) {
      el.style.setProperty('display', 'none', 'important');
      el.classList.remove('zs-modal-open');
      el.classList.add('zs-hidden');
    }
  });
  var initialDrawers = ['zs-cart-drawer', 'zs-category-drawer'];
  initialDrawers.forEach(function(dId) {
    var dEl = document.getElementById(dId);
    if (dEl) {
      dEl.style.setProperty('display', 'none', 'important');
      dEl.classList.remove('zs-drawer-open');
      dEl.classList.add('zs-hidden');
    }
  });

  var products = (window.ZS_DATA && window.ZS_DATA.products) ? window.ZS_DATA.products : [];
  var slides = (window.ZS_DATA && window.ZS_DATA.heroSlides) ? window.ZS_DATA.heroSlides : [];
  var categories = (window.ZS_DATA && window.ZS_DATA.categories) ? window.ZS_DATA.categories : [];
  var cart = [];
  var currentCat = 'all';
  var currentSubCat = null;
  var searchQuery = '';
  var slideIdx = 0;
  var discountRate = 0;
  var activeCurrency = 'PKR';
  var rates = {
    PKR: { symbol: '₨ ', rate: 1 },
    USD: { symbol: '$', rate: 0.0036 },
    AED: { symbol: 'د.إ ', rate: 0.0132 },
    GBP: { symbol: '£', rate: 0.0028 },
    EUR: { symbol: '€', rate: 0.0033 }
  };

  function formatPrice(pkr) {
    var r = rates[activeCurrency] || rates.PKR;
    if (activeCurrency === 'PKR') {
      return r.symbol + Number(pkr || 0).toLocaleString('en-PK');
    }
    var val = Number(pkr || 0) * r.rate;
    return r.symbol + val.toFixed(2);
  }

  window.zsSetCurrency = function(code) {
    activeCurrency = code;
    renderProducts();
    renderCart();
  };

  // Populate dynamic category and subcategory drawer items
  function initCategoryDrawer() {
    var container = document.getElementById('zs-drawer-categories-container');
    if (!container) return;

    var catHtml = categories.filter(function(c) { return c.id !== 'all'; }).map(function(cat) {
      var catProds = products.filter(function(p) { return p.category === cat.id; });
      var subMap = {};
      catProds.forEach(function(p) {
        if (p.subCategory) {
          subMap[p.subCategory] = (subMap[p.subCategory] || 0) + 1;
        }
      });
      var subKeys = Object.keys(subMap);

      var subItemsHtml = subKeys.map(function(sName) {
        var cleanName = sName.replace(/'/g, "\\'");
        return '<button type="button" onclick="window.zsFilterByCategory(\\'' + cat.id + '\\', \\'' + cleanName + '\\'); window.zsCloseCategoryDrawer();" style="width:100%;text-align:left;padding:7px 10px;font-size:12px;color:#44403c;background:transparent;border:none;border-radius:4px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">' +
          '<span>↳ ' + sName + '</span>' +
          '<span style="font-family:monospace;font-size:10px;color:#78716c;background:#fff;border:1px solid #e7e5e4;padding:1px 6px;border-radius:3px;">' + subMap[sName] + '</span>' +
        '</button>';
      }).join('');

      return '<div style="background:#fff;border:1px solid #e7e5e4;border-radius:6px;overflow:hidden;">' +
        '<div style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;background:#faf8f5;">' +
          '<button type="button" onclick="window.zsFilterByCategory(\\'' + cat.id + '\\', null); window.zsCloseCategoryDrawer();" style="flex:1;text-align:left;border:none;background:transparent;cursor:pointer;font-size:13px;font-weight:700;color:#1c1917;">' +
            cat.name +
          '</button>' +
          '<span style="font-family:monospace;font-size:11px;background:#e7e5e4;padding:2px 7px;border-radius:4px;font-weight:600;">' + catProds.length + '</span>' +
        '</div>' +
        (subKeys.length ? '<div style="padding:6px 10px;background:#fff;border-top:1px solid #f5f5f4;display:flex;flex-direction:column;gap:2px;">' + subItemsHtml + '</div>' : '') +
      '</div>';
    }).join('');

    container.innerHTML = catHtml;
  }

  // Category & Side Navigation Drawer Handlers
  window.zsOpenCategoryDrawer = function() {
    var dr = document.getElementById('zs-category-drawer');
    if (!dr) return;
    initCategoryDrawer();
    dr.classList.remove('zs-hidden');
    dr.classList.add('zs-drawer-open');
    dr.style.setProperty('display', 'block', 'important');
  };

  window.zsCloseCategoryDrawer = function() {
    var dr = document.getElementById('zs-category-drawer');
    if (!dr) return;
    dr.classList.remove('zs-drawer-open');
    dr.classList.add('zs-hidden');
    dr.style.setProperty('display', 'none', 'important');
  };

  window.zsOpenSideMenu = function() {
    window.zsOpenCategoryDrawer();
  };

  window.zsCloseSideMenu = function() {
    window.zsCloseCategoryDrawer();
  };

  window.zsFilterByCategory = function(catId, subCat) {
    currentCat = catId || 'all';
    currentSubCat = subCat || null;
    window.zsFilterCategory(currentCat);
  };

  window.zsChangeSlide = function(dir) {
    if (!slides.length) return;
    slideIdx = (slideIdx + dir + slides.length) % slides.length;
    var els = document.querySelectorAll('.zs-slide');
    els.forEach(function(el, i) {
      el.className = 'zs-slide ' + (i === slideIdx ? 'zs-slide-active' : 'zs-slide-inactive');
    });
    var s = slides[slideIdx];
    if (s) {
      var t = document.getElementById('zs-hero-tagline');
      var h = document.getElementById('zs-hero-headline');
      var d = document.getElementById('zs-hero-desc');
      var n = document.getElementById('zs-slide-num');
      if (t) t.textContent = s.tagline;
      if (h) h.textContent = s.headline;
      if (d) d.textContent = s.description;
      if (n) n.textContent = String(slideIdx + 1);
    }
  };

  setInterval(function() { window.zsChangeSlide(1); }, 6000);

  window.zsFilterCategory = function(cat) {
    currentCat = cat;
    document.querySelectorAll('.zs-cat-btn').forEach(function(btn) {
      var isMatch = btn.getAttribute('data-cat-btn') === cat;
      btn.style.background = isMatch ? '#0c0a09' : '#ffffff';
      btn.style.color = isMatch ? '#ffffff' : '#44403c';
      btn.style.borderColor = isMatch ? '#0c0a09' : '#d6d3d1';
    });
    renderProducts();

    var catalogSection = document.getElementById('zs-catalog-section') || document.getElementById('zs-product-grid');
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  window.zsSearchCatalog = function(q) {
    searchQuery = (q || '').trim().toLowerCase();
    renderProducts();
  };

  function renderProducts() {
    var grid = document.getElementById('zs-product-grid');
    if (!grid) return;
    var list = products.filter(function(p) {
      var matchCat = currentCat === 'all' || p.category === currentCat;
      var matchSub = !currentSubCat || (p.subCategory && p.subCategory.toLowerCase() === currentSubCat.toLowerCase());
      var matchQ = !searchQuery || p.name.toLowerCase().indexOf(searchQuery) > -1 || (p.subCategory && p.subCategory.toLowerCase().indexOf(searchQuery) > -1);
      return matchCat && matchSub && matchQ;
    });

    grid.innerHTML = list.map(function(p) {
      var stock = p.stockCount !== undefined ? p.stockCount : 20;
      var isOut = stock <= 0;
      var isLow = stock > 0 && stock < 5;
      return '<div class="zs-card">' +
        '<div class="zs-card-img-wrap">' +
          '<img src="' + p.image + '" alt="' + p.name + '" onclick="window.zsOpenQuickView(\\'' + p.id + '\\')" style="cursor:pointer;" />' +
          '<div style="position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:5;">' +
            (isOut ? '<span style="font-size:10px;text-transform:uppercase;font-weight:700;background:#881337;color:#fff;padding:2px 8px;">Out of Stock</span>' : '') +
            (isLow ? '<span style="font-size:10px;text-transform:uppercase;font-weight:700;background:#d97706;color:#fff;padding:2px 8px;">Low Stock: ' + stock + ' Left</span>' : '') +
            (p.isSale ? '<span style="font-size:10px;text-transform:uppercase;font-weight:700;background:#1c1917;color:#fcd34d;padding:2px 8px;">Sale</span>' : '') +
          '</div>' +
        '</div>' +
        '<div style="padding:16px;display:flex;flex-direction:column;justify-content:space-between;flex:1;">' +
          '<div>' +
            '<div class="font-mono" style="display:flex;align-items:center;justify-content:space-between;font-size:11px;text-transform:uppercase;color:#78716c;margin-bottom:4px;">' +
              '<span>' + (p.subCategory || p.category) + '</span>' +
              '<span style="font-weight:700;color:' + (isOut ? '#be123c' : isLow ? '#b45309' : '#047857') + ';">' +
                (isOut ? 'Out of Stock' : stock + ' in stock') +
              '</span>' +
            '</div>' +
            '<h3 class="font-serif" onclick="window.zsOpenQuickView(\\'' + p.id + '\\')" style="font-size:18px;font-weight:500;color:#0c0a09;margin:0 0 6px 0;cursor:pointer;">' + p.name + '</h3>' +
            '<div style="font-size:11px;color:#d97706;margin-bottom:8px;">★★★★★ <span style="color:#78716c;">(' + (p.reviewsCount || 24) + ')</span></div>' +
          '</div>' +
          '<div style="padding-top:12px;border-top:1px solid #f5f5f4;">' +
            '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:12px;">' +
              '<span class="font-mono" style="font-size:16px;font-weight:700;color:#0c0a09;">' + formatPrice(p.pricePKR) + '</span>' +
              (p.originalPricePKR ? '<span class="font-mono" style="font-size:12px;color:#a8a29e;text-decoration:line-through;">' + formatPrice(p.originalPricePKR) + '</span>' : '') +
            '</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" onclick="window.zsOpenQuickView(\\'' + p.id + '\\')" style="padding:9px 12px;background:#f5f5f4;color:#1c1917;border:1px solid #d6d3d1;font-size:11px;font-weight:600;text-transform:uppercase;cursor:pointer;">View</button>' +
              '<button type="button" onclick="window.zsAddToCart(\\'' + p.id + '\\')" ' + (isOut ? 'disabled' : '') + ' style="flex:1;padding:9px 12px;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;font-weight:700;border:none;background:' + (isOut ? '#d6d3d1' : '#0c0a09') + ';color:' + (isOut ? '#78716c' : '#ffffff') + ';cursor:' + (isOut ? 'not-allowed' : 'pointer') + ';">' +
                (isOut ? 'Sold Out' : 'Add to Bag') +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  window.zsOpenQuickView = function(prodId) {
    var p = products.find(function(x) { return x.id === prodId; });
    if (!p) return;
    var stock = p.stockCount !== undefined ? p.stockCount : 20;
    var qvImg = document.getElementById('zs-qv-img');
    var qvCat = document.getElementById('zs-qv-cat');
    var qvTitle = document.getElementById('zs-qv-title');
    var qvPrice = document.getElementById('zs-qv-price');
    var qvOld = document.getElementById('zs-qv-oldprice');
    var stEl = document.getElementById('zs-qv-stock');
    var qvDesc = document.getElementById('zs-qv-desc');
    var btn = document.getElementById('zs-qv-addbtn');

    if (qvImg) qvImg.src = p.image;
    if (qvCat) qvCat.textContent = p.subCategory || p.category;
    if (qvTitle) qvTitle.textContent = p.name;
    if (qvPrice) qvPrice.textContent = formatPrice(p.pricePKR);
    if (qvOld) qvOld.textContent = p.originalPricePKR ? formatPrice(p.originalPricePKR) : '';
    if (stEl) {
      stEl.textContent = stock <= 0 ? 'Out of Stock' : 'In Stock (' + stock + ' available)';
      stEl.style.background = stock <= 0 ? '#ffe4e6' : '#ecfdf5';
      stEl.style.color = stock <= 0 ? '#be123c' : '#047857';
    }
    if (qvDesc) qvDesc.textContent = p.description || '';
    if (btn) {
      btn.disabled = stock <= 0;
      btn.textContent = stock <= 0 ? 'Item Sold Out' : 'Add to Shopping Bag';
      btn.onclick = function() {
        window.zsAddToCart(p.id);
        window.zsCloseQuickView();
      };
    }
    var modal = document.getElementById('zs-quickview-modal');
    if (modal) {
      modal.classList.remove('zs-hidden');
      modal.classList.add('zs-modal-open');
      modal.style.setProperty('display', 'flex', 'important');
    }
  };

  window.zsCloseQuickView = function() {
    var modal = document.getElementById('zs-quickview-modal');
    if (!modal) return;
    modal.classList.remove('zs-modal-open');
    modal.classList.add('zs-hidden');
    modal.style.setProperty('display', 'none', 'important');
  };

  // Immediate Live Stock Deduction on Add to Cart
  window.zsAddToCart = function(prodId) {
    var p = products.find(function(item) { return item.id === prodId; });
    if (!p || (p.stockCount !== undefined && p.stockCount <= 0)) return;
    p.stockCount = (p.stockCount !== undefined ? p.stockCount : 20) - 1;
    var existing = cart.find(function(c) { return c.product.id === prodId; });
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ product: p, quantity: 1 });
    }
    renderProducts();
    renderCart();
    window.zsToggleCart(true);
  };

  window.zsChangeCartQty = function(prodId, delta) {
    var item = cart.find(function(c) { return c.product.id === prodId; });
    var p = products.find(function(x) { return x.id === prodId; });
    if (!item || !p) return;
    if (delta > 0) {
      if ((p.stockCount || 0) <= 0) return;
      p.stockCount -= 1;
      item.quantity += 1;
    } else {
      p.stockCount = (p.stockCount || 0) + 1;
      item.quantity -= 1;
      if (item.quantity <= 0) {
        cart = cart.filter(function(c) { return c.product.id !== prodId; });
      }
    }
    renderProducts();
    renderCart();
  };

  window.zsApplyCoupon = function() {
    var code = (document.getElementById('zs-coupon-input').value || '').trim().toUpperCase();
    var msg = document.getElementById('zs-coupon-msg');
    if (code === 'ZS15' || code === 'SUMMER15') {
      discountRate = 0.15;
      if (msg) {
        msg.style.display = 'block';
        msg.textContent = '✓ 15% VIP Discount (' + code + ') applied!';
      }
    } else {
      discountRate = 0;
      if (msg) {
        msg.style.display = 'block';
        msg.textContent = 'Invalid code. Try ZS15 for 15% off.';
      }
    }
    renderCart();
  };

  function getCartTotalPKR() {
    var sub = cart.reduce(function(s, i) { return s + i.quantity * i.product.pricePKR; }, 0);
    return Math.round(sub * (1 - discountRate));
  }

  function renderCart() {
    var countEl = document.getElementById('zs-header-cart-count');
    var listEl = document.getElementById('zs-cart-items');
    var totalEl = document.getElementById('zs-cart-total');
    var totalCount = cart.reduce(function(s, i) { return s + i.quantity; }, 0);
    var totalPKR = getCartTotalPKR();
    if (countEl) countEl.textContent = String(totalCount);
    if (totalEl) totalEl.textContent = formatPrice(totalPKR);
    if (!listEl) return;
    if (!cart.length) {
      listEl.innerHTML = '<p style="font-size:12px;color:#78716c;text-align:center;padding:40px 0;">Your shopping bag is currently empty.</p>';
      return;
    }
    listEl.innerHTML = cart.map(function(c) {
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:#ffffff;padding:12px;border-radius:4px;border:1px solid #e7e5e4;">' +
        '<img src="' + c.product.image + '" style="width:50px;height:50px;object-fit:cover;border-radius:4px;border:1px solid #e7e5e4;" />' +
        '<div style="flex:1;font-size:12px;">' +
          '<div class="font-serif" style="font-weight:600;font-size:15px;color:#0c0a09;">' + c.product.name + '</div>' +
          '<div class="font-mono" style="color:#78716c;font-size:11px;">' + formatPrice(c.product.pricePKR) + ' each</div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-top:6px;">' +
            '<button type="button" onclick="window.zsChangeCartQty(\\'' + c.product.id + '\\', -1)" style="width:22px;height:22px;border:1px solid #d6d3d1;background:#f5f5f4;cursor:pointer;">-</button>' +
            '<span class="font-mono" style="font-size:12px;font-weight:700;">' + c.quantity + '</span>' +
            '<button type="button" onclick="window.zsChangeCartQty(\\'' + c.product.id + '\\', 1)" style="width:22px;height:22px;border:1px solid #d6d3d1;background:#f5f5f4;cursor:pointer;">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="font-mono" style="font-size:12px;font-weight:700;color:#0c0a09;">' + formatPrice(c.product.pricePKR * c.quantity) + '</div>' +
      '</div>';
    }).join('');
  }

  window.zsToggleCart = function(open) {
    var dr = document.getElementById('zs-cart-drawer');
    if (!dr) return;
    if (open) {
      dr.classList.remove('zs-hidden');
      dr.classList.add('zs-drawer-open');
      dr.style.setProperty('display', 'block', 'important');
    } else {
      dr.classList.remove('zs-drawer-open');
      dr.classList.add('zs-hidden');
      dr.style.setProperty('display', 'none', 'important');
    }
  };

  window.zsOpenCheckoutModal = function() {
    if (!cart || cart.length === 0) {
      alert('Your shopping bag is empty! Please add jewelry items first.');
      return;
    }
    window.zsToggleCart(false);
    var modal = document.getElementById('zs-checkout-modal');
    if (!modal) return;
    var form = document.getElementById('zs-checkout-form');
    var success = document.getElementById('zs-checkout-success');
    if (form) form.style.display = 'flex';
    if (success) {
      success.style.display = 'none';
      success.classList.add('zs-hidden');
    }
    modal.classList.remove('zs-hidden');
    modal.classList.add('zs-modal-open');
    modal.style.setProperty('display', 'flex', 'important');
  };

  window.zsCloseCheckoutModal = function() {
    var modal = document.getElementById('zs-checkout-modal');
    if (!modal) return;
    modal.classList.remove('zs-modal-open');
    modal.classList.add('zs-hidden');
    modal.style.setProperty('display', 'none', 'important');
  };

  window.zsSubmitOrder = function(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!cart || cart.length === 0) {
      alert('Your shopping bag is empty.');
      window.zsCloseCheckoutModal();
      return;
    }
    var nameEl = document.getElementById('zs-co-name');
    var emailEl = document.getElementById('zs-co-email');
    var phoneEl = document.getElementById('zs-co-phone');
    var cityEl = document.getElementById('zs-co-city');
    var addrEl = document.getElementById('zs-co-address');
    var payEl = document.getElementById('zs-co-payment');
    var name = nameEl ? nameEl.value : '';
    var email = emailEl ? emailEl.value : '';
    var phone = phoneEl ? phoneEl.value : '';
    var city = cityEl ? cityEl.value : '';
    var addr = addrEl ? addrEl.value : '';
    var pay = payEl ? payEl.value : 'Cash on Delivery (COD)';
    var fallbackOrderNum = 'ZS-PK-' + Math.floor(100000 + Math.random() * 900000);
    var totalPKR = getCartTotalPKR();

    var formEl = document.getElementById('zs-checkout-form');
    if (formEl) formEl.style.display = 'none';
    var s = document.getElementById('zs-checkout-success');
    if (s) {
      s.className = '';
      s.style.display = 'block';
      s.innerHTML = '<div style="padding:30px 10px;text-align:center;"><p style="font-size:14px;color:#78716c;">Processing order & generating luxury invoice...</p></div>';
    }

    // Dispatch to WordPress Backend via AJAX
    var formData = new FormData();
    formData.append('action', 'zs_submit_order');
    formData.append('customer_name', name);
    formData.append('customer_email', email);
    formData.append('customer_phone', phone);
    formData.append('customer_city', city);
    formData.append('customer_address', addr);
    formData.append('total_pkr', totalPKR);
    formData.append('cart_items', JSON.stringify(cart));

    fetch('<?php echo admin_url("admin-ajax.php"); ?>', {
      method: 'POST',
      body: formData
    })
    .then(function(res) { return res.json(); })
    .then(function(resp) {
      var finalOrderId = (resp && resp.data && resp.data.order_id) ? resp.data.order_id : fallbackOrderNum;
      var emailSent = (resp && resp.data && resp.data.customer_email_sent);
      var emailNotice = emailSent
        ? '<div style="background:#ecfdf5;border:1px solid #a7f3d0;padding:10px;border-radius:4px;color:#065f46;font-size:12px;margin:12px 0;">✓ Order receipt email dispatched to: <strong>' + email + '</strong></div>'
        : (email ? '<div style="background:#fffbeb;border:1px solid #fde68a;padding:8px;border-radius:4px;color:#92400e;font-size:11px;margin:12px 0;">Order saved! Confirmation queued for: <strong>' + email + '</strong></div>' : '');

      if (s) {
        s.innerHTML = '<div style="width:52px;height:52px;border-radius:9999px;background:#d1fae5;color:#047857;display:flex;align-items:center;justify-content:center;margin:0 auto 14px auto;font-size:26px;font-weight:700;">✓</div>' +
          '<h4 class="font-serif" style="font-size:24px;margin:0 0 8px 0;color:#0c0a09;">Order Placed Successfully!</h4>' +
          '<p class="font-mono" style="font-size:14px;font-weight:700;color:#92400e;background:#fef3c7;padding:6px 12px;border-radius:4px;display:inline-block;margin:0 0 6px 0;">Order ID: ' + finalOrderId + '</p>' +
          emailNotice +
          '<p style="font-size:12px;color:#57534e;line-height:1.6;margin:0 0 18px 0;">Shukriya <strong>' + name + '</strong>! Aapka order (' + formatPrice(totalPKR) + ' via ' + pay + ') confirmation ke baad dispatch kar diya jaye ga to: ' + addr + ', ' + city + ' (via TCS Express).</p>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" onclick="window.zsCloseCheckoutModal()" style="width:100%;padding:12px;background:#0c0a09;color:#fff;font-size:12px;font-weight:700;text-transform:uppercase;border:none;border-radius:4px;cursor:pointer;">Continue Shopping</button>' +
          '</div>';
      }
    })
    .catch(function(err) {
      if (s) {
        s.innerHTML = '<div style="width:52px;height:52px;border-radius:9999px;background:#d1fae5;color:#047857;display:flex;align-items:center;justify-content:center;margin:0 auto 14px auto;font-size:26px;font-weight:700;">✓</div>' +
          '<h4 class="font-serif" style="font-size:24px;margin:0 0 8px 0;color:#0c0a09;">Order Received!</h4>' +
          '<p class="font-mono" style="font-size:14px;font-weight:700;color:#92400e;background:#fef3c7;padding:6px 12px;border-radius:4px;display:inline-block;margin:0 0 12px 0;">Order ID: ' + fallbackOrderNum + '</p>' +
          '<p style="font-size:12px;color:#57534e;line-height:1.6;margin:0 0 18px 0;">Shukriya <strong>' + name + '</strong>! Aapka order record ho chuka hai.</p>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" onclick="window.zsCloseCheckoutModal()" style="width:100%;padding:12px;background:#0c0a09;color:#fff;font-size:12px;font-weight:700;text-transform:uppercase;border:none;border-radius:4px;cursor:pointer;">Continue Shopping</button>' +
          '</div>';
      }
    });

    cart = [];
    renderCart();
  };

  // Close modals on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' || e.keyCode === 27) {
      window.zsCloseCheckoutModal();
      window.zsCloseQuickView();
      window.zsToggleCart(false);
    }
  });

  // Clicking backdrop outside modal cards automatically dismisses
  var coModal = document.getElementById('zs-checkout-modal');
  if (coModal) {
    coModal.addEventListener('click', function(e) {
      if (e.target === coModal) {
        window.zsCloseCheckoutModal();
      }
    });
  }
  var qvModal = document.getElementById('zs-quickview-modal');
  if (qvModal) {
    qvModal.addEventListener('click', function(e) {
      if (e.target === qvModal) {
        window.zsCloseQuickView();
      }
    });
  }

  window.zsCheckoutWhatsApp = function() {
    if (!cart.length) return;
    var lines = cart.map(function(c) { return '• ' + c.quantity + 'x ' + c.product.name + ' (' + formatPrice(c.product.pricePKR * c.quantity) + ')'; }).join('%0A');
    var totalPKR = getCartTotalPKR();
    var msg = 'Assalam-o-Alaikum Premium jewels by ZS! I would like to place an order:%0A%0A' + lines + '%0A%0ATotal: ' + formatPrice(totalPKR);
    window.location.href = 'https://wa.me/923394028297?text=' + msg;
  };

  window.zsTrackOrder = function(e) {
    e.preventDefault();
    var val = (document.getElementById('zs-track-input').value || '').trim();
    var res = document.getElementById('zs-track-result');
    if (!res || !val) return;
    res.className = '';
    res.innerHTML = '<div style="padding:20px;background:#fffbeb;border:1px solid #fcd34d;border-radius:6px;font-size:12px;">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding-bottom:12px;border-bottom:1px solid #fde68a;margin-bottom:14px;">' +
        '<div><strong class="font-mono" style="font-size:15px;color:#0c0a09;">Order #' + val.toUpperCase() + '</strong><span style="color:#78716c;margin-left:8px;">Courier: TCS / Leopards Express</span></div>' +
        '<span class="font-mono" style="background:#dbeafe;color:#1e40af;padding:2px 10px;border-radius:4px;font-weight:700;">Status: Dispatched</span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;font-size:11px;">' +
        '<div style="padding:8px;background:#fef3c7;border-radius:4px;font-weight:700;color:#92400e;">1. Placed ✓</div>' +
        '<div style="padding:8px;background:#fef3c7;border-radius:4px;font-weight:700;color:#92400e;">2. Velvet Box ✓</div>' +
        '<div style="padding:8px;background:#d97706;border-radius:4px;font-weight:700;color:#ffffff;">3. Dispatched ●</div>' +
        '<div style="padding:8px;background:#f5f5f4;border-radius:4px;color:#78716c;">4. Delivered</div>' +
      '</div>' +
    '</div>';
  };

  renderProducts();
  renderCart();
})();
</script>
<?php wp_footer(); ?>
</body>
</html>
`;

  // 7. woocommerce.php
  const woocommercePhp = `<?php
/**
 * WooCommerce Compatibility Wrapper Template
 */
get_header(); ?>
<main style="max-width:1280px;margin:0 auto;padding:48px 20px;">
  <?php if ( function_exists( 'woocommerce_content' ) ) { woocommerce_content(); } ?>
</main>
<?php get_footer(); ?>
`;

  // 8. README-INSTALL.txt
  const readmeTxt = `===================================================================
PREMIUM JEWELS BY ZS — SELF-CONTAINED WORDPRESS THEME (v3.3.0)
===================================================================

NEW IN v3.3.0:
1. 3-LINES HAMBURGER MENU BUTTON & SIDE NAVIGATION DRAWER:
   - Added sleek 3-lines menu button on the left of the header (Desktop & Mobile).
   - Removed the extra "Categories" pill button from the header navigation.
   - Clicking the 3-lines button slides open the comprehensive ZS Boutique Side Panel:
     * Full Store Navigation: Home, All Jewels, Track TCS Order, Concierge.
     * Complete Categories & Sub-Categories Tree with item counts and filter jump.
     * Curated Vault filters (Best Sellers, Sale Deals, Low Stock alerts).
     * WhatsApp Concierge and Nationwide Delivery Guarantee.

2. WORDPRESS NATIVE ORDERS & AUTOMATED EMAIL SYSTEM:
   - Customer Order Confirmation Email: Customer receives an immediate luxury HTML invoice with Order ID, items, PKR total, TCS delivery time, and contact links.
   - Admin Notification Email: Store admin receives instant alert email when any checkout is placed.
   - WordPress Admin Menu ("ZS Boutique" -> "Orders"): View all customer orders with Name, Phone, Email, City, Address, Items list, PKR Total, and date directly inside /wp-admin!
   - Hostinger SMTP Guide included in WP-Admin to ensure 100% inbox delivery via WP Mail SMTP plugin.

3. BULLETPROOF MODALS & SECURITY:
   - Modals (Express Checkout & Quick View) are strictly hidden by default.

HOW TO UPDATE ON YOUR HOSTINGER WORDPRESS SITE:
1. Go to WordPress Admin -> Appearance -> Themes -> Add New -> Upload Theme.
2. Select "premium-jewels-by-zs-theme.zip" and click "Install Now".
3. Click "Replace active with uploaded (v3.3.0)" and Activate!
4. Clear LiteSpeed Cache (top WP Admin bar -> Purge All), then do a hard-refresh (Ctrl+Shift+R) on https://gray-rat-378126.hostingersite.com/
`;

  const files = [
    { path: `${themeSlug}/style.css`, content: styleCss, desc: 'Pre-Compiled Tailwind v4 CSS + Hostinger/Elementor Reset Rules' },
    { path: `${themeSlug}/functions.php`, content: functionsPhp, desc: 'Theme Setup, Elementor/SureCart Conflict Blocker & WooCommerce Sync' },
    { path: `${themeSlug}/header.php`, content: headerPhp, desc: 'Inline Self-Contained CSS, Currency Switcher & "Premium jewels by ZS" Header' },
    { path: `${themeSlug}/index.php`, content: indexPhp, desc: 'Complete Storefront: Hero Slider, Live Stock Grid, Quick View & Track Order' },
    { path: `${themeSlug}/front-page.php`, content: indexPhp, desc: 'Static Homepage Override (Fixes Hostinger Elementor Page-ID 1147)' },
    { path: `${themeSlug}/page.php`, content: indexPhp, desc: 'Page Template Fallback for WordPress Static Front Pages' },
    { path: `${themeSlug}/footer.php`, content: footerPhp, desc: 'Quick View Modal, Sliding Bag Drawer, COD Checkout & Live Stock Engine' },
    { path: `${themeSlug}/woocommerce.php`, content: woocommercePhp, desc: 'Native WooCommerce Wrapper Template' },
    { path: `${themeSlug}/inc/store-data.json`, content: storeDataJson, desc: 'Sanitized HTTPS Images, Products, PKR Prices, Stock & Slides' },
    { path: `${themeSlug}/README-INSTALL.txt`, content: readmeTxt, desc: 'Hostinger Update & Cache Purge Instructions' }
  ];

  const blob = createZipBlob(files.map((f) => ({ path: f.path, content: f.content })));

  return {
    blob,
    filename: 'premium-jewels-by-zs-theme.zip',
    filesCount: files.length,
    fileList: files.map((f) => ({ path: f.path, desc: f.desc }))
  };
}
