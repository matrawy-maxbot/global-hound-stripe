"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_2 = __importDefault(require("express"));
const __1 = require("..");
const router = (0, express_1.Router)();
/**
 * POST /api/webhooks
 * معالجة أحداث Stripe Webhook
 * ملاحظة: هذا المسار يحتاج raw body للتحقق من التوقيع
 */
router.post('/', express_2.default.raw({ type: 'application/json' }), async (req, res) => {
    const signature = req.headers['stripe-signature'];
    if (!signature) {
        console.error('❌ Missing stripe-signature header');
        res.status(400).json({ error: 'Missing stripe-signature header' });
        return;
    }
    try {
        // التحقق من التوقيع ومعالجة الحدث
        const result = await __1.webhookService.verifyAndProcessEvent(req.body, signature);
        if (!result.success) {
            console.error('❌ Webhook verification failed:', result.error);
            res.status(400).json({ error: result.error });
            return;
        }
        console.log(`✅ Webhook processed: ${result.eventType} (${result.eventId})`);
        res.status(200).json({
            received: true,
            eventId: result.eventId,
            eventType: result.eventType,
        });
    }
    catch (error) {
        console.error('❌ Webhook error:', error);
        res.status(400).json({
            error: error instanceof Error ? error.message : 'Webhook processing failed',
        });
    }
});
/**
 * POST /api/webhooks/legacy
 * معالجة Webhook بالطريقة القديمة (للتوافق مع الكود الحالي)
 */
router.post('/legacy', express_2.default.raw({ type: 'application/json' }), async (req, res) => {
    let event;
    try {
        event = __1.stripe.webhooks.constructEvent(req.body, req.header('Stripe-Signature'), __1.config.stripe.webhookSecret);
    }
    catch (err) {
        console.error('⚠️ Webhook signature verification failed:', err);
        res.sendStatus(400);
        return;
    }
    const dataObject = event.data.object;
    // معالجة الأحداث
    switch (event.type) {
        case 'invoice.payment_succeeded': {
            const invoice = dataObject;
            if (invoice.billing_reason === 'subscription_create') {
                const subscriptionId = invoice.subscription;
                const paymentIntentId = invoice.payment_intent;
                try {
                    const paymentIntent = await __1.stripe.paymentIntents.retrieve(paymentIntentId);
                    await __1.stripe.subscriptions.update(subscriptionId, {
                        default_payment_method: paymentIntent.payment_method,
                    });
                    console.log(`✅ Default payment method set for subscription: ${paymentIntent.payment_method}`);
                }
                catch (err) {
                    console.error(`❌ Failed to update default payment method for subscription: ${subscriptionId}`, err);
                }
            }
            break;
        }
        case 'invoice.payment_failed':
            console.log('📧 Invoice payment failed - notify customer');
            break;
        case 'invoice.finalized':
            console.log('📄 Invoice finalized');
            break;
        case 'customer.subscription.deleted':
            if (event.request != null) {
                console.log('🗑️ Subscription cancelled by request');
            }
            else {
                console.log('🗑️ Subscription cancelled automatically');
            }
            break;
        case 'customer.subscription.trial_will_end':
            console.log('⏰ Trial will end soon - notify customer');
            break;
        default:
            console.log(`Unhandled event type: ${event.type}`);
    }
    res.sendStatus(200);
});
exports.default = router;
//# sourceMappingURL=webhook.routes.js.map