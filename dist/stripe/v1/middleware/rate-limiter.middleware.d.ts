import type { Request, Response, NextFunction } from 'express';
/**
 * خيارات Rate Limiter
 */
interface RateLimitOptions {
    windowMs?: number;
    max?: number;
    message?: string;
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
    keyGenerator?: (req: Request) => string;
    /** تعطيل التحقق من IPv6 (للـ keyGenerator المخصص) */
    validate?: {
        xForwardedForHeader?: boolean;
        default?: boolean;
    };
}
/**
 * إنشاء Rate Limiter مخصص
 */
export declare function createRateLimiter(options?: RateLimitOptions): import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter عام للـ API
 * 100 طلب لكل 15 دقيقة
 */
export declare const generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter صارم للعمليات الحساسة (الدفع)
 * 10 طلبات لكل 5 دقائق
 */
export declare const paymentLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter للتسجيل وإنشاء العملاء
 * 5 طلبات لكل ساعة
 */
export declare const registrationLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter للـ Webhooks (أكثر تساهلاً لأن Stripe يرسل كثيراً)
 * 1000 طلب لكل دقيقة
 */
export declare const webhookLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter للقراءة (GET requests)
 * 200 طلب لكل 15 دقيقة
 */
export declare const readLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Rate Limiter باستخدام Redis (للـ Production)
 * يعمل عبر multiple instances
 */
export declare class RedisRateLimiter {
    private prefix;
    private windowMs;
    private max;
    constructor(prefix: string, windowMs?: number, max?: number);
    /**
     * Middleware للـ Rate Limiting
     */
    middleware(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
export declare const redisGeneralLimiter: RedisRateLimiter;
export declare const redisPaymentLimiter: RedisRateLimiter;
export declare const redisRegistrationLimiter: RedisRateLimiter;
declare const _default: {
    generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
    paymentLimiter: import("express-rate-limit").RateLimitRequestHandler;
    registrationLimiter: import("express-rate-limit").RateLimitRequestHandler;
    webhookLimiter: import("express-rate-limit").RateLimitRequestHandler;
    readLimiter: import("express-rate-limit").RateLimitRequestHandler;
    createRateLimiter: typeof createRateLimiter;
    RedisRateLimiter: typeof RedisRateLimiter;
    redisGeneralLimiter: RedisRateLimiter;
    redisPaymentLimiter: RedisRateLimiter;
    redisRegistrationLimiter: RedisRateLimiter;
};
export default _default;
//# sourceMappingURL=rate-limiter.middleware.d.ts.map