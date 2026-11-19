/**
 * Safari on iOS in Private Browsing mode or in embedded WebViews (WhatsApp,
 * Instagram, LinkedIn) throws `SecurityError` or `QuotaExceededError` on any
 * access to `localStorage` or `sessionStorage`.
 *
 * This safe wrapper intercepts those errors and transparently falls back to an
 * in-memory storage dictionary so the React application never crashes on boot.
 */
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const memoryLocalStorage = new MemoryStorage();
const memorySessionStorage = new MemoryStorage();

function getStorage(type: 'localStorage' | 'sessionStorage'): Storage {
  try {
    if (typeof window === 'undefined') {
      return type === 'localStorage' ? memoryLocalStorage : memorySessionStorage;
    }
    const storage = window[type];
    const testKey = '__storage_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    return storage;
  } catch {
    return type === 'localStorage' ? memoryLocalStorage : memorySessionStorage;
  }
}

export const safeLocalStorage: Storage = {
  get length() {
    try {
      return getStorage('localStorage').length;
    } catch {
      return memoryLocalStorage.length;
    }
  },
  clear() {
    try {
      getStorage('localStorage').clear();
    } catch {
      memoryLocalStorage.clear();
    }
  },
  getItem(key: string): string | null {
    try {
      return getStorage('localStorage').getItem(key);
    } catch {
      return memoryLocalStorage.getItem(key);
    }
  },
  key(index: number): string | null {
    try {
      return getStorage('localStorage').key(index);
    } catch {
      return memoryLocalStorage.key(index);
    }
  },
  removeItem(key: string): void {
    try {
      getStorage('localStorage').removeItem(key);
    } catch {
      memoryLocalStorage.removeItem(key);
    }
  },
  setItem(key: string, value: string): void {
    try {
      getStorage('localStorage').setItem(key, value);
    } catch {
      memoryLocalStorage.setItem(key, value);
    }
  },
};

export const safeSessionStorage: Storage = {
  get length() {
    try {
      return getStorage('sessionStorage').length;
    } catch {
      return memorySessionStorage.length;
    }
  },
  clear() {
    try {
      getStorage('sessionStorage').clear();
    } catch {
      memorySessionStorage.clear();
    }
  },
  getItem(key: string): string | null {
    try {
      return getStorage('sessionStorage').getItem(key);
    } catch {
      return memorySessionStorage.getItem(key);
    }
  },
  key(index: number): string | null {
    try {
      return getStorage('sessionStorage').key(index);
    } catch {
      return memorySessionStorage.key(index);
    }
  },
  removeItem(key: string): void {
    try {
      getStorage('sessionStorage').removeItem(key);
    } catch {
      memorySessionStorage.removeItem(key);
    }
  },
  setItem(key: string, value: string): void {
    try {
      getStorage('sessionStorage').setItem(key, value);
    } catch {
      memorySessionStorage.setItem(key, value);
    }
  },
};
