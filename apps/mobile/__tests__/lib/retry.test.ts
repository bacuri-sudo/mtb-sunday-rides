/**
 * Tests for retry logic with exponential backoff
 *
 * NOTE: Jest is not yet configured in this project.
 * To run these tests:
 * 1. Install Jest: npm install --save-dev jest @types/jest ts-jest @testing-library/react-native
 * 2. Add jest.config.js
 * 3. Run: npm test
 */

import { retryWithBackoff, createRetryWrapper } from '../../lib/retry';

describe('retryWithBackoff', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should succeed on first attempt', async () => {
    const mockFn = jest.fn().mockResolvedValue('success');
    const result = await retryWithBackoff(mockFn);

    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('should retry on failure and eventually succeed', async () => {
    const mockFn = jest
      .fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValue('success');

    const result = await retryWithBackoff(mockFn, {
      maxRetries: 3,
      initialDelayMs: 10, // Fast for testing
    });

    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(3);
  });

  it('should throw after max retries exhausted', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Network error'));

    await expect(
      retryWithBackoff(mockFn, {
        maxRetries: 2,
        initialDelayMs: 10,
      })
    ).rejects.toThrow('Network error');

    expect(mockFn).toHaveBeenCalledTimes(3); // initial + 2 retries
  });

  it('should not retry on 4xx client errors', async () => {
    const clientError = Object.assign(new Error('Bad request'), {
      statusCode: 400,
    });
    const mockFn = jest.fn().mockRejectedValue(clientError);

    await expect(
      retryWithBackoff(mockFn, {
        maxRetries: 3,
        initialDelayMs: 10,
      })
    ).rejects.toThrow('Bad request');

    expect(mockFn).toHaveBeenCalledTimes(1); // No retries
  });

  it('should retry on 5xx server errors', async () => {
    const serverError = Object.assign(new Error('Internal server error'), {
      statusCode: 500,
    });
    const mockFn = jest.fn().mockRejectedValueOnce(serverError).mockResolvedValue('success');

    const result = await retryWithBackoff(mockFn, {
      maxRetries: 2,
      initialDelayMs: 10,
    });

    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(2);
  });

  it('should call onRetry callback', async () => {
    const mockFn = jest.fn().mockRejectedValueOnce(new Error('Fail')).mockResolvedValue('success');
    const onRetry = jest.fn();

    await retryWithBackoff(mockFn, {
      maxRetries: 2,
      initialDelayMs: 10,
      onRetry,
    });

    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenCalledWith(
      expect.any(Error),
      1, // attempt number
      expect.any(Number) // delay
    );
  });

  it('should respect custom shouldRetry logic', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Custom error'));
    const shouldRetry = jest.fn().mockReturnValue(false);

    await expect(
      retryWithBackoff(mockFn, {
        maxRetries: 3,
        initialDelayMs: 10,
        shouldRetry,
      })
    ).rejects.toThrow('Custom error');

    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(shouldRetry).toHaveBeenCalledWith(expect.any(Error), 1);
  });

  it('should apply exponential backoff', async () => {
    const mockFn = jest
      .fn()
      .mockRejectedValueOnce(new Error('Fail'))
      .mockRejectedValueOnce(new Error('Fail'))
      .mockResolvedValue('success');
    const delays: number[] = [];

    await retryWithBackoff(mockFn, {
      maxRetries: 3,
      initialDelayMs: 100,
      backoffMultiplier: 2,
      onRetry: (_err, _attempt, delayMs) => delays.push(delayMs),
    });

    // First retry ~100ms, second retry ~200ms (with jitter)
    expect(delays[0]).toBeGreaterThan(70);
    expect(delays[0]).toBeLessThan(130);
    expect(delays[1]).toBeGreaterThan(150);
    expect(delays[1]).toBeLessThan(250);
  });

  it('should respect maxDelayMs cap', async () => {
    const mockFn = jest.fn().mockRejectedValueOnce(new Error('Fail')).mockResolvedValue('success');
    const delays: number[] = [];

    await retryWithBackoff(mockFn, {
      maxRetries: 2,
      initialDelayMs: 5000,
      maxDelayMs: 1000,
      onRetry: (_err, _attempt, delayMs) => delays.push(delayMs),
    });

    // Should be capped at 1000ms (plus jitter)
    expect(delays[0]).toBeLessThan(1250);
  });
});

describe('createRetryWrapper', () => {
  it('should create a wrapper with preset options', async () => {
    const wrapper = createRetryWrapper({ maxRetries: 5, initialDelayMs: 50 });
    const mockFn = jest.fn().mockRejectedValueOnce(new Error('Fail')).mockResolvedValue('success');

    const result = await wrapper(mockFn);

    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(2);
  });

  it('should allow overriding options', async () => {
    const wrapper = createRetryWrapper({ maxRetries: 1 });
    const mockFn = jest.fn().mockRejectedValueOnce(new Error('Fail')).mockResolvedValue('success');

    const result = await wrapper(mockFn, { maxRetries: 3 });

    expect(result).toBe('success');
  });
});
