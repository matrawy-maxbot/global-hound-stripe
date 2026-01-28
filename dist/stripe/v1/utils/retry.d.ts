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
 * التحقق من إمكانية إعادة المحاولة
 */
export declare function isRetryableError(error: any): boolean;
/**
 * حساب التأخير مع Exponential Backoff
 */
export declare function calculateDelay(attempt: number, initialDelay: number, maxDelay: number, backoffMultiplier: number): number;
/**
 * تنفيذ عملية مع إعادة المحاولة
 */
export declare function withRetry<T>(operation: () => Promise<T>, options?: RetryOptions): Promise<T>;
/**
 * Promise-based sleep
 */
export declare function sleep(ms: number): Promise<void>;
/**
 * تنفيذ عملية مع timeout
 */
export declare function withTimeout<T>(operation: () => Promise<T>, timeoutMs: number, timeoutMessage?: string): Promise<T>;
/**
 * تنفيذ عملية مع retry و timeout
 */
export declare function withRetryAndTimeout<T>(operation: () => Promise<T>, retryOptions?: RetryOptions, timeoutMs?: number): Promise<T>;
/**
 * Decorator للـ retry (للاستخدام مع classes)
 */
export declare function Retry(options?: RetryOptions): (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
declare const _default: {
    withRetry: typeof withRetry;
    withTimeout: typeof withTimeout;
    withRetryAndTimeout: typeof withRetryAndTimeout;
    isRetryableError: typeof isRetryableError;
    calculateDelay: typeof calculateDelay;
    sleep: typeof sleep;
    Retry: typeof Retry;
};
export default _default;
//# sourceMappingURL=retry.d.ts.map