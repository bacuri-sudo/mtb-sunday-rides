/**
 * Retry utility with exponential backoff
 *
 * Retries a function up to maxRetries times with exponentially increasing delays.
 * Useful for handling transient network failures.
 */

export type RetryOptions = {
  /** Maximum number of retry attempts (default: 3) */
  maxRetries?: number;
  /** Initial delay in milliseconds (default: 1000) */
  initialDelayMs?: number;
  /** Maximum delay between retries in milliseconds (default: 10000) */
  maxDelayMs?: number;
  /** Multiplier for exponential backoff (default: 2) */
  backoffMultiplier?: number;
  /** Function to determine if error should trigger retry (default: all errors) */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Callback invoked before each retry */
  onRetry?: (error: unknown, attempt: number, delayMs: number) => void;
};

/**
 * Default retry logic: retry on network errors, but not on client errors (4xx)
 */
function defaultShouldRetry(error: unknown): boolean {
  // Retry on network errors
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    // Common network error messages
    if (
      message.includes('network') ||
      message.includes('fetch') ||
      message.includes('timeout') ||
      message.includes('econnrefused') ||
      message.includes('enotfound')
    ) {
      return true;
    }
  }

  // Check HTTP status codes if available
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const statusCode = (error as { statusCode: number }).statusCode;
    // Retry on 5xx (server errors) and 429 (rate limit), but not 4xx (client errors)
    return statusCode >= 500 || statusCode === 429;
  }

  // Default: retry on unknown errors
  return true;
}

/**
 * Executes a function with retry logic and exponential backoff
 *
 * @param fn - Async function to execute
 * @param options - Retry configuration options
 * @returns Promise that resolves with the function result or rejects after all retries
 *
 * @example
 * ```typescript
 * const data = await retryWithBackoff(
 *   () => sanityClient.fetch(query),
 *   { maxRetries: 3, onRetry: (err, attempt) => console.log(`Retry ${attempt}`) }
 * );
 * ```
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelayMs = 1000,
    maxDelayMs = 10000,
    backoffMultiplier = 2,
    shouldRetry = defaultShouldRetry,
    onRetry,
  } = options;

  let lastError: unknown;
  let attempt = 0;

  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      attempt++;

      // Check if we should retry
      const willRetry = attempt <= maxRetries && shouldRetry(error, attempt);

      if (!willRetry) {
        throw error;
      }

      // Calculate delay with exponential backoff
      const exponentialDelay = initialDelayMs * Math.pow(backoffMultiplier, attempt - 1);
      const delayMs = Math.min(exponentialDelay, maxDelayMs);

      // Add jitter (±25%) to prevent thundering herd
      const jitter = delayMs * 0.25 * (Math.random() * 2 - 1);
      const finalDelay = Math.max(0, delayMs + jitter);

      // Notify before retry
      onRetry?.(error, attempt, finalDelay);

      // Wait before retrying
      await sleep(finalDelay);
    }
  }

  // All retries exhausted
  throw lastError;
}

/**
 * Sleep utility for async delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Creates a retry wrapper with preset options
 *
 * @example
 * ```typescript
 * const fetchWithRetry = createRetryWrapper({ maxRetries: 5 });
 * const data = await fetchWithRetry(() => fetch(url));
 * ```
 */
export function createRetryWrapper(defaultOptions: RetryOptions) {
  return <T>(fn: () => Promise<T>, overrides?: RetryOptions): Promise<T> => {
    return retryWithBackoff(fn, { ...defaultOptions, ...overrides });
  };
}
