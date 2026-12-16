import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Heart, Plus, Scale } from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../api/client';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { getVarietyFallback, resolveProductImage } from '../utils/gemImages';

interface Props {
  product: Product;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: number) => void;
}

export const ProductCard: React.FC<Props> = ({ product, isWishlisted, onToggleWishlist }) => {
  const { addToCart } = useCart();
  const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
  const { isPinned, toggleCompare } = useCompare();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const saved = isWishlisted ?? checkWishlisted(product.id);
  const soldOut = product.is_sold || product.stock_quantity <= 0;
  const coverImage = resolveProductImage(product);
  const compared = isPinned(product.id);

  const shortOrigin = product.origin.split(',')[0].trim();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleWishlist) {
      onToggleWishlist(product.id);
      return;
    }
    const res = await toggleWishlist(product.id);
    if (res === 'unauthenticated') {
      navigate('/login');
    }
  };

  return (
    <article className="reveal-up group flex flex-col border border-[#E7E1D6] bg-white transition-all duration-300 hover:border-[#D6C3A1] hover:shadow-[0_14px_34px_-16px_rgba(23,23,23,0.12)] dark:border-[#2B2926] dark:bg-[#1A1918]">
      {/* Large Image Area — Primary Focus */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F1ECE1] dark:bg-[#22201E]">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={product.name}
            loading="lazy"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = getVarietyFallback(product.gemstone_type, product.name); }} className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        </Link>

        {/* Restrained Top-Left Micro-Badge */}
        <div className="pointer-events-none absolute left-3.5 top-3.5 z-10">
          {soldOut ? (
            <span className="bg-[#242321]/90 px-2.5 py-1 text-[10px] font-medium tracking-[0.2em] text-[#F8F5EF] uppercase">
              Acquired
            </span>
          ) : (
            <span className="bg-[#F8F5EF]/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-[#171717] uppercase backdrop-blur-xs dark:bg-[#141413]/90 dark:text-[#D6C3A1]">
              {product.is_featured ? 'Certified • ' : ''}
              {product.weight_carats} ct
            </span>
          )}
        </div>

        {/* Top-Right Save & Compare Action Stack */}
        <div className="absolute right-3.5 top-3.5 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? 'Remove from Saved Specimens' : 'Save Specimen'}
            title={saved ? 'Remove from Saved Specimens' : 'Save to Collector Folio'}
            className="cursor-pointer border border-[#E7E1D6]/80 bg-[#F8F5EF]/95 p-2 text-[#171717] shadow-xs transition-all hover:scale-105 hover:border-[#A88B59] hover:bg-white hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#141413]/90 dark:text-[#F4F1EA]"
          >
            <Heart className={`h-3.5 w-3.5 transition-colors ${saved ? 'fill-rose-700 text-rose-700' : ''}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(product);
            }}
            aria-label={compared ? 'Remove from Comparison' : 'Pin to Side-by-Side Compare'}
            title={compared ? 'Pinned in Comparison Tray' : 'Compare Side-by-Side'}
            className={`cursor-pointer border p-2 shadow-xs transition-all hover:scale-105 ${
              compared
                ? 'border-[#A88B59] bg-[#A88B59] text-white'
                : 'border-[#E7E1D6]/80 bg-[#F8F5EF]/95 text-[#171717] hover:border-[#A88B59] hover:bg-white hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#141413]/90 dark:text-[#F4F1EA]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Quiet Hover Quick-Action */}
        {!soldOut && (
          <button
            type="button"
            onClick={handleAdd}
            className={`absolute inset-x-0 bottom-0 z-20 flex cursor-pointer items-center justify-center gap-1.5 py-3 text-[10px] font-semibold tracking-[0.22em] uppercase transition-all duration-300 ${
              added
                ? 'translate-y-0 bg-[#242321] text-[#D6C3A1]'
                : 'translate-y-full bg-[#171717]/92 text-[#F8F5EF] group-hover:translate-y-0 hover:bg-[#A88B59] hover:text-white'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added to Bag
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Add to Bag
              </>
            )}
          </button>
        )}
      </div>

      {/* Minimal Gallery Plaque */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.2em] text-[#A88B59] uppercase">
            <span>{product.gemstone_type}</span>
            <span className="text-[#858078]">{shortOrigin}</span>
          </div>

          <Link to={`/product/${product.id}`}>
            <h3 className="font-display mt-1.5 line-clamp-1 text-xl font-medium text-[#171717] transition-colors group-hover:text-[#A88B59] dark:text-[#F4F1EA]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-1 text-xs text-[#858078]">
            {product.cut} • {product.treatment}
          </p>
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-[#EFEAE1] pt-3 dark:border-[#2B2926]">
          <span className="text-sm font-semibold tracking-tight text-[#171717] dark:text-[#F4F1EA]">
            {formatPKR(product.price_pkr)}
          </span>
          <Link
            to={`/product/${product.id}`}
            className="text-[10px] font-semibold tracking-[0.2em] text-[#858078] uppercase transition-colors hover:text-[#171717] dark:hover:text-[#D6C3A1]"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
};



