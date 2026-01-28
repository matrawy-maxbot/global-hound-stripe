"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const router = (0, express_1.Router)();
/**
 * POST /api/checkout/subscription
 * إنشاء Checkout Session للاشتراك
 */
router.post('/subscription', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        const { priceId, quantity, trialPeriodDays, metadata, allowPromotionCodes } = req.body;
        if (!customerId) {
            res.status(400).json({
                error: { message: 'Customer not found. Please register first.' },
            });
            return;
        }
        if (!priceId) {
            res.status(400).json({ error: { message: 'Price ID is required' } });
            return;
        }
        // تحديد URLs للنجاح والإلغاء
        const baseUrl = req.headers.origin || 'http://localhost:3000';
        const successUrl = `${baseUrl}/account?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${baseUrl}/prices`;
        const session = await __1.checkoutService.createSubscriptionCheckout({
            customerId,
            priceId,
            quantity,
            trialPeriodDays,
            metadata,
            allowPromotionCodes,
            successUrl,
            cancelUrl,
        });
        console.log(`✅ Checkout Session created: ${session.id}`);
        res.status(201).json({
            sessionId: session.id,
            url: session.url,
        });
    }
    catch (error) {
        console.error('❌ Error creating checkout session:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/checkout/payment
 * إنشاء Checkout Session للدفع لمرة واحدة
 */
router.post('/payment', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        const { lineItems, customerEmail, metadata } = req.body;
        if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
            res.status(400).json({ error: { message: 'Line items are required' } });
            return;
        }
        // تحديد URLs للنجاح والإلغاء
        const baseUrl = req.headers.origin || 'http://localhost:3000';
        const successUrl = `${baseUrl}/account?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${baseUrl}/prices`;
        const session = await __1.checkoutService.createPaymentCheckout({
            customerId,
            customerEmail,
            lineItems,
            metadata,
            successUrl,
            cancelUrl,
        });
        console.log(`✅ Payment Checkout Session created: ${session.id}`);
        res.status(201).json({
            sessionId: session.id,
            url: session.url,
        });
    }
    catch (error) {
        console.error('❌ Error creating payment checkout session:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/checkout/:sessionId
 * الحصول على تفاصيل Checkout Session
 */
router.get('/:sessionId', async (req, res) => {
    try {
        const sessionId = req.params.sessionId;
        const session = await __1.checkoutService.getCheckoutSession(sessionId);
        res.json({ session });
    }
    catch (error) {
        console.error('❌ Error fetching checkout session:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/checkout/:sessionId/expire
 * إلغاء Checkout Session
 */
router.post('/:sessionId/expire', async (req, res) => {
    try {
        const sessionId = req.params.sessionId;
        const session = await __1.checkoutService.expireCheckoutSession(sessionId);
        console.log(`✅ Checkout Session expired: ${session.id}`);
        res.json({ session });
    }
    catch (error) {
        console.error('❌ Error expiring checkout session:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/checkout
 * الحصول على قائمة Checkout Sessions للعميل الحالي
 */
router.get('/', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        const status = req.query.status;
        const limit = parseInt(req.query.limit) || 20;
        const result = await __1.checkoutService.listCheckoutSessions({
            customerId,
            status,
            limit,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing checkout sessions:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=checkout.routes.js.map