import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Scale, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { formatPKR } from '../api/client';
import { resolveProductImage } from '../utils/gemImages';
import { getGemologicalProfile } from '../utils/gemologicalData';

export const CompareDrawer: React.FC = () => {
  const { pinned, drawerOpen, setDrawerOpen, removeCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();

  if (pinned.length === 0) return null;

  const specRows: { label: string; render: (p: typeof pinned[number]) => string }[] = [
    { label: 'Variety', render: (p) => p.gemstone_type },
    { label: 'Carat Weight', render: (p) => `${p.weight_carats} ct` },
    { label: 'Listed Price', render: (p) => formatPKR(p.price_pkr) },
    {
      label: 'Price / Carat',
      render: (p) =>
        p.weight_carats > 0
          ? `${formatPKR(Math.round(Number(p.price_pkr) / Number(p.weight_carats)))} / ct`
          : '—',
    },
    { label: 'Origin Mine', render: (p) => p.origin },
    { label: 'Color', render: (p) => p.color || 'Natural Hue' },
    { label: 'Lapidary Cut', render: (p) => p.cut },
    { label: 'Treatment', render: (p) => p.treatment },
    { label: 'Refractive Index', render: (p) => getGemologicalProfile(p.gemstone_type).refractiveIndex },
    { label: 'Mohs Hardness', render: (p) => getGemologicalProfile(p.gemstone_type).mohsHardness },
  ];

  return (
    <>
      {/* Compact Bottom Collector Dock */}
      {!drawerOpen && (
        <div className="fixed bottom-4 left-4 right-20 z-40 mx-auto flex max-w-3xl items-center justify-between gap-3 border border-[#D6C3A1] bg-[#171717]/95 px-4 py-3 text-[#F8F5EF] shadow-2xl backdrop-blur-xs sm:right-24">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#D6C3A1] uppercase">
              <Scale className="h-3.5 w-3.5 text-[#A88B59]" /> Tray ({pinned.length}/3)
            </span>
            <div className="flex items-center gap-2">
              {pinned.map((stone) => (
                <div
                  key={stone.id}
                  className="flex items-center gap-2 border border-[#2B2926] bg-[#242321] px-2 py-1 text-xs"
                >
                  <img
                    src={resolveProductImage(stone)}
                    alt={stone.name}
                    className="h-6 w-6 object-cover"
                  />
                  <span className="max-w-[110px] truncate text-[11px]">{stone.name}</span>
                  <button
                    type="button"
                    onClick={() => removeCompare(stone.id)}
                    aria-label={`Remove ${stone.name}`}
                    className="cursor-pointer text-[#858078] hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={clearCompare}
              className="cursor-pointer px-2 py-1.5 text-[10px] tracking-[0.16em] text-[#858078] uppercase hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="gem-glow-solid cursor-pointer bg-[#A88B59] px-4 py-2 text-[10px] font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#937748]"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}

      {/* Expanded Side-by-Side Lapidary Comparison Matrix */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#141413]/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-[#D6C3A1] bg-[#F8F5EF] p-6 text-[#171717] shadow-2xl sm:p-8 dark:border-[#3A352D] dark:bg-[#181716] dark:text-[#F4F1EA]"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926]">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
                  Gemological Side-by-Side Matrix
                </p>
                <h2 className="font-display mt-1 text-2xl font-normal sm:text-3xl">
                  Specimen Comparison ({pinned.length} of 3)
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D6CEC0] px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#858078] uppercase hover:border-[#171717] hover:text-[#171717] dark:border-[#2B2926] dark:hover:text-white"
                >
                  <Trash2 className="h-3 w-3" /> Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close Comparison"
                  className="cursor-pointer p-1.5 text-[#858078] hover:text-[#171717] dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E7E1D6] dark:border-[#2B2926]">
                    <th className="w-40 py-3 pr-4 text-[10px] font-semibold tracking-[0.2em] text-[#858078] uppercase">
                      Attribute
                    </th>
                    {pinned.map((stone) => (
                      <th key={stone.id} className="min-w-[190px] px-3 pb-4 align-top font-normal">
                        <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E7E1D6] bg-[#F1ECE1] dark:border-[#2B2926]">
                          <img
                            src={resolveProductImage(stone)}
                            alt={stone.name}
                            className="h-full w-full object-cover object-center"
                          />
                          <button
                            type="button"
                            onClick={() => removeCompare(stone.id)}
                            aria-label={`Remove ${stone.name}`}
                            className="absolute right-2 top-2 cursor-pointer bg-[#141413]/80 p-1 text-white hover:bg-[#A88B59]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <Link
                          to={`/product/${stone.id}`}
                          onClick={() => setDrawerOpen(false)}
                          className="font-display mt-2.5 block text-lg font-medium text-[#171717] hover:text-[#A88B59] dark:text-[#F4F1EA]"
                        >
                          {stone.name}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE1] dark:divide-[#2B2926]">
                  {specRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 pr-4 font-medium text-[#858078]">{row.label}</td>
                      {pinned.map((stone) => (
                        <td key={`${stone.id}-${row.label}`} className="px-3 py-3 font-medium">
                          {row.render(stone)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-4 pr-4 font-medium text-[#858078]">Action</td>
                    {pinned.map((stone) => {
                      const soldOut = stone.is_sold || stone.stock_quantity <= 0;
                      return (
                        <td key={`${stone.id}-action`} className="px-3 py-4">
                          <div className="flex flex-wrap gap-2">
                            {!soldOut && (
                              <button
                                type="button"
                                onClick={() => addToCart(stone, 1)}
                                className="gem-glow-solid inline-flex cursor-pointer items-center gap-1.5 bg-[#171717] px-3 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#F8F5EF] uppercase hover:bg-[#A88B59] dark:bg-[#D6C3A1] dark:text-[#141413]"
                              >
                                <ShoppingBag className="h-3 w-3" /> Add to Bag
                              </button>
                            )}
                            <Link
                              to={`/product/${stone.id}`}
                              onClick={() => setDrawerOpen(false)}
                              className="inline-flex items-center gap-1 border border-[#D6CEC0] bg-white px-3 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#171717] uppercase hover:border-[#A88B59] hover:text-[#A88B59] dark:border-[#2B2926] dark:bg-[#1E1D1B] dark:text-[#F4F1EA]"
                            >
                              Dossier <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
