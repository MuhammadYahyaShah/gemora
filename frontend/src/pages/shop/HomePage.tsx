import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Compass, Gem, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../../api/client';
import { fetchProductsWithFallback } from '../../api/demoFallback';
import { PaginatedProducts } from '../../types';
import { ProductCard } from '../../components/ProductCard';
import { ScrollSection } from '../../components/ScrollSection';
import { SeoHead } from '../../components/SeoHead';

const POPULAR_SEARCHES = ['Swat Emerald', 'Pigeon-Blood Ruby', 'Royal Sapphire', 'Aquamarine', 'Pink Topaz', '925 Silver Ring'];

const ASYMMETRIC_CATEGORIES = [
  {
    name: 'Swat Emeralds',
    query: 'Emerald',
    subtitle: 'Chromium-rich Mingora & Panjshir crystals prized for velvety green depth.',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
    span: 'lg:col-span-6 lg:row-span-2 min-h-[420px] lg:min-h-[540px]',
  },
  {
    name: 'Jegdalek Rubies',
    query: 'Ruby',
    subtitle: 'Unheated marble-hosted corundum with natural crimson fluorescence.',
    image: 'https://images.unsplash.com/photo-1551122089-4e3e72477432?auto=format&fit=crop&w=1000&q=85',
    span: 'lg:col-span-6 min-h-[258px]',
  },
  {
    name: 'Royal Blue Sapphires',
    query: 'Sapphire',
    subtitle: 'Velvet cornflower sapphires faceted for maximum pavilion brilliance.',
    image: 'https://images.unsplash.com/photo-1583937443566-6fe1a1c6e400?auto=format&fit=crop&w=900&q=85',
    span: 'lg:col-span-3 min-h-[258px]',
  },
  {
    name: 'Skardu Aquamarines',
    query: 'Aquamarine',
    subtitle: 'Glacial sea-blue Karakoram beryls with loupe-clean transparency.',
    image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=900&q=85',
    span: 'lg:col-span-3 min-h-[258px]',
  },
];

