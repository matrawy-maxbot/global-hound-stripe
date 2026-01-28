import { RETRY_CONFIG } from '../config/stripe.config';

/**
 * خيارات إعادة المحاولة
 */
export interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  retryCondition?: (error: any) => boolean;
  onRetry?: (error: any, attempt: number) => void;
}

/**
 * أخطاء قابلة لإعادة المحاولة
 */
const RETRYABLE_ERROR_CODES = [
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EPIPE',
  'ENETUNREACH',
  'EAI_AGAIN',
];

const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];

/**
 * التحقق من إمكانية إعادة المحاولة
 */
export function isRetryableError(error: any): boolean {
  // أخطاء الشبكة
  if (error.code && RETRYABLE_ERROR_CODES.includes(error.code)) {
    return true;
  }

  // أخطاء HTTP
  if (error.statusCode && RETRYABLE_STATUS_CODES.includes(error.statusCode)) {
    return true;
  }

  // أخطاء Stripe
  if (error.type === 'StripeConnectionError' || error.type === 'StripeRateLimitError') {
    return true;
  }

  // أخطاء Rate Limiting
  if (error.message?.includes('rate limit') || error.message?.includes('too many requests')) {
    return true;
  }

  return false;
}

/**
 * حساب التأخير مع Exponential Backoff
 */
export function calculateDelay(
  attempt: number,
  initialDelay: number,
  maxDelay: number,
  backoffMultiplier: number
): number {
  const delay = initialDelay * Math.pow(backoffMultiplier, attempt - 1);
  // إضافة jitter لتجنب thundering herd
  const jitter = Math.random() * 0.3 * delay;
  return Math.min(delay + jitter, maxDelay);
}

/**
 * تنفيذ عملية مع إعادة المحاولة
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = RETRY_CONFIG.maxRetries,
    initialDelay = RETRY_CONFIG.initialDelay,
    maxDelay = RETRY_CONFIG.maxDelay,
    backoffMultiplier = RETRY_CONFIG.backoffMultiplier,
    retryCondition = isRetryableError,
    onRetry,
  } = options;

  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // التحقق من إمكانية إعادة المحاولة
      if (attempt > maxRetries || !retryCondition(error)) {
        throw error;
      }

      // حساب التأخير
      const delay = calculateDelay(attempt, initialDelay, maxDelay, backoffMultiplier);

      // إخطار بإعادة المحاولة
      if (onRetry) {
        onRetry(error, attempt);
      }

      console.log(
        `⚠️ Retry attempt ${attempt}/${maxRetries} after ${Math.round(delay)}ms - Error: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );

      // الانتظار قبل إعادة المحاولة
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Promise-based sleep
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * تنفيذ عملية مع timeout
 */
export async function withTimeout<T>(
  operation: () => Promise<T>,
  timeoutMs: number,
  timeoutMessage: string = 'Operation timed out'
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
  });

  return Promise.race([operation(), timeoutPromise]);
}

/**
 * تنفيذ عملية مع retry و timeout
 */
export async function withRetryAndTimeout<T>(
  operation: () => Promise<T>,
  retryOptions: RetryOptions = {},
  timeoutMs: number = 30000
): Promise<T> {
  return withRetry(
    () => withTimeout(operation, timeoutMs),
    retryOptions
  );
}

/**
 * Decorator للـ retry (للاستخدام مع classes)
 */
export function Retry(options: RetryOptions = {}) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      return withRetry(() => originalMethod.apply(this, args), options);
    };

    return descriptor;
  };
}

export default {
  withRetry,
  withTimeout,
  withRetryAndTimeout,
  isRetryableError,
  calculateDelay,
  sleep,
  Retry,
};
