import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { AuthUser } from '@/types';
import { clearTokens, getAccessToken, setAccessToken } from '@/lib/auth-storage';
import { safeLocalStorage, safeSessionStorage } from '@/lib/safe-storage';
import { queryClient } from '@/app/query-client';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_STORAGE_KEY = 'rc_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<AuthUser | null>(() => {
    if (!getAccessToken()) {
      safeLocalStorage.removeItem(USER_STORAGE_KEY);
      safeSessionStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }
    const stored = safeLocalStorage.getItem(USER_STORAGE_KEY) || safeSessionStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const login = (userData: AuthUser, token: string) => {
    setAccessToken(token);
    safeLocalStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    safeSessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUserState(userData);
  };

  const logout = () => {
    clearTokens();
    safeLocalStorage.removeItem(USER_STORAGE_KEY);
    safeSessionStorage.removeItem(USER_STORAGE_KEY);
    queryClient.clear();
    setUserState(null);
  };

  const setUser = (userData: AuthUser | null) => {
    if (userData) {
      safeLocalStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      safeSessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    } else {
      safeLocalStorage.removeItem(USER_STORAGE_KEY);
      safeSessionStorage.removeItem(USER_STORAGE_KEY);
    }
    setUserState(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthStore = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthStore must be used within an AuthProvider');
  }
  return context;
};
