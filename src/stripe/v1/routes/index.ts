import { Router } from 'express';
import configRoutes from './config.routes';
import customerRoutes from './customer.routes';
import subscriptionRoutes from './subscription.routes';
import paymentRoutes from './payment.routes';
import refundRoutes from './refund.routes';
import balanceRoutes from './balance.routes';
import webhookRoutes from './webhook.routes';
import healthRoutes from './health.routes';
import checkoutRoutes from './checkout.routes';

// Middlewares
// Rate Limiter معطل - التواصل بين الباك اند والسيرفر يحتاج طلبات كثيرة
// import { generalLimiter, webhookLimiter, paymentLimiter, registrationLimiter } from '../middleware/rate-limiter.middleware';
import { metricsMiddleware, metricsHandler } from '../middleware/metrics.middleware';

/**
 * مجمع جميع الـ Routes
 * يقوم بتجميع وتصدير جميع مسارات API
 */
const router = Router();

// تطبيق Metrics على جميع الطلبات
router.use(metricsMiddleware());

// Metrics endpoint (قبل rate limiting)
router.get('/metrics', metricsHandler);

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

router.use('/config', configRoutes);
router.use('/customers', customerRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/refunds', refundRoutes);
router.use('/balance', balanceRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/health', healthRoutes);
router.use('/checkout', checkoutRoutes);

export default router;
