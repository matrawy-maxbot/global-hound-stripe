"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheMissesTotal = exports.cacheHitsTotal = exports.rateLimitHitsTotal = exports.webhooksTotal = exports.subscriptionsTotal = exports.paymentsTotal = exports.stripeErrorsTotal = exports.stripeOperationDuration = exports.stripeOperationsTotal = exports.httpRequestDuration = exports.httpRequestsTotal = exports.register = void 0;
exports.metricsMiddleware = metricsMiddleware;
exports.recordStripeOperation = recordStripeOperation;
exports.recordStripeError = recordStripeError;
exports.recordPayment = recordPayment;
exports.recordSubscription = recordSubscription;
exports.setActiveSubscriptions = setActiveSubscriptions;
exports.recordWebhook = recordWebhook;
exports.recordRateLimitHit = recordRateLimitHit;
exports.recordCacheHit = recordCacheHit;
exports.recordCacheMiss = recordCacheMiss;
exports.getMetrics = getMetrics;
exports.getMetricsContentType = getMetricsContentType;
exports.metricsHandler = metricsHandler;
const prom_client_1 = __importStar(require("prom-client"));
/**
 * إنشاء Registry مخصص
 */
const register = new prom_client_1.Registry();
exports.register = register;
// إضافة المقاييس الافتراضية (CPU, Memory, etc.)
prom_client_1.default.collectDefaultMetrics({ register });
// ============================================
// HTTP Metrics
// ============================================
/**
 * عداد الطلبات الكلية
 */
const httpRequestsTotal = new prom_client_1.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'path', 'status_code'],
    registers: [register],
});
exports.httpRequestsTotal = httpRequestsTotal;
/**
 * مدة الطلبات (Histogram)
 */
const httpRequestDuration = new prom_client_1.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'path', 'status_code'],
    buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 1, 2, 5],
    registers: [register],
});
exports.httpRequestDuration = httpRequestDuration;
/**
 * حجم الاستجابة
 */
const httpResponseSize = new prom_client_1.Summary({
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
const stripeOperationsTotal = new prom_client_1.Counter({
    name: 'stripe_operations_total',
    help: 'Total number of Stripe API operations',
    labelNames: ['operation', 'status'],
    registers: [register],
});
exports.stripeOperationsTotal = stripeOperationsTotal;
/**
 * مدة عمليات Stripe
 */
const stripeOperationDuration = new prom_client_1.Histogram({
    name: 'stripe_operation_duration_seconds',
    help: 'Duration of Stripe API operations in seconds',
    labelNames: ['operation'],
    buckets: [0.1, 0.25, 0.5, 1, 2.5, 5, 10],
    registers: [register],
});
exports.stripeOperationDuration = stripeOperationDuration;
/**
 * عداد الأخطاء
 */
const stripeErrorsTotal = new prom_client_1.Counter({
    name: 'stripe_errors_total',
    help: 'Total number of Stripe errors',
    labelNames: ['operation', 'error_type'],
    registers: [register],
});
exports.stripeErrorsTotal = stripeErrorsTotal;
/**
 * عداد المدفوعات
 */
const paymentsTotal = new prom_client_1.Counter({
    name: 'stripe_payments_total',
    help: 'Total number of payment attempts',
    labelNames: ['status', 'currency'],
    registers: [register],
});
exports.paymentsTotal = paymentsTotal;
/**
 * مبلغ المدفوعات الناجحة
 */
const paymentsAmountTotal = new prom_client_1.Counter({
    name: 'stripe_payments_amount_total',
    help: 'Total amount of successful payments in cents',
    labelNames: ['currency'],
    registers: [register],
});
/**
 * عداد الاشتراكات
 */
const subscriptionsTotal = new prom_client_1.Counter({
    name: 'stripe_subscriptions_total',
    help: 'Total number of subscription operations',
    labelNames: ['action', 'status'],
    registers: [register],
});
exports.subscriptionsTotal = subscriptionsTotal;
/**
 * الاشتراكات النشطة حالياً
 */
const activeSubscriptionsGauge = new prom_client_1.Gauge({
    name: 'stripe_active_subscriptions',
    help: 'Number of currently active subscriptions',
    registers: [register],
});
/**
 * عداد Webhooks
 */
const webhooksTotal = new prom_client_1.Counter({
    name: 'stripe_webhooks_total',
    help: 'Total number of webhook events received',
    labelNames: ['event_type', 'status'],
    registers: [register],
});
exports.webhooksTotal = webhooksTotal;
/**
 * عداد Rate Limiting
 */
const rateLimitHitsTotal = new prom_client_1.Counter({
    name: 'rate_limit_hits_total',
    help: 'Total number of rate limit hits',
    labelNames: ['endpoint'],
    registers: [register],
});
exports.rateLimitHitsTotal = rateLimitHitsTotal;
// ============================================
// Cache Metrics
// ============================================
/**
 * إحصائيات Cache
 */
const cacheHitsTotal = new prom_client_1.Counter({
    name: 'cache_hits_total',
    help: 'Total number of cache hits',
    labelNames: ['cache_name'],
    registers: [register],
});
exports.cacheHitsTotal = cacheHitsTotal;
const cacheMissesTotal = new prom_client_1.Counter({
    name: 'cache_misses_total',
    help: 'Total number of cache misses',
    labelNames: ['cache_name'],
    registers: [register],
});
exports.cacheMissesTotal = cacheMissesTotal;
// ============================================
// Middleware
// ============================================
/**
 * Middleware لقياس الطلبات
 */
function metricsMiddleware() {
    return (req, res, next) => {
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
                httpResponseSize.observe({ method: req.method, path }, parseInt(contentLength, 10));
            }
        });
        next();
    };
}
/**
 * تطبيع المسار (إزالة IDs)
 */
