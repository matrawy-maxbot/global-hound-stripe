"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const config_routes_1 = __importDefault(require("./config.routes"));
const customer_routes_1 = __importDefault(require("./customer.routes"));
const subscription_routes_1 = __importDefault(require("./subscription.routes"));
const payment_routes_1 = __importDefault(require("./payment.routes"));
const refund_routes_1 = __importDefault(require("./refund.routes"));
const balance_routes_1 = __importDefault(require("./balance.routes"));
const webhook_routes_1 = __importDefault(require("./webhook.routes"));
const health_routes_1 = __importDefault(require("./health.routes"));
const checkout_routes_1 = __importDefault(require("./checkout.routes"));
// Middlewares
// Rate Limiter معطل - التواصل بين الباك اند والسيرفر يحتاج طلبات كثيرة
// import { generalLimiter, webhookLimiter, paymentLimiter, registrationLimiter } from '../middleware/rate-limiter.middleware';
const metrics_middleware_1 = require("../middleware/metrics.middleware");
/**
 * مجمع جميع الـ Routes
 * يقوم بتجميع وتصدير جميع مسارات API
 */
const router = (0, express_1.Router)();
// تطبيق Metrics على جميع الطلبات
router.use((0, metrics_middleware_1.metricsMiddleware)());
// Metrics endpoint (قبل rate limiting)
router.get('/metrics', metrics_middleware_1.metricsHandler);
// تسجيل جميع المسارات مع Rate Limiting
// router.use('/config', generalLimiter, configRoutes);
// router.use('/customers', registrationLimiter, customerRoutes);
// router.use('/subscriptions', paymentLimiter, subscriptionRoutes);
// router.use('/payments', paymentLimiter, paymentRoutes);
// router.use('/refunds', paymentLimiter, refundRoutes);
// router.use('/balance', generalLimiter, balanceRoutes);
// router.use('/webhooks', webhookLimiter, webhookRoutes);
// router.use('/health', healthRoutes); // لا rate limit للـ health check
// router.use('/checkout', paymentLimiter, checkoutRoutes);
router.use('/config', config_routes_1.default);
router.use('/customers', customer_routes_1.default);
router.use('/subscriptions', subscription_routes_1.default);
router.use('/payments', payment_routes_1.default);
router.use('/refunds', refund_routes_1.default);
router.use('/balance', balance_routes_1.default);
router.use('/webhooks', webhook_routes_1.default);
router.use('/health', health_routes_1.default);
router.use('/checkout', checkout_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map