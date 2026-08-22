import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook for debouncing a value
 *
 * Delays updating the debounced value until the input has stopped changing
 * for the specified delay. Useful for expensive operations like search filters.
 *
 * @param value - The value to debounce
 * @param delayMs - Delay in milliseconds (default: 300)
 * @returns The debounced value
 *
 * @example
 * ```typescript
 * const [searchQuery, setSearchQuery] = useState('');
 * const debouncedQuery = useDebounce(searchQuery, 300);
 *
 * // UI updates immediately
 * <TextInput value={searchQuery} onChangeText={setSearchQuery} />
 *
 * // Expensive operation only happens after 300ms of no typing
 * useEffect(() => {
 *   performExpensiveSearch(debouncedQuery);
 * }, [debouncedQuery]);
 * ```
 */
export function useDebounce<T>(value: T, delayMs: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Set up the timeout to update debounced value
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    // Clean up the timeout if value changes before delay completes
    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debouncedValue;
}

/**
 * Custom hook for debouncing with cancel support
 *
 * Returns the debounced value and a cancel function to immediately
 * apply the latest value (useful for "clear" or "reset" actions).
 *
 * @param value - The value to debounce
 * @param delayMs - Delay in milliseconds (default: 300)
 * @returns Tuple of [debouncedValue, cancelDebounce]
 *
 * @example
 * ```typescript
 * const [query, setQuery] = useState('');
 * const [debouncedQuery, cancelDebounce] = useDebounceWithCancel(query, 300);
 *
 * const handleClear = () => {
 *   setQuery('');
 *   cancelDebounce(); // Immediately apply empty string
 * };
 * ```
 */
export function useDebounceWithCancel<T>(value: T, delayMs: number = 300): [T, () => void] {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, delayMs]);

  const cancel = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setDebouncedValue(value);
  };

  return [debouncedValue, cancel];
}

/**
 * Creates a debounced callback function
 *
 * The function will only execute after the specified delay has passed
 * since the last invocation. Useful for event handlers like onScroll.
 *
 * @param callback - Function to debounce
 * @param delayMs - Delay in milliseconds (default: 300)
 * @returns Debounced function
 *
 * @example
 * ```typescript
 * const handleSearch = useDebouncedCallback((query: string) => {
 *   fetchResults(query);
 * }, 500);
 *
 * <TextInput onChangeText={handleSearch} />
 * ```
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delayMs: number = 300
): (...args: Parameters<T>) => void {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef(callback);

  // Update callback ref on each render to capture latest closure
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    // Clean up on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callbackRef.current(...args);
    }, delayMs);
  };
}
