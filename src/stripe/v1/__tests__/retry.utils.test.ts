import {
  withRetry,
  withTimeout,
  isRetryableError,
  calculateDelay,
  sleep,
} from '../utils/retry';

describe('Retry Utils', () => {
  describe('isRetryableError', () => {
    it('should return true for connection errors', () => {
      expect(isRetryableError({ code: 'ECONNRESET' })).toBe(true);
      expect(isRetryableError({ code: 'ETIMEDOUT' })).toBe(true);
      expect(isRetryableError({ code: 'ECONNREFUSED' })).toBe(true);
    });

    it('should return true for retryable status codes', () => {
      expect(isRetryableError({ statusCode: 429 })).toBe(true);
      expect(isRetryableError({ statusCode: 500 })).toBe(true);
      expect(isRetryableError({ statusCode: 502 })).toBe(true);
      expect(isRetryableError({ statusCode: 503 })).toBe(true);
    });

    it('should return true for Stripe rate limit errors', () => {
      expect(isRetryableError({ type: 'StripeRateLimitError' })).toBe(true);
      expect(isRetryableError({ type: 'StripeConnectionError' })).toBe(true);
    });

    it('should return false for non-retryable errors', () => {
      expect(isRetryableError({ code: 'INVALID' })).toBe(false);
      expect(isRetryableError({ statusCode: 400 })).toBe(false);
      expect(isRetryableError({ type: 'StripeCardError' })).toBe(false);
    });
  });

  describe('calculateDelay', () => {
    it('should calculate exponential backoff', () => {
      const initialDelay = 1000;
      const maxDelay = 10000;
      const multiplier = 2;

      const delay1 = calculateDelay(1, initialDelay, maxDelay, multiplier);
      const delay2 = calculateDelay(2, initialDelay, maxDelay, multiplier);
      const delay3 = calculateDelay(3, initialDelay, maxDelay, multiplier);

      // التأخير يجب أن يزيد (مع الأخذ بعين الاعتبار jitter)
      expect(delay1).toBeGreaterThanOrEqual(initialDelay * 0.7);
      expect(delay1).toBeLessThanOrEqual(initialDelay * 1.3);
      expect(delay2).toBeGreaterThan(delay1 * 0.7);
    });

    it('should not exceed max delay', () => {
      const delay = calculateDelay(10, 1000, 5000, 2);
      expect(delay).toBeLessThanOrEqual(5000);
    });
  });

  describe('sleep', () => {
    it('should wait for specified time', async () => {
      const start = Date.now();
      await sleep(100);
      const elapsed = Date.now() - start;

      expect(elapsed).toBeGreaterThanOrEqual(90);
      expect(elapsed).toBeLessThan(200);
    });
  });

  describe('withRetry', () => {
    it('should succeed on first attempt', async () => {
      const operation = jest.fn().mockResolvedValue('success');

      const result = await withRetry(operation);

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and succeed', async () => {
      const operation = jest
        .fn()
        .mockRejectedValueOnce({ code: 'ECONNRESET' })
        .mockResolvedValue('success');

      const result = await withRetry(operation, {
        maxRetries: 3,
        initialDelay: 10,
      });

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should throw after max retries', async () => {
      const error = { code: 'ECONNRESET' };
      const operation = jest.fn().mockRejectedValue(error);

      await expect(
        withRetry(operation, {
          maxRetries: 2,
          initialDelay: 10,
        })
      ).rejects.toEqual(error);

      expect(operation).toHaveBeenCalledTimes(3); // initial + 2 retries
    });

    it('should not retry non-retryable errors', async () => {
      const error = { statusCode: 400 };
      const operation = jest.fn().mockRejectedValue(error);

      await expect(
        withRetry(operation, { maxRetries: 3 })
      ).rejects.toEqual(error);

      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should call onRetry callback', async () => {
      const onRetry = jest.fn();
      const operation = jest
        .fn()
        .mockRejectedValueOnce({ code: 'ECONNRESET' })
        .mockResolvedValue('success');

      await withRetry(operation, {
        maxRetries: 3,
        initialDelay: 10,
        onRetry,
      });

      expect(onRetry).toHaveBeenCalledTimes(1);
      expect(onRetry).toHaveBeenCalledWith({ code: 'ECONNRESET' }, 1);
    });
  });

  describe('withTimeout', () => {
    it('should complete within timeout', async () => {
      const operation = async () => {
        await sleep(50);
        return 'success';
      };

      const result = await withTimeout(operation, 200);
      expect(result).toBe('success');
    });

    it('should throw on timeout', async () => {
      const operation = async () => {
        await sleep(500);
        return 'success';
      };

      await expect(withTimeout(operation, 100)).rejects.toThrow('Operation timed out');
    });

    it('should use custom timeout message', async () => {
      const operation = async () => {
        await sleep(500);
        return 'success';
      };

      await expect(
        withTimeout(operation, 100, 'Custom timeout message')
      ).rejects.toThrow('Custom timeout message');
    });
  });
});