export const HomePage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => fetchProductsWithFallback(async () => (await api.get<PaginatedProducts>('/products', { params: { is_featured: true, page_size: 8 } })).data, { is_featured: true, page_size: 8 }),
  });

  const { data: recentData } = useQuery({
    queryKey: ['recent-products'],
    queryFn: () => fetchProductsWithFallback(async () => (await api.get<PaginatedProducts>('/products', { params: { page_size: 4 } })).data, { page_size: 4 }),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const featuredItems =
    featuredData?.items && featuredData.items.length > 0
      ? featuredData.items
      : recentData?.items || [];

  return (
    <div ref={pageRef} className="w-full">
      <SeoHead
        title="GEMORA — Peshawar Natural Gemstone & 925 Silver Vault"
        description="Curated unheated Swat emeralds, Jegdalek rubies, Skardu aquamarines, and bespoke 925 sterling silver rings sourced directly from Peshawar."
      />

      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#E7E1D6] bg-[#FAF8F4] px-4 py-16 sm:px-6 lg:px-10 lg:py-24 dark:border-[#2B2926] dark:bg-[#141413]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 border border-[#A88B59]/40 bg-white/80 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase dark:bg-[#1C1B19] dark:text-[#D6C3A1]">
              <Gem className="h-3.5 w-3.5" /> Peshawar Lapidary &amp; Private Vault
            </span>

            <h1 className="font-display mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-[#171717] sm:text-5xl lg:text-6xl dark:text-[#F4F1EA]">
              Rare Himalayan &amp; Hindu Kush Gemstones, Unheated &amp; Traceable.
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#5C574F] sm:text-base dark:text-[#A39E93]">
              Direct from Namak Mandi lapidaries in Peshawar—every crystal is individually cataloged with provenance disclosure, 10x macro inspection, and optional handcrafted 925 sterling silver mounting.
            </p>

            {/* Vault Search Bar */}
            <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#858078]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Swat emerald, Jegdalek ruby, Skardu aquamarine..."
                  className="w-full border border-[#DDD5C7] bg-white py-3.5 pr-4 pl-10 text-xs text-[#171717] placeholder:text-[#858078] focus:border-[#A88B59] focus:outline-none dark:border-[#34312D] dark:bg-[#1C1B19] dark:text-[#F4F1EA]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#171717] px-6 py-3.5 text-[11px] font-semibold tracking-[0.2em] text-[#F8F5EF] uppercase transition hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
              >
                Explore Vault <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Quick Variety Chips */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#858078] uppercase">
                Quick Varieties:
              </span>
              {(Array.isArray(POPULAR_SEARCHES) ? POPULAR_SEARCHES : []).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/shop?search=${encodeURIComponent(term)}`)}
                  className="cursor-pointer border border-[#E7E1D6] bg-white px-3 py-1 text-[11px] text-[#4A463F] transition hover:border-[#A88B59] hover:text-[#171717] dark:border-[#2B2926] dark:bg-[#1C1B19] dark:text-[#C7C2B8]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden border border-[#E7E1D6] bg-white p-3 dark:border-[#2B2926] dark:bg-[#1C1B19]">
              <img
                src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85"
                alt="Natural Swat Emerald Specimen"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="mt-3 flex items-center justify-between border-t border-[#E7E1D6] pt-3 text-[11px] dark:border-[#2B2926]">
                <div>
                  <p className="font-semibold tracking-[0.16em] text-[#8A6B36] uppercase">Featured Provenance</p>
                  <p className="mt-0.5 text-[#5C574F] dark:text-[#A39E93]">Mingora Valley, Swat • Unheated</p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1 font-semibold tracking-[0.14em] text-[#171717] uppercase hover:text-[#A88B59] dark:text-[#F4F1EA]"
                >
                  View Catalog <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Provenance Grid */}
      <ScrollSection className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">
                Regional Provenance
              </p>
              <h2 className="font-display mt-1 text-3xl font-semibold text-[#171717] sm:text-4xl dark:text-[#F4F1EA]">
                Curated Mineral Corridors
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#171717] uppercase hover:text-[#A88B59] dark:text-[#D6C3A1]"
            >
              Browse All Lots <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {(Array.isArray(ASYMMETRIC_CATEGORIES) ? ASYMMETRIC_CATEGORIES : []).map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?gemstone_type=${encodeURIComponent(cat.query)}`}
                className={`group relative overflow-hidden border border-[#E7E1D6] bg-[#141413] ${cat.span}`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="text-[10px] font-semibold tracking-[0.22em] text-[#D6C3A1] uppercase">
                    Vault Collection
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-white">{cat.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#E7E1D6]/90">{cat.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ScrollSection>

      {/* Maison Curated Selection */}
      <ScrollSection className="border-t border-[#E7E1D6] bg-[#FAF8F4] px-4 py-16 sm:px-6 lg:px-10 dark:border-[#2B2926] dark:bg-[#181715]">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">
                Maison Curated Selection
              </p>
              <h2 className="font-display mt-1 text-3xl font-semibold text-[#171717] sm:text-4xl dark:text-[#F4F1EA]">
                Available Vault Specimens
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 border border-[#171717] px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#171717] uppercase transition hover:bg-[#171717] hover:text-white dark:border-[#D6C3A1] dark:text-[#D6C3A1]"
            >
              Enter Full Vault <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse border border-[#E7E1D6] bg-white dark:border-[#2B2926] dark:bg-[#1C1B19]" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredItems.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </ScrollSection>

      {/* Collector Assurances */}
      <ScrollSection className="border-t border-[#E7E1D6] px-4 py-14 sm:px-6 lg:px-10 dark:border-[#2B2926]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border border-[#E7E1D6] bg-white p-6 dark:border-[#2B2926] dark:bg-[#1C1B19]">
            <ShieldCheck className="h-5 w-5 text-[#A88B59]" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[#171717] dark:text-[#F4F1EA]">
              Full Treatment Disclosure
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5C574F] dark:text-[#A39E93]">
              Every specimen dossier states natural vs. heated status, refractive index range, and mine-region provenance.
            </p>
          </div>
          <div className="border border-[#E7E1D6] bg-white p-6 dark:border-[#2B2926] dark:bg-[#1C1B19]">
            <Compass className="h-5 w-5 text-[#A88B59]" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[#171717] dark:text-[#F4F1EA]">
              Daylight WhatsApp Video
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5C574F] dark:text-[#A39E93]">
              Request an unedited natural-light video of your exact lot ID from Peshawar before confirming COD dispatch.
            </p>
          </div>
          <div className="border border-[#E7E1D6] bg-white p-6 dark:border-[#2B2926] dark:bg-[#1C1B19]">
            <Sparkles className="h-5 w-5 text-[#A88B59]" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[#171717] dark:text-[#F4F1EA]">
              Bespoke 925 Silver Mounting
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5C574F] dark:text-[#A39E93]">
              Commission a custom Peshawar signet, four-prong, or hand-engraved bezel ring in pure 925 sterling silver.
            </p>
          </div>
        </div>
      </ScrollSection>
    </div>
  );
};