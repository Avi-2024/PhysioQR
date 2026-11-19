import { safeLocalStorage, safeSessionStorage } from './safe-storage';

const ACCESS_TOKEN_KEY = 'rc_token';

export const getAccessToken = (): string | null => {
  const token = safeLocalStorage.getItem(ACCESS_TOKEN_KEY) || safeSessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (token === 'mock-jwt-token-xyz') {
    clearTokens();
    return null;
  }
  return token;
};

export const setAccessToken = (token: string): void => {
  safeLocalStorage.setItem(ACCESS_TOKEN_KEY, token);
  safeSessionStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const clearTokens = (): void => {
  safeLocalStorage.removeItem(ACCESS_TOKEN_KEY);
  safeSessionStorage.removeItem(ACCESS_TOKEN_KEY);
};
