import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QueryParams } from '@sanity/client';

import { buildCacheKey, readCache, writeCache } from '@/lib/queryCache';
import { isSanityConfigured, sanityClient } from '@/lib/sanity/client';
import { retryWithBackoff } from '@/lib/retry';

type QueryState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  configured: boolean;
  retryCount: number;
};

type UseSanityQueryOptions = {
  /** Whether the query should be executed (default: true) */
  enabled?: boolean;
  /** Maximum number of retry attempts (default: 3) */
  maxRetries?: number;
  /** Initial delay between retries in ms (default: 1000) */
  retryDelay?: number;
};

export function useSanityQuery<T>(
  query: string,
  params?: Record<string, unknown>,
  options?: UseSanityQueryOptions
): QueryState<T> {
  const { enabled = true, maxRetries = 3, retryDelay = 1000 } = options ?? {};
  const configured = isSanityConfigured() && enabled;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<Error | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const paramsKey = params ? JSON.stringify(params) : '';
  const queryParams = useMemo(
    () => (paramsKey ? (JSON.parse(paramsKey) as QueryParams) : undefined),
    [paramsKey]
  );
  const cacheKey = useMemo(
    () => buildCacheKey('sanity', query + '::' + paramsKey),
    [query, paramsKey]
  );

  const fetchData = useCallback(async () => {
    if (!configured) return;

    let hasCachedData = false;
    try {
      const cached = await readCache<T>(cacheKey);
      if (cached && cached.data != null) {
        setData(cached.data);
        setError(null);
        setLoading(false);
        hasCachedData = true;
      }
    } catch {}

    try {
      const result = await retryWithBackoff(
        () =>
          queryParams ? sanityClient.fetch<T>(query, queryParams) : sanityClient.fetch<T>(query),
        {
          maxRetries,
          initialDelayMs: retryDelay,
          onRetry: (err, attempt, delayMs) => {
            setRetryCount(attempt);
            console.log(
              `[useSanityQuery] Retry attempt ${attempt}/${maxRetries} after ${Math.round(delayMs)}ms`,
              err instanceof Error ? err.message : String(err)
            );
          },
        }
      );
      setData(result);
      setError(null);
      setRetryCount(0);
      if (result != null) {
        writeCache(cacheKey, result);
      }
    } catch (err) {
      setRetryCount(0);
      if (!hasCachedData) {
        setError(err instanceof Error ? err : new Error('Failed to load data'));
      }
    } finally {
      setLoading(false);
    }
  }, [cacheKey, configured, query, queryParams, maxRetries, retryDelay]);

  useEffect(() => {
    // Defer past the effect's synchronous execution so the async fetch's
    // setState calls land in a normal callback phase (avoids a cascading
    // render on mount).
    const task = setTimeout(fetchData, 0);
    return () => clearTimeout(task);
  }, [fetchData]);

  const refresh = useCallback(async () => {
    if (!configured) return;
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  }, [configured, fetchData]);

  return { data, loading, error, refreshing, refresh, configured, retryCount };
}
