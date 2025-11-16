/**
 * Client-side caching hook for API data
 * Reduces API calls and improves perceived performance
 */

import { useState, useEffect, useCallback } from 'react';
import { getCache, setCache } from '@/lib/cache';

interface UseCacheOptions<T> {
  key: string;
  fetcher: () => Promise<T>;
  expiresInMs?: number;
  revalidateOnMount?: boolean;
}

interface UseCacheReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching data with client-side caching
 */
export function useClientCache<T>({
  key,
  fetcher,
  expiresInMs = 300000, // 5 minutes default
  revalidateOnMount = false,
}: UseCacheOptions<T>): UseCacheReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Try cache first
      const cached = getCache<T>(key);
      if (cached && !revalidateOnMount) {
        setData(cached);
        setLoading(false);
        return;
      }

      // Fetch fresh data
      const freshData = await fetcher();
      setData(freshData);
      setCache(key, freshData, expiresInMs);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch data'));
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, expiresInMs, revalidateOnMount]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}

/**
 * Hook for prefetching data in the background
 */
export function usePrefetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  expiresInMs: number = 300000
) {
  useEffect(() => {
    const prefetch = async () => {
      const cached = getCache<T>(key);
      if (!cached) {
        try {
          const data = await fetcher();
          setCache(key, data, expiresInMs);
        } catch (error) {
          console.error('Prefetch failed:', error);
        }
      }
    };

    // Prefetch after a short delay to not block initial render
    const timer = setTimeout(prefetch, 100);
    return () => clearTimeout(timer);
  }, [key, fetcher, expiresInMs]);
}
