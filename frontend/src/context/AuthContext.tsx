import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    address?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('gemora_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<User>('/auth/me');
      setUser(res.data);
    } catch {
      localStorage.removeItem('gemora_access_token');
      localStorage.removeItem('gemora_refresh_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('gemora_access_token', res.data.access_token);
    localStorage.setItem('gemora_refresh_token', res.data.refresh_token);
    const me = await api.get<User>('/auth/me');
    setUser(me.data);
    return me.data;
  };

  const register = async (payload: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    address?: string;
  }): Promise<User> => {
    await api.post('/auth/register', payload);
    return login(payload.email, payload.password);
  };

  const logout = () => {
    localStorage.removeItem('gemora_access_token');
    localStorage.removeItem('gemora_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
