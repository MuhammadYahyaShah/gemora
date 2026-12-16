import React from 'react';
import { Award, FileCheck2, Printer, ShieldCheck, X } from 'lucide-react';
import { Product } from '../types';
import { getGemologicalProfile } from '../utils/gemologicalData';
import { resolveProductImage } from '../utils/gemImages';

interface GemologicalDossierModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
}

export const GemologicalDossierModal: React.FC<GemologicalDossierModalProps> = ({
  open,
  onClose,
  product,
}) => {
  if (!open) return null;

  const profile = getGemologicalProfile(product.gemstone_type);
  const serialId = `GMR-PSH-${String(product.id).padStart(4, '0')}`;
  const issueDate = new Date(product.created_at || Date.now()).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/75 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#D6C3A1] bg-[#F8F5EF] p-6 text-[#171717] shadow-2xl sm:p-10 dark:border-[#3A352D] dark:bg-[#181716] dark:text-[#F4F1EA] print:max-h-none print:border-2 print:border-[#171717] print:bg-white print:text-[#171717] print:shadow-none"
      >
        {/* Top Action Bar (Hidden when printing) */}
        <div className="mb-6 flex items-center justify-between border-b border-[#E7E1D6] pb-4 dark:border-[#2B2926] print:hidden">
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
            <FileCheck2 className="h-3.5 w-3.5" /> Official Vault Archive Dossier
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="gem-glow inline-flex cursor-pointer items-center gap-1.5 border border-[#171717] bg-[#171717] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#F8F5EF] uppercase transition-colors hover:bg-[#A88B59] hover:border-[#A88B59] dark:border-[#D6C3A1] dark:bg-[#D6C3A1] dark:text-[#141413]"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Dossier"
              className="cursor-pointer p-1.5 text-[#858078] transition-colors hover:text-[#171717] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate Inner Frame */}
        <div className="border border-[#D6CEC0] bg-white p-6 sm:p-8 dark:border-[#2B2926] dark:bg-[#1E1D1B] print:border-[#A88B59] print:bg-white">
          {/* Maison Letterhead */}
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E7E1D6] pb-5 sm:flex-row sm:items-center dark:border-[#2B2926]">
            <div>
              <p className="font-brand text-2xl tracking-[0.28em] text-[#171717] dark:text-[#F4F1EA] print:text-[#171717]">
                GEMORA
              </p>
              <p className="mt-0.5 text-[10px] font-medium tracking-[0.2em] text-[#A88B59] uppercase">
                Peshawar Lapidary House &amp; Natural Vault
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[10px] tracking-[0.18em] text-[#858078] uppercase">Dossier Serial</p>
              <p className="font-mono text-sm font-semibold tracking-wider text-[#171717] dark:text-[#D6C3A1] print:text-[#171717]">
                {serialId}
              </p>
              <p className="mt-0.5 text-[10px] text-[#858078]">Cataloged: {issueDate}</p>
            </div>
          </div>

          {/* Specimen Header + Thumbnail */}
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="h-24 w-24 shrink-0 overflow-hidden border border-[#E7E1D6] bg-[#F1ECE1] dark:border-[#2B2926]">
              <img
                src={resolveProductImage(product)}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div>
              <span className="inline-block bg-[#F8F5EF] px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.2em] text-[#A88B59] uppercase dark:bg-[#141413]">
                {product.gemstone_type} • {product.origin}
              </span>
              <h3 className="font-display mt-1.5 text-2xl font-normal text-[#171717] sm:text-3xl dark:text-[#F4F1EA] print:text-[#171717]">
                {product.name}
              </h3>
              <p className="mt-1 text-xs text-[#858078]">
                {product.certification
                  ? `Accompanied by ${product.certification}`
                  : 'Inspected under 10x Darkfield & Refractometer Verification'}
              </p>
            </div>
          </div>

          {/* Optical & Physical Mineralogical Ledger */}
          <div className="mt-6 border-t border-[#E7E1D6] pt-5 dark:border-[#2B2926]">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.22em] text-[#A88B59] uppercase">
              Mineralogical &amp; Optical Examination
            </p>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-2.5 text-xs sm:grid-cols-2">
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Mineral Species</dt>
                <dd className="font-medium text-right">{profile.species}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Carat Weight</dt>
                <dd className="font-medium">{product.weight_carats} ct</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Color &amp; Saturation</dt>
                <dd className="font-medium">{product.color || 'Natural Hue'}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Lapidary Cut</dt>
                <dd className="font-medium">{product.cut}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Refractive Index</dt>
                <dd className="font-medium">{profile.refractiveIndex}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Specific Gravity</dt>
                <dd className="font-medium">{profile.specificGravity}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Mohs Hardness</dt>
                <dd className="font-medium">{profile.mohsHardness}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Crystal System</dt>
                <dd className="font-medium">{profile.crystalSystem}</dd>
              </div>
              <div className="flex justify-between border-b border-[#F1ECE1] py-2 sm:col-span-2 dark:border-[#2B2926]">
                <dt className="text-[#858078]">Provenance &amp; Treatment Disclosure</dt>
                <dd className="font-semibold text-[#A88B59]">
                  {product.origin} — {product.treatment}
                </dd>
              </div>
            </dl>
          </div>

          {/* Curator Attestation Footer */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#E7E1D6] pt-5 sm:flex-row sm:items-end dark:border-[#2B2926]">
            <div className="max-w-md text-[11px] leading-relaxed text-[#858078]">
              <p className="flex items-center gap-1.5 font-semibold text-[#171717] dark:text-[#F4F1EA] print:text-[#171717]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#A88B59]" /> Gemora Provenance Guarantee
              </p>
              <p className="mt-1">
                Verified natural earth-mined specimen sourced directly from highland mining districts and examined at Namak Mandi Gem Quarter, Peshawar.
              </p>
            </div>
            <div className="flex items-center gap-2 border border-[#D6C3A1] px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#A88B59] uppercase">
              <Award className="h-4 w-4" /> Vault Authenticated
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
