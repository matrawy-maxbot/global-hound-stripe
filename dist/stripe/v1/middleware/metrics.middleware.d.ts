import client from 'prom-client';
import type { Request, Response, NextFunction } from 'express';
/**
 * إنشاء Registry مخصص
 */
declare const register: client.Registry<"text/plain; version=0.0.4; charset=utf-8">;
/**
 * عداد الطلبات الكلية
 */
declare const httpRequestsTotal: client.Counter<"path" | "method" | "status_code">;
/**
 * مدة الطلبات (Histogram)
 */
declare const httpRequestDuration: client.Histogram<"path" | "method" | "status_code">;
/**
 * عداد عمليات Stripe
 */
declare const stripeOperationsTotal: client.Counter<"operation" | "status">;
/**
 * مدة عمليات Stripe
 */
declare const stripeOperationDuration: client.Histogram<"operation">;
/**
 * عداد الأخطاء
 */
declare const stripeErrorsTotal: client.Counter<"operation" | "error_type">;
/**
 * عداد المدفوعات
 */
declare const paymentsTotal: client.Counter<"status" | "currency">;
/**
 * عداد الاشتراكات
 */
declare const subscriptionsTotal: client.Counter<"status" | "action">;
/**
 * عداد Webhooks
 */
declare const webhooksTotal: client.Counter<"status" | "event_type">;
/**
 * عداد Rate Limiting
 */
declare const rateLimitHitsTotal: client.Counter<"endpoint">;
/**
 * إحصائيات Cache
 */
declare const cacheHitsTotal: client.Counter<"cache_name">;
declare const cacheMissesTotal: client.Counter<"cache_name">;
/**
 * Middleware لقياس الطلبات
 */
export declare function metricsMiddleware(): (req: Request, res: Response, next: NextFunction) => void;
/**
 * تسجيل عملية Stripe
 */
export declare function recordStripeOperation(operation: string, status: 'success' | 'failure', durationMs?: number): void;
/**
 * تسجيل خطأ Stripe
 */
export declare function recordStripeError(operation: string, errorType: string): void;
/**
 * تسجيل دفعة
 */
export declare function recordPayment(action: 'created' | 'updated' | 'confirmed' | 'captured' | 'canceled' | 'succeeded' | 'failed' | 'pending', status: string, currency?: string, amountInCents?: number): void;
/**
 * تسجيل عملية اشتراك
 */
export declare function recordSubscription(action: 'created' | 'updated' | 'canceled' | 'reactivated' | 'paused' | 'resumed', status: string): void;
/**
 * تحديث عدد الاشتراكات النشطة
 */
export declare function setActiveSubscriptions(count: number): void;
/**
 * تسجيل Webhook
 */
export declare function recordWebhook(eventType: string, status: 'processed' | 'failed'): void;
/**
 * تسجيل Rate Limit Hit
 */
export declare function recordRateLimitHit(endpoint: string): void;
/**
 * تسجيل Cache Hit/Miss
 */
export declare function recordCacheHit(cacheName: string): void;
export declare function recordCacheMiss(cacheName: string): void;
/**
 * Handler للحصول على المقاييس
 */
export declare function getMetrics(): Promise<string>;
/**
 * الحصول على Content-Type للمقاييس
 */
export declare function getMetricsContentType(): string;
/**
 * Route handler للمقاييس
 */
export declare function metricsHandler(req: Request, res: Response): Promise<void>;
export { register, httpRequestsTotal, httpRequestDuration, stripeOperationsTotal, stripeOperationDuration, stripeErrorsTotal, paymentsTotal, subscriptionsTotal, webhooksTotal, rateLimitHitsTotal, cacheHitsTotal, cacheMissesTotal, };
declare const _default: {
    metricsMiddleware: typeof metricsMiddleware;
    metricsHandler: typeof metricsHandler;
    getMetrics: typeof getMetrics;
    getMetricsContentType: typeof getMetricsContentType;
    recordStripeOperation: typeof recordStripeOperation;
    recordStripeError: typeof recordStripeError;
    recordPayment: typeof recordPayment;
    recordSubscription: typeof recordSubscription;
    recordWebhook: typeof recordWebhook;
    recordRateLimitHit: typeof recordRateLimitHit;
    recordCacheHit: typeof recordCacheHit;
    recordCacheMiss: typeof recordCacheMiss;
    setActiveSubscriptions: typeof setActiveSubscriptions;
};
export default _default;
//# sourceMappingURL=metrics.middleware.d.ts.map