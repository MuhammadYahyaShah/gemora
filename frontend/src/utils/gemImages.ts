import { Product } from '../types';

export const VARIETY_FALLBACK_IMAGES: Record<string, string> = {
  emerald: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85',
  ruby: 'https://images.unsplash.com/photo-1551122089-4e3e72477432?auto=format&fit=crop&w=1000&q=85',
  sapphire: 'https://images.unsplash.com/photo-1583937443566-6fe1a1c6e400?auto=format&fit=crop&w=1000&q=85',
  aquamarine: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=1000&q=85',
  topaz: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=1000&q=85',
  spinel: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1000&q=85',
  peridot: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85',
  'lapis lazuli': 'https://images.unsplash.com/photo-1583937443566-6fe1a1c6e400?auto=format&fit=crop&w=1000&q=85',
  tourmaline: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=1000&q=85',
  turquoise: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=1000&q=85',
  agate: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85',
  ring: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85',
};

export const DEFAULT_GEM_IMAGE =
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85';

export function getVarietyFallback(gemstoneType?: string, name?: string): string {
  const combined = `${gemstoneType || ''} ${name || ''}`.toLowerCase();
  if (combined.includes('ring')) return VARIETY_FALLBACK_IMAGES.ring;
  for (const [key, url] of Object.entries(VARIETY_FALLBACK_IMAGES)) {
    if (combined.includes(key)) return url;
  }
  return DEFAULT_GEM_IMAGE;
}

export function resolveProductImage(product?: Partial<Product> | null): string {
  const first = product?.images?.[0]?.trim();
  if (first && (first.startsWith('http://') || first.startsWith('https://') || first.startsWith('/'))) {
    return first;
  }
  return getVarietyFallback(product?.gemstone_type, product?.name);
}
