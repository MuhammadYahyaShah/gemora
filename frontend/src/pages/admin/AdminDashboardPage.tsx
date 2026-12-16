import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ImagePlus,
  Star,
  X,
  FolderPlus,
  Loader2,
  PackageCheck,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, formatPKR } from '../../api/client';
import { getVarietyFallback, resolveProductImage } from '../../utils/gemImages';
import {
  AnalyticsSummary,
  Category,
  DescriptionGenResponse,
  Order,
  OrderStatus,
  PaginatedProducts,
} from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'analytics' | 'inventory' | 'orders' | 'categories'>('analytics');

  const [name, setName] = useState('');
  const [gemstoneType, setGemstoneType] = useState('Emerald');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [weightCarats, setWeightCarats] = useState('2.50');
  const [origin, setOrigin] = useState('Swat Valley, Pakistan');
  const [color, setColor] = useState('Vivid Green');
  const [cut, setCut] = useState('Oval');
  const [treatment, setTreatment] = useState('Natural / Untreated');
  const [certification, setCertification] = useState('');
  const [pricePkr, setPricePkr] = useState('18000');
  const [stockQuantity, setStockQuantity] = useState('1');
  const [isFeatured, setIsFeatured] = useState(true);
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [imageValid, setImageValid] = useState<'idle' | 'valid' | 'broken'>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get<AnalyticsSummary>('/admin/analytics')).data,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const list = (await api.get<Category[]>('/categories')).data;
      if (list.length > 0 && !list.some((c) => c.id === categoryId)) {
        setCategoryId(list[0].id);
      }
      return list;
    },
  });

  const { data: productsData } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get<PaginatedProducts>('/products', { params: { page_size: 50 } })).data,
  });

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => (await api.get<Order[]>('/orders')).data,
  });

  const handleGenerateCopy = async () => {
    if (!name.trim()) return;
    setAiGenerating(true);
    try {
      const res = await api.post<DescriptionGenResponse>('/ai/generate-description', {
        name: name.trim(),
        weight_carats: parseFloat(weightCarats) || 1.0,
        color,
        origin,
        cut,
        treatment,
      });
      setName(res.data.title);
      setShortDescription(res.data.short_description);
      setDescription(res.data.description);
      setSeoDescription(res.data.seo_description);
      setTags(res.data.tags);
    } finally {
      setAiGenerating(false);
    }
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!validFiles.length) return;
    setUploadingPhoto(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      validFiles.forEach((file) => formData.append('files', file));
      const res = await api.post<{ urls: string[] }>('/products/upload-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrls = res.data?.urls ?? [];
      if (uploadedUrls.length > 0) {
        setGalleryImages((prev) => {
          const merged = Array.from(new Set([...prev, ...uploadedUrls]));
          if (!imageUrl) setImageUrl(merged[0]);
          return merged;
        });
        if (!imageUrl) {
          setImageUrl(uploadedUrls[0]);
          setImageValid('valid');
        }
      }
    } catch (err: any) {
      setUploadError(err?.response?.data?.detail || 'Photo upload failed. Verify image format (JPG/PNG/WebP).');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      await uploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    setGalleryImages((prev) => Array.from(new Set([trimmed, ...prev])));
  };

  const createProductMutation = useMutation({
    mutationFn: async () =>
      api.post('/products', {
        name,
        gemstone_type: gemstoneType,
        category_id: Number(categoryId),
        weight_carats: parseFloat(weightCarats),
        origin,
        color,
        cut,
        treatment,
        certification: certification || null,
        price_pkr: parseFloat(pricePkr),
        stock_quantity: parseInt(stockQuantity, 10),
        is_featured: isFeatured,
        short_description: shortDescription || null,
        description: description || `${weightCarats} ct natural ${gemstoneType} from ${origin}.`,
        seo_description: seoDescription || null,
        tags,
        images: galleryImages.length > 0 ? galleryImages : imageUrl.trim() ? [imageUrl.trim()] : [],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      setName('');
      setDescription('');
      setShortDescription('');
      setImageUrl('');
      setGalleryImages([]);
      setImageValid('idle');
      setUploadError(null);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: number) => api.delete(`/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) =>
      api.patch(`/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async () => api.post('/categories', { name: catName, description: catDesc }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setCatName('');
      setCatDesc('');
    },
  });

  return (
    <div className="w-full px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-6">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.24em] text-[#8A6B36] uppercase">Gemora Operations</span>
          <h1 className="font-display mt-1 text-4xl font-semibold text-[#111513]">Curator Studio</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'inventory', label: 'Vault Inventory', icon: Plus },
            { id: 'orders', label: 'COD Dispatch', icon: PackageCheck },
            { id: 'categories', label: 'Categories', icon: FolderPlus },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition ${
                  tab === t.id
                    ? 'border-[#A88B59] dark:border-[#D6C3A1] bg-[#A88B59] text-white dark:bg-[#D6C3A1] dark:text-[#141413]'
                    : 'border-[#DDD5C7] bg-white text-[#4A463F] hover:border-[#A88B59] dark:border-[#D6C3A1]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'analytics' && analytics && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#E5DFD5] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8A6B36] uppercase">Active Revenue (PKR)</p>
              <p className="font-display mt-2 text-3xl font-semibold text-[#171717] dark:text-[#D6C3A1]">{formatPKR(analytics.total_revenue_pkr ?? 0)}</p>
            </div>
            <div className="border border-[#E5DFD5] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8A6B36] uppercase">Total COD Orders</p>
              <p className="font-display mt-2 text-3xl font-semibold text-[#111513]">{analytics.total_orders}</p>
            </div>
            <div className="border border-[#E5DFD5] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8A6B36] uppercase">Catalog Specimens</p>
              <p className="font-display mt-2 text-3xl font-semibold text-[#111513]">{analytics.total_products}</p>
            </div>
            <div className="border border-[#E5DFD5] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8A6B36] uppercase">Acquired / Out of Stock</p>
              <p className="font-display mt-2 text-3xl font-semibold text-[#171717] dark:text-[#D6C3A1]">{(analytics as any).sold_out_products ?? analytics.out_of_stock_count ?? 0}</p>
            </div>
          </div>

          <div className="border border-[#E5DFD5] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#111513]">14-Day Sales Ledger (PKR)</h2>
            <div className="mt-5 h-72 w-full">
              {analytics.recent_sales.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.recent_sales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#858078" strokeOpacity={0.22} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9E988E' }} axisLine={{ stroke: '#858078', strokeOpacity: 0.3 }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9E988E' }} axisLine={{ stroke: '#858078', strokeOpacity: 0.3 }} />
                    <Tooltip
                      cursor={{ fill: 'rgba(168, 139, 89, 0.12)' }}
                      contentStyle={{
                        backgroundColor: '#242321',
                        borderColor: '#A88B59',
                        color: '#F8F5EF',
                        fontSize: '12px',
                      }}
                      formatter={(value: any) => [formatPKR(Number(value || 0)), 'Revenue']}
                    />
                    <Bar dataKey="revenue_pkr" fill="#C9A86A" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#6B655C]">
                  Revenue bars populate automatically as customer COD orders are recorded.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="border border-[#E5DFD5] bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#111513]">Catalog Specimen</h2>
              <button
                type="button"
                disabled={aiGenerating || !name.trim()}
                onClick={handleGenerateCopy}
                className="inline-flex items-center gap-1.5 bg-[#A88B59] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-white dark:bg-[#D6C3A1] dark:text-[#141413] uppercase hover:bg-[#163629] disabled:opacity-40"
              >
                {aiGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                AI Dossier
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createProductMutation.mutate();
              }}
              className="mt-5 space-y-3 text-xs"
            >
              <input
                required
                placeholder="Specimen Title (e.g. Natural Swat Emerald)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Variety (Ruby, Emerald...)"
                  value={gemstoneType}
                  onChange={(e) => setGemstoneType(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                >
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Carats"
                  value={weightCarats}
                  onChange={(e) => setWeightCarats(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
                <input
                  required
                  placeholder="Color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
                <input
                  required
                  placeholder="Cut (Oval)"
                  value={cut}
                  onChange={(e) => setCut(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Origin (Swat, Skardu...)"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
                <input
                  placeholder="Treatment"
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  type="number"
                  placeholder="Price (PKR)"
                  value={pricePkr}
                  onChange={(e) => setPricePkr(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
                <input
                  required
                  type="number"
                  placeholder="Stock Qty"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
                />
              </div>

              {/* Drag-and-Drop Macro Photo Studio & Live Validation */}
              <div className="space-y-2.5 border border-[#DDD5C7] bg-[#FAF8F4] p-3.5">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files?.length) {
                      await uploadFiles(e.dataTransfer.files);
                    }
                  }}
                  className={`flex flex-col items-center justify-center border border-dashed px-4 py-5 text-center transition-colors ${
                    dragActive
                      ? 'border-[#A88B59] bg-[#F1ECE1]'
                      : 'border-[#C9BFA9] bg-white hover:border-[#A88B59]'
                  }`}
                >
                  {uploadingPhoto ? (
                    <div className="flex items-center gap-2 text-[#A88B59]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="font-semibold tracking-wider uppercase">Uploading Macro Photo...</span>
                    </div>
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5 text-[#A88B59]" />
                      <p className="mt-1.5 font-medium text-[#171717]">
                        Drag &amp; drop specimen photos here
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#787166]">
                        Supports multi-angle JPG, PNG, or WebP macro shots
                      </p>
                      <label className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 border border-[#171717] bg-[#171717] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] hover:border-[#A88B59]">
                        <Upload className="h-3 w-3" /> Select Files
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleUploadImage}
                          className="hidden"
                        />
                      </label>
                    </>
                  )}
                </div>

                {/* Direct URL Entry + Pin to Gallery */}
                <div className="flex items-center gap-2">
                  <input
                    placeholder="Or paste direct macro image URL..."
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImageValid(e.target.value.trim() ? 'idle' : 'idle');
                    }}
                    className="flex-1 border border-[#DDD5C7] bg-white px-3 py-2 text-xs focus:border-[#A88B59] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualUrl}
                    disabled={!imageUrl.trim()}
                    className="cursor-pointer border border-[#A88B59] bg-white px-3 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#171717] uppercase hover:bg-[#A88B59] hover:text-white disabled:opacity-40"
                  >
                    Pin URL
                  </button>
                </div>

                {uploadError && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {uploadError}
                  </p>
                )}

                {/* Live Cover Validation Preview */}
                <div className="flex items-center gap-3 border border-[#E7E1D6] bg-white p-2.5">
                  <img
                    src={imageUrl.trim() || galleryImages[0] || getVarietyFallback(gemstoneType, name)}
                    alt="Live specimen preview"
                    onLoad={() => {
                      if (imageUrl.trim() || galleryImages.length > 0) setImageValid('valid');
                    }}
                    onError={(e) => {
                      if (imageUrl.trim() || galleryImages.length > 0) setImageValid('broken');
                      (e.currentTarget as HTMLImageElement).src = getVarietyFallback(gemstoneType, name);
                    }}
                    className="h-14 w-14 shrink-0 border border-[#E7E1D6] object-cover object-center bg-[#F1ECE1]"
                  />
                  <div className="min-w-0 flex-1 text-[11px]">
                    {imageValid === 'broken' ? (
                      <p className="flex items-center gap-1 font-semibold text-amber-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" /> URL unreachable — auto-using {gemstoneType} fallback
                      </p>
                    ) : imageValid === 'valid' ? (
                      <p className="flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Verified macro photo ({Math.max(1, galleryImages.length)} angle{galleryImages.length > 1 ? 's' : ''})
                      </p>
                    ) : (
                      <p className="font-medium text-[#5C574F]">
                        Auto-matched {gemstoneType || 'Gemstone'} fallback active until photo uploaded
                      </p>
                    )}
                    <p className="mt-0.5 truncate text-[10px] text-[#858078]">
                      Centered 4:5 editorial crop verified for Vault &amp; Dossier cards
                    </p>
                  </div>
                </div>

                {/* Multi-Angle Thumbnail Strip */}
                {galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {galleryImages.map((url, idx) => (
                      <div
                        key={url}
                        className={`group relative h-12 w-12 overflow-hidden border ${
                          idx === 0 ? 'border-[#A88B59] ring-1 ring-[#A88B59]' : 'border-[#DDD5C7]'
                        }`}
                      >
                        <img
                          src={url}
                          alt={`Angle ${idx + 1}`}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = getVarietyFallback(gemstoneType, name);
                          }}
                          className="h-full w-full object-cover"
                        />
                        {idx > 0 && (
                          <button
                            type="button"
                            title="Set as Primary Cover"
                            onClick={() => {
                              setGalleryImages((prev) => [url, ...prev.filter((item) => item !== url)]);
                              setImageUrl(url);
                            }}
                            className="absolute bottom-0.5 left-0.5 cursor-pointer bg-[#141413]/80 p-0.5 text-[#D6C3A1] opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            <Star className="h-2.5 w-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Remove Photo"
                          onClick={() => {
                            setGalleryImages((prev) => {
                              const next = prev.filter((item) => item !== url);
                              if (imageUrl === url) setImageUrl(next[0] || '');
                              return next;
                            });
                          }}
                          className="absolute right-0.5 top-0.5 cursor-pointer bg-[#141413]/80 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <textarea
                rows={4}
                placeholder="Gemological dossier (or click AI Dossier above)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
              />

              <label className="flex items-center gap-2 text-[#3B3832]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Feature in Maison Curated Selection
              </label>

              {createProductMutation.isError && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {(createProductMutation.error as any)?.response?.data?.detail || 'Failed to publish specimen. Check fields and try again.'}
                </p>
              )}

              <button
                type="submit"
                disabled={createProductMutation.isPending}
                className="w-full bg-[#A88B59] py-3.5 text-xs font-bold tracking-[0.2em] text-white dark:bg-[#D6C3A1] dark:text-[#141413] uppercase hover:bg-[#163629]"
              >
                Publish Specimen to Vault
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#111513]">Live Vault Ledger ({productsData?.total ?? 0})</h2>
            {productsData?.items.map((p) => (
              <div key={p.id} className="flex items-center justify-between border border-[#E5DFD5] bg-white p-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={resolveProductImage(p)}
                    alt={p.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = getVarietyFallback(p.gemstone_type, p.name);
                    }}
                    className="h-14 w-14 object-cover object-center bg-[#F2EDE4]"
                  />
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#111513]">{p.name}</h3>
                    <p className="text-xs text-[#6B655C]">
                      {p.weight_carats} ct • {p.origin} • Stock: <strong>{p.stock_quantity}</strong>
                    </p>
                    <p className="text-xs font-semibold text-[#171717] dark:text-[#D6C3A1]">{formatPKR(p.price_pkr)}</p>
                  </div>
                </div>
                <button
                  onClick={() => deleteProductMutation.mutate(p.id)}
                  className="p-2 text-[#8C8478] hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-8 space-y-4">
          {orders?.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DFD5] bg-white p-5">
              <div>
                <span className="font-mono text-xs font-bold text-[#171717] dark:text-[#D6C3A1]">{o.order_number}</span>
                <p className="text-sm font-semibold text-[#111513]">{o.customer_name} • {o.customer_phone}</p>
                <p className="text-xs text-[#6B655C]">{o.shipping_address}, {o.city}</p>
                <p className="mt-1 text-xs font-semibold text-[#171717] dark:text-[#D6C3A1]">COD Payable: {formatPKR(o.total_amount_pkr)}</p>
              </div>
              <select
                value={o.status}
                onChange={(e) =>
                  updateOrderStatusMutation.mutate({ id: o.id, status: e.target.value as OrderStatus })
                }
                className="border border-[#DDD5C7] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold uppercase"
              >
                {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'categories' && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createCategoryMutation.mutate();
            }}
            className="space-y-3 border border-[#E5DFD5] bg-white p-6 text-xs"
          >
            <h2 className="font-display text-2xl font-semibold text-[#111513]">Create Vault Category</h2>
            <input
              required
              placeholder="Category Name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
            />
            <input
              placeholder="Description"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full border border-[#DDD5C7] bg-[#FAF8F4] px-3 py-2"
            />
            <button type="submit" className="bg-[#A88B59] px-6 py-3 text-xs font-bold tracking-[0.18em] text-white dark:bg-[#D6C3A1] dark:text-[#141413] uppercase">
              Add Category
            </button>
          </form>

          <div className="space-y-2.5">
            {categories?.map((c) => (
              <div key={c.id} className="border border-[#E5DFD5] bg-white p-4">
                <h3 className="font-display text-xl font-semibold text-[#111513]">{c.name}</h3>
                <p className="text-xs text-[#6B655C]">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};



