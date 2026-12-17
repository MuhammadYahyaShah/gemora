import type { Category, PaginatedProducts, Product } from '../types';

interface DemoVaultPayload {
  categories: Category[];
  items: Product[];
}

let cachedPayload: DemoVaultPayload | null = null;

async function getDemoPayload(): Promise<DemoVaultPayload> {
  if (cachedPayload) return cachedPayload;
  const res = await fetch('/data/vault-items.json');
  if (!res.ok) {
    throw new Error('Failed to load /data/vault-items.json');
  }
  cachedPayload = (await res.json()) as DemoVaultPayload;
  return cachedPayload;
}

function getItemTitle(item: any): string {
  return String(item?.name ?? item?.title ?? '');
}

function getItemPrice(item: any): number {
  return Number(item?.price_usd ?? item?.price ?? 0);
}

export async function fetchCategoriesWithFallback(
  liveFetcher: () => Promise<Category[]>
): Promise<Category[]> {
  try {
    const data = await liveFetcher();
    return Array.isArray(data) ? data : [];
  } catch {
    const payload = await getDemoPayload();
    return Array.isArray(payload.categories) ? payload.categories : [];
  }
}

export async function fetchProductsWithFallback(
  liveFetcher: () => Promise<PaginatedProducts>,
  params?: Record<string, any>
): Promise<PaginatedProducts> {
  try {
    const data = await liveFetcher();
    if (data && Array.isArray(data.items)) return data;
    if (Array.isArray(data)) {
      const pageSize = Number(params?.page_size) || data.length || 12;
      return {
        items: data,
        total: data.length,
        page: 1,
        page_size: pageSize,
        total_pages: Math.max(1, Math.ceil(data.length / pageSize)),
      } as PaginatedProducts;
    }
    throw new Error('Unexpected products response shape');
  } catch {
    const payload = await getDemoPayload();
    let list: Product[] = Array.isArray(payload.items) ? [...payload.items] : [];

    if (params?.is_featured) {
      list = list.filter((item) => Boolean((item as any).is_featured));
    }
    if (params?.category_id) {
      list = list.filter((item) => Number((item as any).category_id) === Number(params.category_id));
    }
    if (params?.gemstone_type) {
      const gt = String(params.gemstone_type).toLowerCase();
      list = list.filter(
        (item) =>
          String((item as any).gemstone_type || '').toLowerCase().includes(gt) ||
          getItemTitle(item).toLowerCase().includes(gt)
      );
    }
    if (params?.origin) {
      const orig = String(params.origin).toLowerCase();
      list = list.filter((item) => String((item as any).origin || '').toLowerCase().includes(orig));
    }
    if (params?.search) {
      const q = String(params.search).toLowerCase();
      list = list.filter(
        (item) =>
          getItemTitle(item).toLowerCase().includes(q) ||
          String((item as any).description || '').toLowerCase().includes(q) ||
          String((item as any).gemstone_type || '').toLowerCase().includes(q) ||
          String((item as any).origin || '').toLowerCase().includes(q)
      );
    }
    if (params?.max_price !== undefined && params?.max_price !== '') {
      const cap = Number(params.max_price);
      if (!Number.isNaN(cap)) {
        list = list.filter((item) => getItemPrice(item) <= cap);
      }
    }

    if (params?.sort_by === 'price_asc') {
      list.sort((a, b) => getItemPrice(a) - getItemPrice(b));
    } else if (params?.sort_by === 'price_desc') {
      list.sort((a, b) => getItemPrice(b) - getItemPrice(a));
    }

    const total = list.length;
    const page = Math.max(1, Number(params?.page) || 1);
    const pageSize = Math.max(1, Number(params?.page_size) || total || 12);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const items = list.slice(start, start + pageSize);

    return {
      items,
      total,
      page,
      page_size: pageSize,
      total_pages: totalPages,
    } as PaginatedProducts;
  }
}

export async function fetchProductByIdWithFallback(
  id: string | number | undefined,
  liveFetcher: () => Promise<Product>
): Promise<Product | null> {
  try {
    return await liveFetcher();
  } catch {
    const payload = await getDemoPayload();
    const list = Array.isArray(payload.items) ? payload.items : [];
    return (
      list.find(
        (item) =>
          String((item as any).id) === String(id) || String((item as any).slug) === String(id)
      ) ||
      list[0] ||
      null
    );
  }
}