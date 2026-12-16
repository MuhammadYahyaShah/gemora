import React, { createContext, useContext, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { Product } from '../types';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistIds: Set<number>;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<'added' | 'removed' | 'unauthenticated' | 'error'>;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistIds: new Set(),
  isWishlisted: () => false,
  toggleWishlist: async () => 'unauthenticated',
});

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [optimisticOverrides, setOptimisticOverrides] = useState<Record<number, boolean>>({});

  const { data: items = [] } = useQuery({
    queryKey: ['wishlist', user?.email],
    enabled: Boolean(user),
    queryFn: async () => (await api.get<Product[]>('/users/wishlist')).data,
  });

  const serverIds = new Set(items.map((item) => item.id));

  const isWishlisted = (productId: number) => {
    if (productId in optimisticOverrides) {
      return optimisticOverrides[productId];
    }
    return serverIds.has(productId);
  };

  const wishlistIds = new Set<number>(serverIds);
  Object.entries(optimisticOverrides).forEach(([idStr, val]) => {
    const id = Number(idStr);
    if (val) wishlistIds.add(id);
    else wishlistIds.delete(id);
  });

  const toggleMutation = useMutation({
    mutationFn: async (productId: number) =>
      (await api.post<Product[]>(`/users/wishlist/${productId}`)).data,
    onSuccess: (updatedList, productId) => {
      queryClient.setQueryData(['wishlist', user?.email], updatedList);
      queryClient.setQueryData(['wishlist'], updatedList);
      setOptimisticOverrides((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    },
    onError: (err, productId) => {
      console.error('Wishlist toggle failed:', err);
      setOptimisticOverrides((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    },
  });

  const toggleWishlist = async (
    productId: number
  ): Promise<'added' | 'removed' | 'unauthenticated' | 'error'> => {
    if (!user) return 'unauthenticated';
    const nextState = !isWishlisted(productId);
    setOptimisticOverrides((prev) => ({ ...prev, [productId]: nextState }));
    try {
      await toggleMutation.mutateAsync(productId);
      return nextState ? 'added' : 'removed';
    } catch {
      return 'error';
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistIds, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
