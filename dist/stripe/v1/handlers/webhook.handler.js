"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhookHandler = exports.WebhookHandler = void 0;
const webhook_service_1 = require("../services/webhook.service");
const stripe_config_1 = require("../config/stripe.config");
/**
 * معالج Webhook الرئيسي
 * يتولى استقبال ومعالجة أحداث Stripe Webhook
 */
class WebhookHandler {
    /**
     * معالجة طلب Webhook
     */
    async handleWebhook(req, res, next) {
        try {
            const signature = req.headers['stripe-signature'];
            if (!signature) {
                res.status(400).json({ error: 'Missing stripe-signature header' });
                return;
            }
            const result = await webhook_service_1.webhookService.verifyAndProcessEvent(req.body, signature);
            if (!result.success) {
                console.error('❌ Webhook processing failed:', result.error);
                res.status(400).json({ error: result.error });
                return;
            }
            console.log(`✅ Webhook processed: ${result.eventType} (${result.eventId})`);
            res.status(200).json({ received: true, eventId: result.eventId });
        }
        catch (error) {
            console.error('❌ Webhook handler error:', error);
            next(error);
        }
    }
    /**
     * معالج حدث نجاح الدفع
     */
    handlePaymentIntentSucceeded(event) {
        const paymentIntent = event.data.object;
        console.log(`💰 Payment succeeded: ${paymentIntent.id}`);
        console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
        console.log(`   Customer: ${paymentIntent.customer}`);
    }
    /**
     * معالج حدث فشل الدفع
     */
    handlePaymentIntentFailed(event) {
        const paymentIntent = event.data.object;
        console.log(`❌ Payment failed: ${paymentIntent.id}`);
        console.log(`   Error: ${paymentIntent.last_payment_error?.message}`);
    }
    /**
     * معالج إنشاء الاشتراك
     */
    handleSubscriptionCreated(event) {
        const subscription = event.data.object;
        console.log(`📦 Subscription created: ${subscription.id}`);
        console.log(`   Customer: ${subscription.customer}`);
        console.log(`   Status: ${subscription.status}`);
    }
    /**
     * معالج تحديث الاشتراك
     */
    handleSubscriptionUpdated(event) {
        const subscription = event.data.object;
        console.log(`🔄 Subscription updated: ${subscription.id}`);
        console.log(`   Status: ${subscription.status}`);
    }
    /**
     * معالج إلغاء الاشتراك
     */
    handleSubscriptionDeleted(event) {
        const subscription = event.data.object;
        console.log(`🗑️ Subscription deleted: ${subscription.id}`);
        console.log(`   Customer: ${subscription.customer}`);
    }
    /**
     * معالج نجاح دفع الفاتورة
     */
    handleInvoicePaymentSucceeded(event) {
        const invoice = event.data.object;
        console.log(`📄 Invoice payment succeeded: ${invoice.id}`);
        console.log(`   Amount Paid: ${invoice.amount_paid}`);
        console.log(`   Customer: ${invoice.customer}`);
    }
    /**
     * معالج فشل دفع الفاتورة
     */
    handleInvoicePaymentFailed(event) {
        const invoice = event.data.object;
        console.log(`❌ Invoice payment failed: ${invoice.id}`);
        console.log(`   Customer: ${invoice.customer}`);
    }
    /**
     * تسجيل جميع المعالجات الافتراضية
     */
    registerDefaultHandlers() {
        // Payment Intent events
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED, async (event) => this.handlePaymentIntentSucceeded(event));
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED, async (event) => this.handlePaymentIntentFailed(event));
        // Subscription events
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_CREATED, async (event) => this.handleSubscriptionCreated(event));
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED, async (event) => this.handleSubscriptionUpdated(event));
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_DELETED, async (event) => this.handleSubscriptionDeleted(event));
        // Invoice events
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED, async (event) => this.handleInvoicePaymentSucceeded(event));
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED, async (event) => this.handleInvoicePaymentFailed(event));
        console.log('✅ Default webhook handlers registered');
    }
}
exports.WebhookHandler = WebhookHandler;
// تصدير instance واحد
exports.webhookHandler = new WebhookHandler();
//# sourceMappingURL=webhook.handler.js.map