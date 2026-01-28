"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validation_middleware_1 = require("../middleware/validation.middleware");
const metrics_middleware_1 = require("../middleware/metrics.middleware");
const router = (0, express_1.Router)();
/**
 * POST /api/payments/intents
 * إنشاء Payment Intent جديد
 */
router.post('/intents', (0, auth_middleware_1.requireCustomer)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.createPaymentIntentSchema), async (req, res) => {
    try {
        const customerId = req.customerId;
        const { amount, currency, paymentMethodTypes, description, metadata, receiptEmail, captureMethod, setupFutureUsage, } = req.body;
        const paymentIntent = await __1.paymentIntentService.createPaymentIntent({
            amount,
            currency: currency,
            customerId,
            paymentMethodTypes,
            description,
            metadata,
            receiptEmail,
            captureMethod,
            setupFutureUsage,
        });
        (0, metrics_middleware_1.recordPayment)('created', paymentIntent.status);
        console.log(`✅ Payment Intent created: ${paymentIntent.id}`);
        res.status(201).json({
            paymentIntent,
            clientSecret: paymentIntent.clientSecret,
        });
    }
    catch (error) {
        console.error('❌ Error creating payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/payments/intents/:paymentIntentId
 * الحصول على تفاصيل Payment Intent
 */
router.get('/intents/:paymentIntentId', (0, auth_middleware_1.validatePaymentIntentOwnership)(), async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const paymentIntent = req.paymentIntent || await __1.paymentIntentService.getPaymentIntent(paymentIntentId);
        res.json({ paymentIntent });
    }
    catch (error) {
        console.error('❌ Error fetching payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * PUT /api/payments/intents/:paymentIntentId
 * تحديث Payment Intent
 */
router.put('/intents/:paymentIntentId', (0, auth_middleware_1.validatePaymentIntentOwnership)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.updatePaymentIntentSchema), async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const { amount, currency, description, metadata, receiptEmail } = req.body;
        const paymentIntent = await __1.paymentIntentService.updatePaymentIntent(paymentIntentId, {
            amount,
            currency,
            description,
            metadata,
            receiptEmail,
        });
        (0, metrics_middleware_1.recordPayment)('updated', paymentIntent.status);
        console.log(`✅ Payment Intent updated: ${paymentIntent.id}`);
        res.json({ paymentIntent });
    }
    catch (error) {
        console.error('❌ Error updating payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/payments/intents/:paymentIntentId/confirm
 * تأكيد Payment Intent
 */
router.post('/intents/:paymentIntentId/confirm', (0, auth_middleware_1.validatePaymentIntentOwnership)(), async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const { paymentMethodId, returnUrl, receiptEmail, setupFutureUsage } = req.body;
        const paymentIntent = await __1.paymentIntentService.confirmPaymentIntent(paymentIntentId, {
            paymentMethodId,
            returnUrl,
            receiptEmail,
            setupFutureUsage,
        });
        (0, metrics_middleware_1.recordPayment)('confirmed', paymentIntent.status);
        console.log(`✅ Payment Intent confirmed: ${paymentIntent.id}`);
        res.json({ paymentIntent });
    }
    catch (error) {
        console.error('❌ Error confirming payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/payments/intents/:paymentIntentId/capture
 * التقاط Payment Intent (للـ Manual Capture)
 */
router.post('/intents/:paymentIntentId/capture', (0, auth_middleware_1.validatePaymentIntentOwnership)(), async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const { amountToCapture } = req.body;
        const paymentIntent = await __1.paymentIntentService.capturePaymentIntent(paymentIntentId, amountToCapture);
        (0, metrics_middleware_1.recordPayment)('captured', paymentIntent.status);
        console.log(`✅ Payment Intent captured: ${paymentIntent.id}`);
        res.json({ paymentIntent });
    }
    catch (error) {
        console.error('❌ Error capturing payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/payments/intents/:paymentIntentId/cancel
 * إلغاء Payment Intent
 */
router.post('/intents/:paymentIntentId/cancel', (0, auth_middleware_1.validatePaymentIntentOwnership)(), async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const { cancellationReason } = req.body;
        const paymentIntent = await __1.paymentIntentService.cancelPaymentIntent(paymentIntentId, cancellationReason);
        (0, metrics_middleware_1.recordPayment)('canceled', paymentIntent.status);
        console.log(`✅ Payment Intent canceled: ${paymentIntent.id}`);
        res.json({ paymentIntent });
    }
    catch (error) {
        console.error('❌ Error canceling payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/payments/intents
 * الحصول على قائمة Payment Intents
 */
router.get('/intents', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        const limit = parseInt(req.query.limit) || 20;
        const startingAfter = req.query.starting_after;
        const result = await __1.paymentIntentService.listPaymentIntents({
            customerId,
            limit,
            startingAfter,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing payment intents:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/payments/simple
 * إنشاء Payment Intent بسيط (للاستخدام السريع)
 */
router.post('/simple', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        const { amount, currency } = req.body;
        if (!amount || amount <= 0) {
            res.status(400).json({ error: { message: 'Valid amount is required' } });
            return;
        }
        const paymentIntent = await __1.paymentIntentService.createSimplePaymentIntent(amount, currency || 'usd', customerId);
        res.status(201).json({
            paymentIntent,
            clientSecret: paymentIntent.clientSecret,
        });
    }
    catch (error) {
        console.error('❌ Error creating simple payment:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=payment.routes.js.map