function normalizePath(path) {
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
function recordStripeOperation(operation, status, durationMs) {
    stripeOperationsTotal.inc({ operation, status });
    if (durationMs !== undefined) {
        stripeOperationDuration.observe({ operation }, durationMs / 1000);
    }
}
/**
 * تسجيل خطأ Stripe
 */
function recordStripeError(operation, errorType) {
    stripeErrorsTotal.inc({ operation, error_type: errorType });
}
/**
 * تسجيل دفعة
 */
function recordPayment(action, status, currency, amountInCents) {
    paymentsTotal.inc({ status: action, currency: currency || 'unknown' });
    if (action === 'succeeded' && amountInCents && currency) {
        paymentsAmountTotal.inc({ currency }, amountInCents);
    }
}
/**
 * تسجيل عملية اشتراك
 */
function recordSubscription(action, status) {
    subscriptionsTotal.inc({ action, status });
}
/**
 * تحديث عدد الاشتراكات النشطة
 */
function setActiveSubscriptions(count) {
    activeSubscriptionsGauge.set(count);
}
/**
 * تسجيل Webhook
 */
function recordWebhook(eventType, status) {
    webhooksTotal.inc({ event_type: eventType, status });
}
/**
 * تسجيل Rate Limit Hit
 */
function recordRateLimitHit(endpoint) {
    rateLimitHitsTotal.inc({ endpoint });
}
/**
 * تسجيل Cache Hit/Miss
 */
function recordCacheHit(cacheName) {
    cacheHitsTotal.inc({ cache_name: cacheName });
}
function recordCacheMiss(cacheName) {
    cacheMissesTotal.inc({ cache_name: cacheName });
}
// ============================================
// Metrics Endpoint Handler
// ============================================
/**
 * Handler للحصول على المقاييس
 */
async function getMetrics() {
    return register.metrics();
}
/**
 * الحصول على Content-Type للمقاييس
 */
function getMetricsContentType() {
    return register.contentType;
}
/**
 * Route handler للمقاييس
 */
async function metricsHandler(req, res) {
    try {
        const metrics = await getMetrics();
        res.set('Content-Type', getMetricsContentType());
        res.send(metrics);
    }
    catch (error) {
        console.error('Error generating metrics:', error);
        res.status(500).send('Error generating metrics');
    }
}
exports.default = {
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
//# sourceMappingURL=metrics.middleware.js.map