import client, { Registry, Counter, Histogram, Gauge, Summary } from 'prom-client';
import type { Request, Response, NextFunction } from 'express';

/**
 * إنشاء Registry مخصص
 */
const register = new Registry();

// إضافة المقاييس الافتراضية (CPU, Memory, etc.)
client.collectDefaultMetrics({ register });

// ============================================
// HTTP Metrics
// ============================================

/**
 * عداد الطلبات الكلية
 */
const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status_code'],
  registers: [register],
});

/**
 * مدة الطلبات (Histogram)
 */
const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'path', 'status_code'],
  buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 1, 2, 5],
  registers: [register],
});

/**
 * حجم الاستجابة
 */
const httpResponseSize = new Summary({
  name: 'http_response_size_bytes',
  help: 'Size of HTTP responses in bytes',
  labelNames: ['method', 'path'],
  registers: [register],
});

// ============================================
// Stripe Metrics
// ============================================

/**
 * عداد عمليات Stripe
 */
const stripeOperationsTotal = new Counter({
  name: 'stripe_operations_total',
  help: 'Total number of Stripe API operations',
  labelNames: ['operation', 'status'],
  registers: [register],
});

/**
 * مدة عمليات Stripe
 */
const stripeOperationDuration = new Histogram({
  name: 'stripe_operation_duration_seconds',
  help: 'Duration of Stripe API operations in seconds',
  labelNames: ['operation'],
  buckets: [0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

/**
 * عداد الأخطاء
 */
const stripeErrorsTotal = new Counter({
  name: 'stripe_errors_total',
  help: 'Total number of Stripe errors',
  labelNames: ['operation', 'error_type'],
  registers: [register],
});

/**
 * عداد المدفوعات
 */
const paymentsTotal = new Counter({
  name: 'stripe_payments_total',
  help: 'Total number of payment attempts',
  labelNames: ['status', 'currency'],
  registers: [register],
});

/**
 * مبلغ المدفوعات الناجحة
 */
const paymentsAmountTotal = new Counter({
  name: 'stripe_payments_amount_total',
  help: 'Total amount of successful payments in cents',
  labelNames: ['currency'],
  registers: [register],
});

/**
 * عداد الاشتراكات
 */
const subscriptionsTotal = new Counter({
  name: 'stripe_subscriptions_total',
  help: 'Total number of subscription operations',
  labelNames: ['action', 'status'],
  registers: [register],
});

/**
 * الاشتراكات النشطة حالياً
 */
const activeSubscriptionsGauge = new Gauge({
  name: 'stripe_active_subscriptions',
  help: 'Number of currently active subscriptions',
  registers: [register],
});

/**
 * عداد Webhooks
 */
const webhooksTotal = new Counter({
  name: 'stripe_webhooks_total',
  help: 'Total number of webhook events received',
  labelNames: ['event_type', 'status'],
  registers: [register],
});

/**
 * عداد Rate Limiting
 */
const rateLimitHitsTotal = new Counter({
  name: 'rate_limit_hits_total',
  help: 'Total number of rate limit hits',
  labelNames: ['endpoint'],
  registers: [register],
});

// ============================================
// Cache Metrics
// ============================================

/**
 * إحصائيات Cache
 */
const cacheHitsTotal = new Counter({
  name: 'cache_hits_total',
  help: 'Total number of cache hits',
  labelNames: ['cache_name'],
  registers: [register],
});

const cacheMissesTotal = new Counter({
  name: 'cache_misses_total',
  help: 'Total number of cache misses',
  labelNames: ['cache_name'],
  registers: [register],
});

// ============================================
// Middleware
// ============================================

/**
 * Middleware لقياس الطلبات
 */
export function metricsMiddleware() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startTime = process.hrtime.bigint();

    // استخراج المسار (بدون IDs للتجميع)
    const path = normalizePath(req.path);

    res.on('finish', () => {
      const endTime = process.hrtime.bigint();
      const durationSeconds = Number(endTime - startTime) / 1e9;

      const labels = {
        method: req.method,
        path,
        status_code: res.statusCode.toString(),
      };

      // تسجيل المقاييس
      httpRequestsTotal.inc(labels);
      httpRequestDuration.observe(labels, durationSeconds);

      // حجم الاستجابة
      const contentLength = res.get('content-length');
      if (contentLength) {
        httpResponseSize.observe(
          { method: req.method, path },
          parseInt(contentLength, 10)
        );
      }
    });

    next();
  };
}

/**
 * تطبيع المسار (إزالة IDs)
 */
function normalizePath(path: string): string {
  return path
    // استبدال Stripe IDs
    .replace(/cus_[a-zA-Z0-9]+/g, ':customerId')
    .replace(/pi_[a-zA-Z0-9]+/g, ':paymentIntentId')
    .replace(/sub_[a-zA-Z0-9]+/g, ':subscriptionId')
    .replace(/re_[a-zA-Z0-9]+/g, ':refundId')
    .replace(/price_[a-zA-Z0-9]+/g, ':priceId')
    // استبدال UUIDs
    .replace(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/gi, ':id');
}

// ============================================
// Helper Functions
// ============================================

/**
 * تسجيل عملية Stripe
 */
export function recordStripeOperation(
  operation: string,
  status: 'success' | 'failure',
  durationMs?: number
): void {
  stripeOperationsTotal.inc({ operation, status });

  if (durationMs !== undefined) {
    stripeOperationDuration.observe({ operation }, durationMs / 1000);
  }
}

/**
 * تسجيل خطأ Stripe
 */
export function recordStripeError(operation: string, errorType: string): void {
  stripeErrorsTotal.inc({ operation, error_type: errorType });
}

/**
 * تسجيل دفعة
 */
export function recordPayment(
  action: 'created' | 'updated' | 'confirmed' | 'captured' | 'canceled' | 'succeeded' | 'failed' | 'pending',
  status: string,
  currency?: string,
  amountInCents?: number
): void {
  paymentsTotal.inc({ status: action, currency: currency || 'unknown' });

  if (action === 'succeeded' && amountInCents && currency) {
    paymentsAmountTotal.inc({ currency }, amountInCents);
  }
}

/**
 * تسجيل عملية اشتراك
 */
export function recordSubscription(
  action: 'created' | 'updated' | 'canceled' | 'reactivated' | 'paused' | 'resumed',
  status: string
): void {
  subscriptionsTotal.inc({ action, status });
}

/**
 * تحديث عدد الاشتراكات النشطة
 */
export function setActiveSubscriptions(count: number): void {
  activeSubscriptionsGauge.set(count);
}

/**
 * تسجيل Webhook
 */
export function recordWebhook(eventType: string, status: 'processed' | 'failed'): void {
  webhooksTotal.inc({ event_type: eventType, status });
}

/**
 * تسجيل Rate Limit Hit
 */
export function recordRateLimitHit(endpoint: string): void {
  rateLimitHitsTotal.inc({ endpoint });
}

/**
 * تسجيل Cache Hit/Miss
 */
export function recordCacheHit(cacheName: string): void {
  cacheHitsTotal.inc({ cache_name: cacheName });
}

export function recordCacheMiss(cacheName: string): void {
  cacheMissesTotal.inc({ cache_name: cacheName });
}

// ============================================
// Metrics Endpoint Handler
// ============================================

/**
 * Handler للحصول على المقاييس
 */
export async function getMetrics(): Promise<string> {
  return register.metrics();
}

/**
 * الحصول على Content-Type للمقاييس
 */
export function getMetricsContentType(): string {
  return register.contentType;
}

/**
 * Route handler للمقاييس
 */
export async function metricsHandler(req: Request, res: Response): Promise<void> {
  try {
    const metrics = await getMetrics();
    res.set('Content-Type', getMetricsContentType());
    res.send(metrics);
  } catch (error) {
    console.error('Error generating metrics:', error);
    res.status(500).send('Error generating metrics');
  }
}

// ============================================
// Exports
// ============================================

export {
  register,
  httpRequestsTotal,
  httpRequestDuration,
  stripeOperationsTotal,
  stripeOperationDuration,
  stripeErrorsTotal,
  paymentsTotal,
  subscriptionsTotal,
  webhooksTotal,
  rateLimitHitsTotal,
  cacheHitsTotal,
  cacheMissesTotal,
};

export default {
  metricsMiddleware,
  metricsHandler,
  getMetrics,
  getMetricsContentType,
  recordStripeOperation,
  recordStripeError,
  recordPayment,
  recordSubscription,
  recordWebhook,
  recordRateLimitHit,
  recordCacheHit,
  recordCacheMiss,
  setActiveSubscriptions,
};
