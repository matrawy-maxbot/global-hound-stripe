"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const validation_middleware_1 = require("../middleware/validation.middleware");
const auth_middleware_1 = require("../middleware/auth.middleware");
const metrics_middleware_1 = require("../middleware/metrics.middleware");
const router = (0, express_1.Router)();
/**
 * POST /api/subscriptions
 * إنشاء اشتراك جديد
 */
router.post('/', (0, auth_middleware_1.requireCustomer)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.createSubscriptionSchema), async (req, res) => {
    try {
        const customerId = req.customerId;
        const { priceId, quantity, trialPeriodDays, metadata, paymentBehavior, defaultPaymentMethod, couponId, } = req.body;
        const subscription = await __1.subscriptionService.createSubscription({
            customerId,
            priceId,
            quantity,
            trialPeriodDays,
            metadata,
            paymentBehavior,
            defaultPaymentMethod,
            couponId,
        });
        // استخراج client_secret من latest_invoice
        let clientSecret = null;
        if (subscription.latestInvoiceId) {
            const invoice = await __1.stripe.invoices.retrieve(subscription.latestInvoiceId, {
                expand: ['payment_intent'],
            });
            const paymentIntent = invoice.payment_intent;
            clientSecret = paymentIntent?.client_secret || null;
        }
        // تسجيل Metrics
        (0, metrics_middleware_1.recordSubscription)('created', subscription.status);
        console.log(`✅ Subscription created: ${subscription.id}`);
        res.status(201).json({
            subscription,
            clientSecret,
        });
    }
    catch (error) {
        console.error('❌ Error creating subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/subscriptions
 * الحصول على قائمة الاشتراكات للعميل الحالي
 */
router.get('/', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        console.log(`📥 Listing subscriptions for customer: ${customerId}`);
        if (!customerId) {
            res.json({ subscriptions: [], hasMore: false });
            return;
        }
        const status = req.query.status;
        const limit = parseInt(req.query.limit) || 20;
        const result = await __1.subscriptionService.listSubscriptions({
            customerId,
            status: status,
            limit,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing subscriptions:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/subscriptions/:subscriptionId
 * الحصول على تفاصيل اشتراك محدد
 */
router.get('/:subscriptionId', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        // الاشتراك محمل من middleware
        const subscriptionId = req.params.subscriptionId;
        const subscription = req.subscription || await __1.subscriptionService.getSubscription(subscriptionId);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error fetching subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * PUT /api/subscriptions/:subscriptionId
 * تحديث اشتراك
 */
router.put('/:subscriptionId', (0, auth_middleware_1.validateSubscriptionOwnership)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.updateSubscriptionSchema), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const { priceId, quantity, metadata, prorationBehavior, defaultPaymentMethod, couponId, } = req.body;
        const subscription = await __1.subscriptionService.updateSubscription(subscriptionId, {
            priceId,
            quantity,
            metadata,
            prorationBehavior,
            defaultPaymentMethod,
            couponId,
        });
        (0, metrics_middleware_1.recordSubscription)('updated', subscription.status);
        console.log(`✅ Subscription updated: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error updating subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * DELETE /api/subscriptions/:subscriptionId
 * إلغاء اشتراك فوراً
 */
router.delete('/:subscriptionId', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const subscription = await __1.subscriptionService.cancelSubscription(subscriptionId);
        (0, metrics_middleware_1.recordSubscription)('canceled', subscription.status);
        console.log(`✅ Subscription canceled: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error canceling subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/:subscriptionId/cancel-at-period-end
 * إلغاء اشتراك في نهاية الفترة
 */
router.post('/:subscriptionId/cancel-at-period-end', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const subscription = await __1.subscriptionService.cancelSubscriptionAtPeriodEnd(subscriptionId);
        console.log(`✅ Subscription set to cancel at period end: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error setting cancel at period end:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/:subscriptionId/reactivate
 * إعادة تفعيل اشتراك ملغي
 */
router.post('/:subscriptionId/reactivate', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const subscription = await __1.subscriptionService.reactivateSubscription(subscriptionId);
        (0, metrics_middleware_1.recordSubscription)('reactivated', subscription.status);
        console.log(`✅ Subscription reactivated: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error reactivating subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/:subscriptionId/pause
 * إيقاف اشتراك مؤقتاً
 */
router.post('/:subscriptionId/pause', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const { resumesAt } = req.body;
        const resumeDate = resumesAt ? new Date(resumesAt) : undefined;
        const subscription = await __1.subscriptionService.pauseSubscription(subscriptionId, resumeDate);
        (0, metrics_middleware_1.recordSubscription)('paused', subscription.status);
        console.log(`✅ Subscription paused: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error pausing subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/:subscriptionId/resume
 * استئناف اشتراك متوقف
 */
router.post('/:subscriptionId/resume', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const subscriptionId = req.params.subscriptionId;
        const subscription = await __1.subscriptionService.resumeSubscription(subscriptionId);
        (0, metrics_middleware_1.recordSubscription)('resumed', subscription.status);
        console.log(`✅ Subscription resumed: ${subscription.id}`);
        res.json({ subscription });
    }
    catch (error) {
        console.error('❌ Error resuming subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/subscriptions/:subscriptionId/invoice-preview
 * معاينة الفاتورة القادمة للاشتراك
 */
router.get('/:subscriptionId/invoice-preview', (0, auth_middleware_1.validateSubscriptionOwnership)(), async (req, res) => {
    try {
        const customerId = req.customerId;
        const subscriptionId = req.params.subscriptionId;
        const newPriceId = req.query.newPriceId;
        const subscription = await __1.stripe.subscriptions.retrieve(subscriptionId);
        const invoiceParams = {
            customer: customerId,
            subscription: subscriptionId,
        };
        // إذا تم تحديد سعر جديد، أضفه للمعاينة
        if (newPriceId) {
            invoiceParams.subscription_items = [
                {
                    id: subscription.items.data[0].id,
                    price: newPriceId,
                },
            ];
        }
        const invoice = await __1.stripe.invoices.retrieveUpcoming(invoiceParams);
        res.json({ invoice });
    }
    catch (error) {
        console.error('❌ Error fetching invoice preview:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/subscriptions/invoice-preview
 * معاينة الفاتورة (مواءمة مع server.js)
 */
router.get('/invoice-preview', (0, auth_middleware_1.requireCustomer)(), async (req, res) => {
    try {
        console.log('📤 Processing /invoice-preview request');
        const customerId = req.customerId;
        const subscriptionId = req.query.subscriptionId;
        const newPriceLookupKey = req.query.newPriceLookupKey;
        // محاولة الحصول على priceId من المتغيرات البيئية إذا تم توفير lookup key
        let priceId = newPriceLookupKey ? process.env[newPriceLookupKey.toUpperCase()] : req.query.priceId;
        if (!subscriptionId) {
            res.status(400).json({ error: { message: 'Subscription ID is required' } });
            return;
        }
        const subscription = await __1.stripe.subscriptions.retrieve(subscriptionId);
        const subscriptionItem = subscription.items.data[0];
        const items = subscriptionItem ? [{
                id: subscriptionItem.id,
                price: priceId,
            }] : undefined;
        const invoice = await __1.stripe.invoices.retrieveUpcoming({
            customer: customerId,
            subscription: subscriptionId,
            subscription_items: items,
        });
        console.log('📤 Sending /invoice-preview response');
        res.json({ invoice });
    }
    catch (error) {
        console.error('❌ Error in /invoice-preview:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/cancel
 * إلغاء اشتراك (مواءمة مع server.js)
 */
router.post('/cancel', (0, auth_middleware_1.requireCustomer)(), async (req, res) => {
    try {
        console.log('📤 Processing /cancel-subscription request');
        const { subscriptionId } = req.body;
        if (!subscriptionId) {
            res.status(400).json({ error: { message: 'Subscription ID is required' } });
            return;
        }
        // التحقق من ملكية الاشتراك
        const subscription = await __1.stripe.subscriptions.retrieve(subscriptionId);
        if (subscription.customer !== req.customerId) {
            res.status(403).json({ error: { message: 'Access denied: You do not own this subscription' } });
            return;
        }
        const deletedSubscription = await __1.stripe.subscriptions.cancel(subscriptionId);
        (0, metrics_middleware_1.recordSubscription)('canceled', deletedSubscription.status);
        console.log('📤 Sending /cancel-subscription response');
        res.json({ subscription: deletedSubscription });
    }
    catch (error) {
        console.error('❌ Error in /cancel-subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/subscriptions/update
 * تحديث اشتراك (مواءمة مع server.js)
 */
router.post('/update', (0, auth_middleware_1.requireCustomer)(), async (req, res) => {
    try {
        console.log('📤 Processing /update-subscription request');
        const { subscriptionId, newPriceLookupKey } = req.body;
        // استخراج السعر من المتغيرات البيئية
        const priceId = newPriceLookupKey ? process.env[newPriceLookupKey.toUpperCase()] : undefined;
        if (!subscriptionId) {
            res.status(400).json({ error: { message: 'Subscription ID is required' } });
            return;
        }
        // التحقق من ملكية الاشتراك
        const subscription = await __1.stripe.subscriptions.retrieve(subscriptionId);
        if (subscription.customer !== req.customerId) {
            res.status(403).json({ error: { message: 'Access denied: You do not own this subscription' } });
            return;
        }
        const updatedSubscription = await __1.stripe.subscriptions.update(subscriptionId, {
            items: [{
                    id: subscription.items.data[0].id,
                    price: priceId,
                }],
        });
        (0, metrics_middleware_1.recordSubscription)('updated', updatedSubscription.status);
        console.log('📤 Sending /update-subscription response');
        res.json({ subscription: updatedSubscription });
    }
    catch (error) {
        console.error('❌ Error in /update-subscription:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=subscription.routes.js.map