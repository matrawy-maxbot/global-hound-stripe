"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const auth_middleware_1 = require("../middleware/auth.middleware");
const validation_middleware_1 = require("../middleware/validation.middleware");
const router = (0, express_1.Router)();
/**
 * POST /api/refunds
 * إنشاء استرداد جديد
 */
router.post('/', (0, auth_middleware_1.requireCustomer)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.createRefundSchema), async (req, res) => {
    try {
        const { paymentIntentId, chargeId, amount, reason, metadata } = req.body;
        const refund = await __1.refundService.createRefund({
            paymentIntentId,
            chargeId,
            amount,
            reason: reason,
            metadata,
        });
        console.log(`✅ Refund created: ${refund.id}`);
        res.status(201).json({ refund });
    }
    catch (error) {
        console.error('❌ Error creating refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/refunds/full
 * استرداد كامل المبلغ لـ Payment Intent
 */
router.post('/full', (0, auth_middleware_1.requireCustomer)(), async (req, res) => {
    try {
        const { paymentIntentId, reason, metadata } = req.body;
        if (!paymentIntentId) {
            res.status(400).json({ error: { message: 'Payment Intent ID is required' } });
            return;
        }
        const refund = await __1.refundService.refundPaymentIntent(paymentIntentId, reason, metadata);
        console.log(`✅ Full refund created: ${refund.id}`);
        res.status(201).json({ refund });
    }
    catch (error) {
        console.error('❌ Error creating full refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/refunds/partial
 * استرداد جزئي لـ Payment Intent
 */
router.post('/partial', (0, auth_middleware_1.requireCustomer)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.partialRefundSchema), async (req, res) => {
    try {
        const { paymentIntentId, amount, reason, metadata } = req.body;
        const refund = await __1.refundService.partialRefund(paymentIntentId, amount, reason, metadata);
        console.log(`✅ Partial refund created: ${refund.id}`);
        res.status(201).json({ refund });
    }
    catch (error) {
        console.error('❌ Error creating partial refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/refunds/:refundId
 * الحصول على تفاصيل استرداد
 */
router.get('/:refundId', async (req, res) => {
    try {
        const refundId = req.params.refundId;
        const refund = await __1.refundService.getRefund(refundId);
        res.json({ refund });
    }
    catch (error) {
        console.error('❌ Error fetching refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * PUT /api/refunds/:refundId
 * تحديث metadata الاسترداد
 */
router.put('/:refundId', async (req, res) => {
    try {
        const refundId = req.params.refundId;
        const { metadata } = req.body;
        const refund = await __1.refundService.updateRefund(refundId, { metadata });
        console.log(`✅ Refund updated: ${refund.id}`);
        res.json({ refund });
    }
    catch (error) {
        console.error('❌ Error updating refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/refunds/:refundId/cancel
 * إلغاء استرداد معلق
 */
router.post('/:refundId/cancel', async (req, res) => {
    try {
        const refundId = req.params.refundId;
        const refund = await __1.refundService.cancelRefund(refundId);
        console.log(`✅ Refund canceled: ${refund.id}`);
        res.json({ refund });
    }
    catch (error) {
        console.error('❌ Error canceling refund:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/refunds
 * الحصول على قائمة الاستردادات
 */
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const startingAfter = req.query.starting_after;
        const paymentIntentId = req.query.payment_intent;
        const chargeId = req.query.charge;
        const result = await __1.refundService.listRefunds({
            limit,
            startingAfter,
            paymentIntentId,
            chargeId,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing refunds:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/refunds/payment-intent/:paymentIntentId
 * الحصول على استردادات Payment Intent معين
 */
router.get('/payment-intent/:paymentIntentId', async (req, res) => {
    try {
        const paymentIntentId = req.params.paymentIntentId;
        const refunds = await __1.refundService.getRefundsForPaymentIntent(paymentIntentId);
        res.json({ refunds });
    }
    catch (error) {
        console.error('❌ Error fetching refunds for payment intent:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=refund.routes.js.map