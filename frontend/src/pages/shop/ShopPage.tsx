import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../../api/client';
import { fetchCategoriesWithFallback, fetchProductsWithFallback } from '../../api/demoFallback';
import { Category, PaginatedProducts, Product } from '../../types';
import { ProductCard } from '../../components/ProductCard';
import { useAuth } from '../../context/AuthContext';
import { SeoHead } from '../../components/SeoHead';

const QUICK_STONES = ['All', 'Emerald', 'Ruby', 'Aquamarine', 'Sapphire', 'Peridot', 'Tourmaline', 'Lapis'];

export const ShopPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState<string>(searchParams.get('category_id') || '');
  const [gemstoneType, setGemstoneType] = useState(searchParams.get('gemstone_type') || '');
  const [origin, setOrigin] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => fetchCategoriesWithFallback(async () => (await api.get<Category[]>('/categories')).data),
  });

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    enabled: !!user,
    queryFn: async () => (await api.get<Product[]>('/users/me/wishlist')).data,
  });

  const wishlistIds = new Set((Array.isArray(wishlist) ? wishlist : []).map((p) => p.id) || []);

  const toggleWishlist = useMutation({
    mutationFn: async (productId: number) => {
      if (wishlistIds.has(productId)) {
        await api.delete(`/users/me/wishlist/${productId}`);
      } else {
        await api.post(`/users/me/wishlist/${productId}`);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', { page, search, categoryId, gemstoneType, origin, maxPrice, sortBy }],
    queryFn: async () => {
      const params: Record<string, any> = { page, page_size: 12, sort_by: sortBy };
      if (search.trim()) params.search = search.trim();
      if (categoryId) params.category_id = Number(categoryId);
      if (gemstoneType.trim()) params.gemstone_type = gemstoneType.trim();
      if (origin.trim()) params.origin = origin.trim();
      if (maxPrice) params.max_price = Number(maxPrice);
            return fetchProductsWithFallback(async () => (await api.get<PaginatedProducts>('/products', { params })).data, params);
    },
  });

  const resetFilters = () => {
    setSearch('');
    setCategoryId('');
    setGemstoneType('');
    setOrigin('');
    setMaxPrice('');
    setPage(1);
  };

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <SeoHead
        title={gemstoneType ? "Natural " + gemstoneType + " Specimens — GEMORA Vault" : "The Gemstone Vault — GEMORA Peshawar"}
        description={
          gemstoneType
            ? "Browse certified natural " + gemstoneType + " specimens and bespoke 925 silver mountings in the GEMORA Peshawar vault."
            : "Explore certified natural emeralds, rubies, sapphires, aquamarines, and bespoke 925 sterling silver rings."
        }
      />
      {/* Editorial Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD5] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">
            Peshawar Vault Inventory
          </p>
          <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513] sm:text-5xl">
            Natural Gemstones &amp; Fine Settings
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs tracking-wide text-[#5E584F]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#8A6B36]" />
          <span>
            Displaying <strong className="text-[#111513]">{data?.items.length ?? 0}</strong> of{' '}
            <strong className="text-[#111513]">{data?.total ?? 0}</strong> cataloged specimens
          </span>
        </div>
      </div>

      {/* Quick Mineral Selector Tabs */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(Array.isArray(QUICK_STONES) ? QUICK_STONES : []).map((stone) => {
          const active = (stone === 'All' && !gemstoneType) || gemstoneType.toLowerCase() === stone.toLowerCase();
          return (
            <button
              key={stone}
              type="button"
              onClick={() => {
                setGemstoneType(stone === 'All' ? '' : stone);
                setPage(1);
              }}
              className={`border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition ${
                active
                  ? 'border-[#0B1F17] bg-[#0B1F17] text-[#E5C98B]'
                  : 'border-[#DDD5C7] bg-white text-[#4A463F] hover:border-[#0B1F17]'
              }`}
            >
              {stone}
            </button>
          );
        })}
      </div>

      {/* Architectural Filter Bar */}
      <div className="mt-4 grid grid-cols-1 gap-3 border border-[#E5DFD5] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#8C8478]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by stone, cut, or ring..."
            className="w-full border border-[#DDD5C7] bg-[#FAF8F4] py-2 pl-9 pr-3 text-xs text-[#111513] placeholder:text-[#8C8478] focus:border-[#0B1F17] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs text-[#111513] focus:border-[#0B1F17] focus:bg-white focus:outline-none"
        >
          <option value="">All Vault Categories</option>
          {(Array.isArray(categories) ? categories : []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={origin}
          onChange={(e) => {
            setOrigin(e.target.value);
            setPage(1);
          }}
          placeholder="Origin (Swat, Skardu...)"
          className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs text-[#111513] placeholder:text-[#8C8478] focus:border-[#0B1F17] focus:bg-white focus:outline-none"
        />

        <input
          type="number"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(1);
          }}
          placeholder="Max Budget (PKR)"
          className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs text-[#111513] placeholder:text-[#8C8478] focus:border-[#0B1F17] focus:bg-white focus:outline-none"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2 text-xs text-[#111513] focus:border-[#0B1F17] focus:bg-white focus:outline-none"
        >
          <option value="newest">Newest Acquisitions</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Edge-to-Edge Specimen Grid */}
      {isLoading ? (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-[4/5] animate-pulse bg-[#ECE6DC]" />
          ))}
        </div>
      ) : data?.items.length === 0 ? (
        <div className="mt-10 border border-[#E5DFD5] bg-white p-14 text-center">
          <p className="font-display text-2xl font-semibold text-[#111513]">
            No specimens match your current criteria.
          </p>
          <p className="mt-1 text-xs text-[#6B655C]">
            Clear active filters or ask our AI Concierge to locate a specific stone from our Peshawar vault.
          </p>
          <button
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 bg-[#0B1F17] px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-[#E5C98B] uppercase"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Vault Filters
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(Array.isArray(data?.items) ? data?.items : []).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.has(product.id)}
              onToggleWishlist={user ? (id) => toggleWishlist.mutate(id) : undefined}
            />
          ))}
        </div>
      )}

      {data && data.total_pages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-4 border-t border-[#E5DFD5] pt-8">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="border border-[#0B1F17] bg-white px-5 py-2 text-[11px] font-semibold tracking-[0.18em] text-[#0B1F17] uppercase transition hover:bg-[#0B1F17] hover:text-[#FAF8F4] disabled:border-[#DDD5C7] disabled:text-[#A39B8E]"
          >
            Previous
          </button>
          <span className="text-xs font-medium tracking-[0.14em] text-[#5E584F] uppercase">
            Page {data.page} of {data.total_pages}
          </span>
          <button
            disabled={page >= data.total_pages}
            onClick={() => setPage((p) => p + 1)}
            className="border border-[#0B1F17] bg-white px-5 py-2 text-[11px] font-semibold tracking-[0.18em] text-[#0B1F17] uppercase transition hover:bg-[#0B1F17] hover:text-[#FAF8F4] disabled:border-[#DDD5C7] disabled:text-[#A39B8E]"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
