import { fetchProductByIdWithFallback, fetchProductsWithFallback } from '../../api/demoFallback';
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  Compass,
  Eye,
  FileCheck2,
  Gem,
  Heart,
  Layers,
  MessageCircle,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { api, formatPKR } from '../../api/client';
import { PaginatedProducts, Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { getVarietyFallback } from '../../utils/gemImages';
import { ProductCard } from '../../components/ProductCard';
import { GemologicalDossierModal } from '../../components/GemologicalDossierModal';
import { SeoHead } from '../../components/SeoHead';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [selectedImg, setSelectedImg] = useState(0);
  const [addedBanner, setAddedBanner] = useState(false);
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isPinned, toggleCompare, setDrawerOpen } = useCompare();
  const [loupeLevel, setLoupeLevel] = useState<1 | 5 | 10>(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 });
  const [dossierOpen, setDossierOpen] = useState(false);
  const [mountRing, setMountRing] = useState(false);
  const [ringStyle, setRingStyle] = useState<'Classic Peshawar Signet' | 'Minimalist Four-Prong' | 'Hand-Engraved Bezel'>('Classic Peshawar Signet');
  const [ringSize, setRingSize] = useState('US 9');
  const [ringEngraving, setRingEngraving] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await api.get<Product>(`/products/${id}`)).data,
  });

  const { data: relatedData } = useQuery({
    queryKey: ['related-products', product?.gemstone_type],
    enabled: Boolean(product?.gemstone_type),
    queryFn: () => fetchProductsWithFallback(async () => (await api.get<PaginatedProducts>('/products', { params: { gemstone_type: product?.gemstone_type, page_size: 5 } })).data, { gemstone_type: product?.gemstone_type, page_size: 5 }),
  });

  if (isLoading) {
    return (
      <div className="w-full px-6 py-28 text-center text-[11px] font-medium tracking-[0.24em] text-[#858078] uppercase">
        Retrieving Gemological Dossier...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full px-6 py-28 text-center">
        <p className="font-display text-3xl text-[#171717] dark:text-[#F4F1EA]">
          Specimen Not Found in Vault
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 border border-[#171717] px-6 py-3 text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-[#171717] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to The Vault
        </Link>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [getVarietyFallback(product?.gemstone_type, product?.name)];

  const metaDescription =
    product.seo_description ||
    product.short_description ||
    `${product.weight_carats} ct natural ${product.gemstone_type} from ${product.origin}. ${product.description}`;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: metaDescription,
    image: images,
    sku: `GMR-PSH-${String(product.id).padStart(4, '0')}`,
    brand: { '@type': 'Brand', name: 'GEMORA' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: Number(product.price_pkr),
      availability:
        product.is_sold || product.stock_quantity <= 0
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    },
  };

  const activeIndex = selectedImg < images.length ? selectedImg : 0;
  const soldOut = product.is_sold || product.stock_quantity <= 0;

  const relatedSpecimens = ((relatedData?.items || []) as Product[])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    setLensPos({ x, y });
  };

  const activeScale = zoomActive ? (loupeLevel === 10 ? 3.2 : loupeLevel === 5 ? 2.2 : 1.85) : 1;
  const isAlreadyRing =
    product.name.toLowerCase().includes('ring') ||
    product.gemstone_type.toLowerCase().includes('ring');
  const RING_MOUNT_FEE_PKR = 8500;
  const effectiveUnitPrice = Number(product.price_pkr) + (!isAlreadyRing && mountRing ? RING_MOUNT_FEE_PKR : 0);
  const serialCode = `GMR-PSH-${String(product.id).padStart(4, '0')}`;
  const whatsappMessage = encodeURIComponent(
    `Assalam-o-Alaikum Gemora Concierge,\n\nI would like to request a natural-daylight inspection video for:\n� Specimen: ${product.name}\n� Lot ID: ${serialCode}\n� Weight: ${product.weight_carats} ct (${product.origin})\n� Listed Price: ${formatPKR(effectiveUnitPrice)}\n\nPlease share a short daylight video before I confirm my COD parcel.`
  );
  const whatsappUrl = `https://wa.me/923000000000?text=${whatsappMessage}`;

  const handleAcquire = () => {
    addToCart(
      product,
      1,
      !isAlreadyRing && mountRing
        ? {
            enabled: true,
            style: ringStyle,
            ringSize,
            engraving: ringEngraving.trim(),
            feePkr: RING_MOUNT_FEE_PKR,
          }
        : undefined
    );
    setAddedBanner(true);
    window.setTimeout(() => setAddedBanner(false), 2400);
  };

  const dossierSpecs = [
    { label: 'Variety / Species', value: product.gemstone_type, icon: Gem },
    { label: 'Carat Weight', value: `${product.weight_carats} Carats`, icon: Scale },
    { label: 'Origin Provenance', value: product.origin, icon: Compass },
    { label: 'Lapidary Cut', value: product.cut, icon: Layers },
    { label: 'Treatment Disclosure', value: product.treatment, icon: ShieldCheck },
    {
      label: 'Vault Status',
      value: soldOut ? 'Acquired / Private Collection' : `${product.stock_quantity} Available in Peshawar Vault`,
      icon: Sparkles,
    },
  ];

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <SeoHead
        title={product.name + " (" + product.weight_carats + " ct) — GEMORA Vault"}
        description={metaDescription}
        image={images[0]}
        type="product"
        jsonLd={productJsonLd}
      />
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926]">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-[#858078] uppercase transition-colors hover:text-[#171717] dark:hover:text-[#D6C3A1]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to The Vault
        </Link>
        <span className="text-[10px] font-medium tracking-[0.22em] text-[#A88B59] uppercase">
          Vault Lot #{String(product.id).padStart(4, '0')} � {product.gemstone_type}
        </span>
      </div>

      {/* Main Two-Column Specimen Dossier */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Column: Macro Gallery with 10x Loupe Hover Zoom */}
        <div className="lg:col-span-6">
          <div
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
            onClick={() => setZoomActive((v) => !v)}
            className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden border border-[#E7E1D6] bg-[#F1ECE1] dark:border-[#2B2926] dark:bg-[#1E1D1B]"
          >
            <img
              src={images[activeIndex]}
              alt={product.name}
              style={{
                transformOrigin: zoomOrigin,
                transform: `scale(${activeScale})`,
              }}
              className="h-full w-full object-cover object-center transition-transform duration-200 ease-out"
            />

            {/* Brass-Rimmed Optical Loupe Reticle Overlay when Inspecting */}
            {zoomActive && (
              <div
                style={{
                  left: `${lensPos.x}%`,
                  top: `${lensPos.y}%`,
                }}
                className="pointer-events-none absolute h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D6C3A1]/90 shadow-[0_0_0_9999px_rgba(20,20,19,0.22)] transition-opacity duration-150"
              >
                <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#D6C3A1]/35" />
                <div className="absolute inset-y-0 left-1/2 w-[1px] bg-[#D6C3A1]/35" />
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#141413]/90 px-2 py-0.5 font-mono text-[9px] tracking-widest text-[#D6C3A1] uppercase">
                  {loupeLevel === 1 ? '5X' : `${loupeLevel}X`} OPTIC
                </span>
              </div>
            )}

            {/* Top Left Provenance Tag */}
            <div className="pointer-events-none absolute left-4 top-4">
              <span className="bg-[#F8F5EF]/95 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-[#171717] uppercase backdrop-blur-xs dark:bg-[#141413]/90 dark:text-[#D6C3A1]">
                {product.is_featured ? 'Certified Specimen' : 'Natural Earth-Mined'}
              </span>
            </div>

            {/* Bottom Loupe Magnification Selector */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2"
            >
              <div className="inline-flex items-center border border-[#D6C3A1]/40 bg-[#141413]/85 p-1 backdrop-blur-xs">
                {([1, 5, 10] as const).map((mag) => (
                  <button
                    key={mag}
                    type="button"
                    onClick={() => {
                      setLoupeLevel(mag);
                      setZoomActive(mag > 1);
                    }}
                    className={`cursor-pointer px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase transition-colors ${
                      (zoomActive && loupeLevel === mag) || (!zoomActive && mag === 1)
                        ? 'bg-[#A88B59] text-white'
                        : 'text-[#E2DDD4] hover:text-[#D6C3A1]'
                    }`}
                  >
                    {mag === 1 ? '1x Studio' : `${mag}x Loupe`}
                  </button>
                ))}
              </div>

              <div className="pointer-events-none hidden items-center gap-1.5 bg-[#242321]/85 px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] text-[#F8F5EF] uppercase sm:flex">
                <ZoomIn className="h-3.5 w-3.5 text-[#D6C3A1]" /> Move Cursor to Inspect
              </div>
            </div>
          </div>

          {/* Multi-Angle Thumbnail Strip */}
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImg(idx)}
                  className={`aspect-square overflow-hidden border transition-all ${
                    activeIndex === idx
                      ? 'border-[#A88B59] ring-1 ring-[#A88B59]'
                      : 'border-[#E7E1D6] opacity-70 hover:opacity-100 dark:border-[#2B2926]'
                  }`}
                >
                  <img src={img} alt={`${product.name} angle ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Editorial Dossier & Acquisition Controls */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.24em] text-[#A88B59] uppercase">
              {product.gemstone_type} � {product.origin}
            </p>

            <h1 className="font-display mt-2 text-4xl font-normal leading-[1.1] text-[#171717] sm:text-5xl dark:text-[#F4F1EA]">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-4 border-b border-[#E7E1D6] pb-6 dark:border-[#2B2926]">
              <span className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl dark:text-[#F4F1EA]">
                {formatPKR(effectiveUnitPrice)}
              </span>
              <span className="text-xs tracking-[0.16em] text-[#858078] uppercase">
                {product.weight_carats} Carats � {product.cut}
              </span>
            </div>

            {/* Editorial Description */}
            <p className="mt-6 text-sm leading-relaxed text-[#5C574F] dark:text-[#A39E93]">
              {product.description ||
                `Hand-selected in Peshawar�s historic gem quarter, this ${product.weight_carats}-carat natural ${product.gemstone_type.toLowerCase()} from ${product.origin} exhibits authentic crystalline saturation and ${product.cut.toLowerCase()} faceting. Inspected under 10x magnification with full treatment transparency.`}
            </p>

            {/* Gemological Specification Ledger */}
            <div className="mt-8 border border-[#E7E1D6] bg-white dark:border-[#2B2926] dark:bg-[#1A1918]">
              <div className="flex items-center justify-between border-b border-[#E7E1D6] px-5 py-3 dark:border-[#2B2926]">
                <h2 className="text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
                  Gemological Specification Ledger
                </h2>
                <button
                  type="button"
                  onClick={() => setDossierOpen(true)}
                  className="gem-glow inline-flex cursor-pointer items-center gap-1.5 border border-[#D6C3A1] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#171717] uppercase transition-colors hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#3A352D] dark:text-[#D6C3A1]"
                >
                  <FileCheck2 className="h-3 w-3 text-[#A88B59]" /> View Lapidary Dossier
                </button>
              </div>
              <dl className="divide-y divide-[#EFEAE1] dark:divide-[#2B2926]">
                {dossierSpecs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div key={spec.label} className="flex items-center justify-between px-5 py-3.5 text-xs">
                      <dt className="flex items-center gap-2.5 text-[#858078]">
                        <Icon className="h-3.5 w-3.5 text-[#A88B59]" />
                        <span>{spec.label}</span>
                      </dt>
                      <dd className="font-medium text-[#171717] dark:text-[#F4F1EA]">{spec.value}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            {/* Custom 925 Silver Ring Mounting Configurator (for Loose Gemstones) */}
            {!isAlreadyRing && !soldOut && (
              <div className="mt-6 border border-[#E7E1D6] bg-[#F8F5EF] p-5 dark:border-[#2B2926] dark:bg-[#181716]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
                      Peshawar Lapidary Workshop
                    </p>
                    <h3 className="font-display mt-1 text-xl font-normal text-[#171717] dark:text-[#F4F1EA]">
                      Custom 925 Sterling Silver Mounting
                    </h3>
                    <p className="mt-0.5 text-xs text-[#858078]">
                      Acquire as a loose collector stone or commission a hand-forged 925 silver ring (+{formatPKR(RING_MOUNT_FEE_PKR)}).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMountRing((v) => !v)}
                    className={`gem-glow shrink-0 cursor-pointer border px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors ${
                      mountRing
                        ? 'border-[#A88B59] bg-[#A88B59] text-white'
                        : 'border-[#171717] bg-white text-[#171717] hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#3A352D] dark:bg-[#1E1D1B] dark:text-[#F4F1EA]'
                    }`}
                  >
                    {mountRing ? '925 Ring Added ?' : '+ Add 925 Ring'}
                  </button>
                </div>

                {mountRing && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E7E1D6] pt-4 sm:grid-cols-2 dark:border-[#2B2926]">
                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#858078] uppercase">
                        Setting Architecture
                      </label>
                      <select
                        value={ringStyle}
                        onChange={(e) => setRingStyle(e.target.value as any)}
                        className="mt-1.5 w-full border border-[#D6CEC0] bg-white px-3 py-2 text-xs text-[#171717] focus:border-[#A88B59] focus:outline-none dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
                      >
                        <option value="Classic Peshawar Signet">Classic Peshawar Signet</option>
                        <option value="Minimalist Four-Prong">Minimalist Four-Prong</option>
                        <option value="Hand-Engraved Bezel">Hand-Engraved Bezel</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#858078] uppercase">
                        Ring Size (US / PK)
                      </label>
                      <select
                        value={ringSize}
                        onChange={(e) => setRingSize(e.target.value)}
                        className="mt-1.5 w-full border border-[#D6CEC0] bg-white px-3 py-2 text-xs text-[#171717] focus:border-[#A88B59] focus:outline-none dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
                      >
                        {['US 6 (PK 12)', 'US 7 (PK 14)', 'US 8 (PK 17)', 'US 9 (PK 19)', 'US 10 (PK 22)', 'US 11 (PK 24)', 'US 12 (PK 27)'].map((sz) => (
                          <option key={sz} value={sz}>{sz}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#858078] uppercase">
                        Inner-Band Calligraphy / Engraving (Optional, Max 18 Chars)
                      </label>
                      <input
                        type="text"
                        maxLength={18}
                        value={ringEngraving}
                        onChange={(e) => setRingEngraving(e.target.value)}
                        placeholder="e.g., Yahya � 1448 AH"
                        className="mt-1.5 w-full border border-[#D6CEC0] bg-white px-3 py-2 text-xs text-[#171717] placeholder-[#858078] focus:border-[#A88B59] focus:outline-none dark:border-[#2B2926] dark:bg-[#141413] dark:text-[#F4F1EA]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Acquisition Actions */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {soldOut ? (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed bg-[#242321]/70 px-8 py-4 text-[11px] font-semibold tracking-[0.22em] text-[#F8F5EF] uppercase"
                >
                  Acquired � In Private Collection
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAcquire}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 bg-[#171717] px-8 py-4 text-[11px] font-semibold tracking-[0.22em] text-[#F8F5EF] uppercase transition-colors duration-300 hover:bg-[#A88B59] hover:text-white dark:bg-[#D6C3A1] dark:text-[#141413] dark:hover:bg-[#A88B59] dark:hover:text-white"
                >
                  {addedBanner ? (
                    <>
                      <Check className="h-4 w-4" /> Reserved in Acquisition Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> Add to Acquisition Bag
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={async () => { if (!product) return; const res = await toggleWishlist(product.id); if (res === 'unauthenticated') navigate('/login'); }}
                className="gem-glow inline-flex cursor-pointer items-center justify-center gap-2 border border-[#D6CEC0] bg-white px-5 py-4 text-[11px] font-semibold tracking-[0.2em] text-[#171717] uppercase transition-colors hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#1A1918] dark:text-[#F4F1EA]"
              >
                <Heart className={`h-4 w-4 ${product && isWishlisted(product.id) ? 'fill-rose-700 text-rose-700' : 'text-[#A88B59]'}`} />
                <span>{product && isWishlisted(product.id) ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!product) return;
                  if (isPinned(product.id)) {
                    setDrawerOpen(true);
                  } else {
                    toggleCompare(product);
                  }
                }}
                className={`gem-glow inline-flex cursor-pointer items-center justify-center gap-2 border px-5 py-4 text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors ${
                  product && isPinned(product.id)
                    ? 'border-[#A88B59] bg-[#A88B59] text-white'
                    : 'border-[#D6CEC0] bg-white text-[#171717] hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#1A1918] dark:text-[#F4F1EA]'
                }`}
              >
                <Scale className="h-4 w-4" />
                <span>{product && isPinned(product.id) ? 'Comparing' : 'Compare'}</span>
              </button>
            </div>

            {/* WhatsApp Concierge & Daylight Video Inspection */}
            <div className="mt-3 flex flex-col items-start justify-between gap-3 border border-[#E7E1D6] bg-[#F8F5EF] px-4 py-3.5 sm:flex-row sm:items-center dark:border-[#2B2926] dark:bg-[#181716]">
              <div className="flex items-center gap-2.5 text-xs text-[#5C574F] dark:text-[#A39E93]">
                <Eye className="h-4 w-4 shrink-0 text-[#A88B59]" />
                <span>Want to inspect natural sunlight fire before COD dispatch?</span>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gem-glow inline-flex shrink-0 items-center gap-1.5 border border-[#171717] bg-white px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#171717] uppercase transition-colors hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#3A352D] dark:bg-[#1E1D1B] dark:text-[#D6C3A1]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#A88B59]" /> Request Daylight Video
              </a>
            </div>

            {addedBanner && (
              <div className="mt-3 flex items-center justify-between border border-[#D6C3A1] bg-[#F1ECE1] px-4 py-3 text-xs text-[#171717] dark:border-[#2B2926] dark:bg-[#1E1D1B] dark:text-[#F4F1EA]">
                <span>Specimen added to your acquisition bag.</span>
                <Link
                  to="/cart"
                  className="font-semibold tracking-[0.16em] text-[#A88B59] uppercase underline underline-offset-4"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </div>

          {/* Maison Guarantees */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#E7E1D6] pt-6 sm:grid-cols-2 dark:border-[#2B2926]">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#A88B59]" />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#171717] uppercase dark:text-[#F4F1EA]">
                  Insured Doorstep COD
                </p>
                <p className="mt-0.5 text-xs text-[#858078]">
                  Tamper-sealed parcel dispatch nationwide across Pakistan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A88B59]" />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#171717] uppercase dark:text-[#F4F1EA]">
                  Authenticity Guarantee
                </p>
                <p className="mt-0.5 text-xs text-[#858078]">
                  100% natural earth-mined stones with documented treatment disclosure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GemologicalDossierModal
        open={dossierOpen}
        onClose={() => setDossierOpen(false)}
        product={product}
      />

      {/* Related Specimens */}
      {relatedSpecimens.length > 0 && (
        <section className="mt-20 border-t border-[#E7E1D6] pt-14 dark:border-[#2B2926]">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-medium tracking-[0.24em] text-[#A88B59] uppercase">
                From The Same Mineralogical Family
              </p>
              <h2 className="font-display mt-1 text-3xl font-normal text-[#171717] sm:text-4xl dark:text-[#F4F1EA]">
                Related {product.gemstone_type} Specimens
              </h2>
            </div>
            <Link
              to={`/shop?gemstone_type=${encodeURIComponent(product.gemstone_type)}`}
              className="text-[11px] font-semibold tracking-[0.2em] text-[#858078] uppercase hover:text-[#171717] dark:hover:text-[#D6C3A1]"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedSpecimens.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};









