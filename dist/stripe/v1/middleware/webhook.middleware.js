"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhookMiddleware = exports.webhookRateLimiter = exports.webhookLogger = exports.webhookErrorHandler = exports.rawBodyMiddleware = exports.validateStripeSignature = void 0;
const express_1 = __importDefault(require("express"));
/**
 * Middleware للتعامل مع طلبات Webhook
 * يحافظ على الـ raw body للتحقق من التوقيع
 */
/**
 * التحقق من وجود توقيع Stripe
 */
const validateStripeSignature = (req, res, next) => {
    const signature = req.headers['stripe-signature'];
    if (!signature) {
        res.status(400).json({
            error: 'Missing stripe-signature header',
            message: 'Webhook requests must include a stripe-signature header',
        });
        return;
    }
    next();
};
exports.validateStripeSignature = validateStripeSignature;
/**
 * Middleware للحفاظ على raw body
 * ضروري للتحقق من توقيع Webhook
 */
exports.rawBodyMiddleware = express_1.default.raw({
    type: 'application/json',
});
/**
 * Middleware للتعامل مع أخطاء Webhook
 */
const webhookErrorHandler = (error, req, res, next) => {
    console.error('❌ Webhook Error:', error.message);
    if (error.name === 'StripeSignatureVerificationError') {
        res.status(400).json({
            error: 'Webhook signature verification failed',
            message: error.message,
        });
        return;
    }
    res.status(500).json({
        error: 'Internal webhook error',
        message: error.message,
    });
};
exports.webhookErrorHandler = webhookErrorHandler;
/**
 * Middleware لتسجيل طلبات Webhook
 */
const webhookLogger = (req, res, next) => {
    const eventType = req.headers['stripe-event-type'] || 'unknown';
    console.log(`🔔 Webhook received: ${eventType}`);
    console.log(`   Method: ${req.method}`);
    console.log(`   Path: ${req.path}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    next();
};
exports.webhookLogger = webhookLogger;
/**
 * Middleware للحد من معدل طلبات Webhook
 * مع تنظيف تلقائي للذاكرة لمنع Memory Leak
 */
exports.webhookRateLimiter = (() => {
    const requests = new Map();
    const windowMs = 60 * 1000; // 1 minute
    const maxRequests = 100; // max requests per minute
    const cleanupIntervalMs = 5 * 60 * 1000; // تنظيف كل 5 دقائق
    // تنظيف دوري للذاكرة لمنع Memory Leak
    const cleanupInterval = setInterval(() => {
        const now = Date.now();
        const keysToDelete = [];
        requests.forEach((timestamps, ip) => {
            // إزالة الطلبات القديمة
            const validTimestamps = timestamps.filter((time) => now - time < windowMs);
            if (validTimestamps.length === 0) {
                keysToDelete.push(ip);
            }
            else {
                requests.set(ip, validTimestamps);
            }
        });
        // حذف IPs بدون طلبات نشطة
        keysToDelete.forEach((ip) => requests.delete(ip));
    }, cleanupIntervalMs);
    // منع الـ interval من إبقاء العملية حية
    if (cleanupInterval.unref) {
        cleanupInterval.unref();
    }
    return (req, res, next) => {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        // الحصول على الطلبات السابقة لهذا الـ IP
        let timestamps = requests.get(ip) || [];
        // إزالة الطلبات القديمة خارج النافذة الزمنية
        timestamps = timestamps.filter((time) => now - time < windowMs);
        if (timestamps.length >= maxRequests) {
            res.status(429).json({
                error: 'Too many requests',
                message: 'Rate limit exceeded for webhook endpoint',
            });
            return;
        }
        // إضافة الطلب الحالي
        timestamps.push(now);
        requests.set(ip, timestamps);
        next();
    };
})();
/**
 * تجميع جميع middlewares الـ Webhook
 */
exports.webhookMiddleware = [
    exports.webhookRateLimiter,
    exports.rawBodyMiddleware,
    exports.validateStripeSignature,
    exports.webhookLogger,
];
exports.default = exports.webhookMiddleware;
//# sourceMappingURL=webhook.middleware.js.map