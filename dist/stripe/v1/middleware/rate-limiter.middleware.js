"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisRegistrationLimiter = exports.redisPaymentLimiter = exports.redisGeneralLimiter = exports.RedisRateLimiter = exports.readLimiter = exports.webhookLimiter = exports.registrationLimiter = exports.paymentLimiter = exports.generalLimiter = void 0;
exports.createRateLimiter = createRateLimiter;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const redis_1 = require("../../../cache/redis");
/**
 * رسائل الخطأ
 */
const RATE_LIMIT_MESSAGES = {
    general: 'Too many requests, please try again later.',
    payment: 'Too many payment attempts, please wait before trying again.',
    auth: 'Too many authentication attempts, please wait before trying again.',
    webhook: 'Too many webhook requests.',
};
/**
 * مولد المفتاح الافتراضي (IP + Customer ID إن وجد)
 */
const defaultKeyGenerator = (req) => {
    const customerId = req.cookies?.['customer'] || 'anonymous';
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    return `${ip}:${customerId}`;
};
/**
 * إنشاء Rate Limiter مخصص
 */
function createRateLimiter(options = {}) {
    return (0, express_rate_limit_1.default)({
        windowMs: options.windowMs || 15 * 60 * 1000, // 15 دقيقة افتراضياً
        max: options.max || 100, // 100 طلب لكل نافذة
        message: {
            error: {
                type: 'RATE_LIMIT_ERROR',
                message: options.message || RATE_LIMIT_MESSAGES.general,
                retryAfter: Math.ceil((options.windowMs || 15 * 60 * 1000) / 1000),
            },
        },
        standardHeaders: true, // Return rate limit info in headers
        legacyHeaders: false, // Disable X-RateLimit headers
        skipSuccessfulRequests: options.skipSuccessfulRequests || false,
        skipFailedRequests: options.skipFailedRequests || false,
        keyGenerator: options.keyGenerator || defaultKeyGenerator,
        // تعطيل جميع التحققات لأننا نستخدم keyGenerator مخصص يتعامل مع IP بشكل آمن
        validate: false,
        handler: (req, res) => {
            console.warn(`⚠️ Rate limit exceeded for: ${defaultKeyGenerator(req)}`);
            res.status(429).json({
                error: {
                    type: 'RATE_LIMIT_ERROR',
                    message: options.message || RATE_LIMIT_MESSAGES.general,
                },
            });
        },
    });
}
/**
 * Rate Limiter عام للـ API
 * 100 طلب لكل 15 دقيقة
 */
exports.generalLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: RATE_LIMIT_MESSAGES.general,
});
/**
 * Rate Limiter صارم للعمليات الحساسة (الدفع)
 * 10 طلبات لكل 5 دقائق
 */
exports.paymentLimiter = createRateLimiter({
    windowMs: 5 * 60 * 1000,
    max: 10,
    message: RATE_LIMIT_MESSAGES.payment,
});
/**
 * Rate Limiter للتسجيل وإنشاء العملاء
 * 5 طلبات لكل ساعة
 */
exports.registrationLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: RATE_LIMIT_MESSAGES.auth,
});
/**
 * Rate Limiter للـ Webhooks (أكثر تساهلاً لأن Stripe يرسل كثيراً)
 * 1000 طلب لكل دقيقة
 */
exports.webhookLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 1000,
    message: RATE_LIMIT_MESSAGES.webhook,
    keyGenerator: () => 'stripe-webhook', // مفتاح واحد لكل Webhooks
});
/**
 * Rate Limiter للقراءة (GET requests)
 * 200 طلب لكل 15 دقيقة
 */
exports.readLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: RATE_LIMIT_MESSAGES.general,
});
/**
 * Rate Limiter باستخدام Redis (للـ Production)
 * يعمل عبر multiple instances
 */
class RedisRateLimiter {
    constructor(prefix, windowMs = 60000, max = 100) {
        this.prefix = `ratelimit:${prefix}:`;
        this.windowMs = windowMs;
        this.max = max;
    }
    /**
     * Middleware للـ Rate Limiting
     */
    middleware() {
        return async (req, res, next) => {
            const key = `${this.prefix}${defaultKeyGenerator(req)}`;
            try {
                const current = await redis_1.redisClient.incr(key);
                if (current === 1) {
                    // أول طلب - تعيين TTL
                    await redis_1.redisClient.pexpire(key, this.windowMs);
                }
                // إضافة headers
                const ttl = await redis_1.redisClient.pttl(key);
                res.setHeader('X-RateLimit-Limit', this.max);
                res.setHeader('X-RateLimit-Remaining', Math.max(0, this.max - current));
                res.setHeader('X-RateLimit-Reset', Math.ceil(Date.now() / 1000 + ttl / 1000));
                if (current > this.max) {
                    console.warn(`⚠️ Redis Rate limit exceeded for: ${key}`);
                    res.status(429).json({
                        error: {
                            type: 'RATE_LIMIT_ERROR',
                            message: RATE_LIMIT_MESSAGES.general,
                            retryAfter: Math.ceil(ttl / 1000),
                        },
                    });
                    return;
                }
                next();
            }
            catch (error) {
                // في حالة فشل Redis، السماح بالمرور
                console.error('Redis rate limiter error:', error);
                next();
            }
        };
    }
}
exports.RedisRateLimiter = RedisRateLimiter;
// تصدير limiters جاهزة للاستخدام مع Redis
exports.redisGeneralLimiter = new RedisRateLimiter('general', 15 * 60 * 1000, 100);
exports.redisPaymentLimiter = new RedisRateLimiter('payment', 5 * 60 * 1000, 10);
exports.redisRegistrationLimiter = new RedisRateLimiter('registration', 60 * 60 * 1000, 5);
exports.default = {
    generalLimiter: exports.generalLimiter,
    paymentLimiter: exports.paymentLimiter,
    registrationLimiter: exports.registrationLimiter,
    webhookLimiter: exports.webhookLimiter,
    readLimiter: exports.readLimiter,
    createRateLimiter,
    RedisRateLimiter,
    redisGeneralLimiter: exports.redisGeneralLimiter,
    redisPaymentLimiter: exports.redisPaymentLimiter,
    redisRegistrationLimiter: exports.redisRegistrationLimiter,
};
//# sourceMappingURL=rate-limiter.middleware.js.map