// Client-side caching utilities using localStorage and sessionStorage

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresIn: number;
}

/**
 * Cache data in localStorage with expiration
 */
export function setCache<T>(key: string, data: T, expiresInMs: number = 3600000): void {
  if (typeof window === 'undefined') return;

  try {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      expiresIn: expiresInMs,
    };
    localStorage.setItem(key, JSON.stringify(item));
  } catch (error) {
    console.error('Error setting cache:', error);
  }
}

/**
 * Get cached data from localStorage
 */
export function getCache<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const item = localStorage.getItem(key);
    if (!item) return null;

    const cached: CacheItem<T> = JSON.parse(item);
    const now = Date.now();

    // Check if cache has expired
    if (now - cached.timestamp > cached.expiresIn) {
      localStorage.removeItem(key);
      return null;
    }

    return cached.data;
  } catch (error) {
    console.error('Error getting cache:', error);
    return null;
  }
}

/**
 * Remove specific cache item
 */
export function removeCache(key: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing cache:', error);
  }
}

/**
 * Clear all cache
 */
export function clearCache(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}

/**
 * Session storage utilities (cleared when tab closes)
 */
export const sessionCache = {
  set<T>(key: string, data: T): void {
    if (typeof window === 'undefined') return;

    try {
      sessionStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error setting session cache:', error);
    }
  },

  get<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;

    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error getting session cache:', error);
      return null;
    }
  },

  remove(key: string): void {
    if (typeof window === 'undefined') return;

    try {
      sessionStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing session cache:', error);
    }
  },

  clear(): void {
    if (typeof window === 'undefined') return;

    try {
      sessionStorage.clear();
    } catch (error) {
      console.error('Error clearing session cache:', error);
    }
  },
};

/**
 * Fetch with cache
 * Fetches data from API and caches it
 */
export async function fetchWithCache<T>(
  url: string,
  cacheKey: string,
  expiresInMs: number = 3600000,
  options?: RequestInit
): Promise<T> {
  // Try to get from cache first
  const cached = getCache<T>(cacheKey);
  if (cached) {
    return cached;
  }

  // Fetch from API
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();

  // Cache the result
  setCache(cacheKey, data, expiresInMs);

  return data;
}

/**
 * Preload and cache critical resources
 */
export function preloadResources(urls: string[]): void {
  if (typeof window === 'undefined') return;

  urls.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  });
}

/**
 * Check if cache is available
 */
export function isCacheAvailable(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const test = '__cache_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Get cache size in bytes
 */
export function getCacheSize(): number {
  if (typeof window === 'undefined') return 0;

  try {
    let total = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  } catch (error) {
    console.error('Error calculating cache size:', error);
    return 0;
  }
}

/**
 * Format cache size for display
 */
export function formatCacheSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

