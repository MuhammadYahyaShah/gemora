import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Loader2, Sparkles, Upload, X, AlertCircle } from 'lucide-react';
import { api, formatPKR } from '../api/client';
import { ImageSearchPrediction } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const VisualSearchModal: React.FC<Props> = ({ open, onClose }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImageSearchPrediction | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post<ImageSearchPrediction>('/ai/image-search', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not analyze image. Please try another photograph.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07140F]/80 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#B69356] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 text-[#6B655C] hover:text-[#111513]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-[#8A6B36]">
          <Camera className="h-4 w-4" />
          <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">Visual Stone Match</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#111513]">Identify by Gemstone Photograph</h2>
        <p className="mt-1 text-xs text-[#5E584F]">
          Upload a photograph of a ring, loose stone, or crystal to match similar specimens in the Peshawar vault.
        </p>

        <label className="mt-6 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#B69356] bg-white p-7 transition hover:bg-[#F3EFE8]">
          {preview ? (
            <img src={preview} alt="Uploaded query" className="max-h-48 object-contain" />
          ) : (
            <>
              <Upload className="h-7 w-7 text-[#0B1F17]" />
              <span className="mt-2.5 text-xs font-semibold tracking-[0.14em] text-[#111513] uppercase">
                Select Specimen Photograph
              </span>
              <span className="mt-1 text-[11px] text-[#787166]">JPG, PNG, or WebP up to 8MB</span>
            </>
          )}
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>

        {loading && (
          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#0B1F17] uppercase">
            <Loader2 className="h-4 w-4 animate-spin" /> Analyzing Hue &amp; Facet Geometry...
          </div>
        )}

        {error && (
          <div className="mt-4 border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">{error}</div>
        )}

        {result && (
          <div className="mt-6 space-y-5">
            <div className="border border-[#B69356] bg-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#8A6B36]" />
                  <span className="text-xs font-semibold text-[#111513]">
                    Likely Variety: <span className="text-[#0B1F17]">{result.predicted_category}</span>
                  </span>
                </div>
                <span className="bg-[#0B1F17] px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#E5C98B] uppercase">
                  {Math.round(result.confidence * 100)}% Match
                </span>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[11px] text-[#6B655C]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6B36]" />
                {result.disclaimer}
              </p>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.2em] text-[#4A463F] uppercase">
                Matching Vault Specimens ({result.similar_products.length})
              </h4>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.similar_products.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 border border-[#E5DFD5] bg-white p-2.5 transition hover:border-[#0B1F17]"
                  >
                    <img
                      src={p.images?.[0] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300'}
                      alt={p.name}
                      className="h-14 w-14 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-semibold text-[#111513]">{p.name}</p>
                      <p className="text-[11px] text-[#6B655C]">
                        {p.weight_carats} ct • {p.origin.split(',')[0]}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-[#0B1F17]">{formatPKR(p.price_pkr)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
