import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, Product, RingMountingConfig } from '../types';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotalPKR: number;
  addToCart: (product: Product, quantity?: number, ringMounting?: RingMountingConfig) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = 'gemora_cart_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, quantity = 1, ringMounting?: RingMountingConfig) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock_quantity, existing.quantity + quantity);
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: nextQty, ringMounting: ringMounting ?? i.ringMounting }
            : i
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: Math.min(product.stock_quantity, quantity),
          ...(ringMounting?.enabled ? { ringMounting } : {}),
        },
      ];
    });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock_quantity, quantity) }
          : i
      )
    );
  };

  const removeFromCart = (productId: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalPKR = items.reduce((acc, i) => acc + (Number(i.product.price_pkr) + (i.ringMounting?.enabled ? i.ringMounting.feePkr : 0)) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, totalItems, subtotalPKR, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

