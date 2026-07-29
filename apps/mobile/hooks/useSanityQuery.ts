import { useCallback, useEffect, useState } from 'react';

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

  const fetchData = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      setData(null);
      setError(null);
      return;
    }

    try {
      setError(null);
      const result = await sanityClient.fetch<T>(query, params ?? {});
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, [configured, query, paramsKey]);

  useEffect(() => {
    setLoading(configured);
    fetchData();
  }, [fetchData, configured]);

  const refresh = useCallback(async () => {
    if (!configured) return;
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [configured, fetchData]);

  return { data, loading, error, refreshing, refresh, configured };
}
