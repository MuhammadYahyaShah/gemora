import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product } from '../types';

interface CompareContextType {
  pinned: Product[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  isPinned: (productId: number) => boolean;
  toggleCompare: (product: Product) => void;
  removeCompare: (productId: number) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);
const STORAGE_KEY = 'gemora_compare_v1';

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pinned, setPinned] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pinned));
  }, [pinned]);

  const isPinned = (productId: number) => pinned.some((p) => p.id === productId);

  const toggleCompare = (product: Product) => {
    setPinned((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      const next = prev.length >= 3 ? [...prev.slice(1), product] : [...prev, product];
      return next;
    });
  };

  const removeCompare = (productId: number) => {
    setPinned((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCompare = () => {
    setPinned([]);
    setDrawerOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        pinned,
        drawerOpen,
        setDrawerOpen,
        isPinned,
        toggleCompare,
        removeCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
