import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QueryParams } from '@sanity/client';

import { isSanityConfigured, sanityClient } from '@/lib/sanity/client';

type QueryState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  configured: boolean;
};

export function useSanityQuery<T>(
  query: string,
  params?: Record<string, unknown>,
  options?: { enabled?: boolean }
): QueryState<T> {
  const enabled = options?.enabled ?? true;
  const configured = isSanityConfigured() && enabled;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<Error | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const paramsKey = params ? JSON.stringify(params) : '';
  const queryParams = useMemo(
    () => (paramsKey ? (JSON.parse(paramsKey) as QueryParams) : undefined),
    [paramsKey]
  );

  const fetchData = useCallback(async () => {
    if (!configured) return;

    try {
      const result = queryParams
        ? await sanityClient.fetch<T>(query, queryParams)
        : await sanityClient.fetch<T>(query);
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, [configured, query, queryParams]);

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

  return { data, loading, error, refreshing, refresh, configured };
}
