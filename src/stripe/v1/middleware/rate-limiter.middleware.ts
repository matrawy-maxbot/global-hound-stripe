import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { redisClient } from '../../../cache/redis';

/**
 * In-Memory Rate Limit Store للاستخدام عند عدم توفر Redis
 */
interface MemoryRateLimitEntry {
  count: number;
  expiresAt: number;
}
const memoryRateLimitStore = new Map<string, MemoryRateLimitEntry>();

// تنظيف المفاتيح المنتهية الصلاحية كل دقيقة
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryRateLimitStore) {
    if (entry.expiresAt <= now) {
      memoryRateLimitStore.delete(key);
    }
  }
}, 60_000);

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
  validate?: { xForwardedForHeader?: boolean; default?: boolean };
}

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
const defaultKeyGenerator = (req: Request): string => {
  const customerId = req.cookies?.['customer'] || 'anonymous';
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return `${ip}:${customerId}`;
};

/**
 * إنشاء Rate Limiter مخصص
 */
export function createRateLimiter(options: RateLimitOptions = {}) {
  return rateLimit({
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
    validate: false as any,
    handler: (req: Request, res: Response) => {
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
export const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: RATE_LIMIT_MESSAGES.general,
});

/**
 * Rate Limiter صارم للعمليات الحساسة (الدفع)
 * 10 طلبات لكل 5 دقائق
 */
export const paymentLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  max: 10,
  message: RATE_LIMIT_MESSAGES.payment,
});

/**
 * Rate Limiter للتسجيل وإنشاء العملاء
 * 5 طلبات لكل ساعة
 */
export const registrationLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: RATE_LIMIT_MESSAGES.auth,
});

/**
 * Rate Limiter للـ Webhooks (أكثر تساهلاً لأن Stripe يرسل كثيراً)
 * 1000 طلب لكل دقيقة
 */
export const webhookLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 1000,
  message: RATE_LIMIT_MESSAGES.webhook,
  keyGenerator: () => 'stripe-webhook', // مفتاح واحد لكل Webhooks
});

/**
 * Rate Limiter للقراءة (GET requests)
 * 200 طلب لكل 15 دقيقة
 */
export const readLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: RATE_LIMIT_MESSAGES.general,
});

/**
 * Rate Limiter باستخدام Redis (للـ Production)
 * يعمل عبر multiple instances
 */
export class RedisRateLimiter {
  private prefix: string;
  private windowMs: number;
  private max: number;

  constructor(prefix: string, windowMs: number = 60000, max: number = 100) {
    this.prefix = `ratelimit:${prefix}:`;
    this.windowMs = windowMs;
    this.max = max;
  }

  /**
   * Middleware للـ Rate Limiting
   */
  middleware() {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const key = `${this.prefix}${defaultKeyGenerator(req)}`;

      try {
        let current: number;
        let ttl: number;

        // استخدام Memory Store إذا كان Redis غير متاح
        if (!redisClient) {
          const now = Date.now();
          const entry = memoryRateLimitStore.get(key);

          if (!entry || entry.expiresAt <= now) {
            // أول طلب أو انتهت الصلاحية
            memoryRateLimitStore.set(key, {
              count: 1,
              expiresAt: now + this.windowMs,
            });
            current = 1;
            ttl = this.windowMs;
          } else {
            // زيادة العداد
            entry.count += 1;
            current = entry.count;
            ttl = entry.expiresAt - now;
          }
        } else {
          // استخدام Redis
          current = await redisClient.incr(key);

          if (current === 1) {
            // أول طلب - تعيين TTL
            await redisClient.pexpire(key, this.windowMs);
          }

          ttl = await redisClient.pttl(key);
        }

        // إضافة headers
        res.setHeader('X-RateLimit-Limit', this.max);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, this.max - current));
        res.setHeader('X-RateLimit-Reset', Math.ceil(Date.now() / 1000 + ttl / 1000));

        if (current > this.max) {
          console.warn(`⚠️ Rate limit exceeded for: ${key}`);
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
      } catch (error) {
        // في حالة فشل Redis، السماح بالمرور
        console.error('Redis rate limiter error:', error);
        next();
      }
    };
  }
}

// تصدير limiters جاهزة للاستخدام مع Redis
export const redisGeneralLimiter = new RedisRateLimiter('general', 15 * 60 * 1000, 100);
export const redisPaymentLimiter = new RedisRateLimiter('payment', 5 * 60 * 1000, 10);
export const redisRegistrationLimiter = new RedisRateLimiter('registration', 60 * 60 * 1000, 5);

export default {
  generalLimiter,
  paymentLimiter,
  registrationLimiter,
  webhookLimiter,
  readLimiter,
  createRateLimiter,
  RedisRateLimiter,
  redisGeneralLimiter,
  redisPaymentLimiter,
  redisRegistrationLimiter,
};
