"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentIntentEvents = void 0;
const webhook_service_1 = require("../services/webhook.service");
const stripe_config_1 = require("../config/stripe.config");
/**
 * مدير أحداث Payment Intent
 * يتولى تسجيل ومعالجة أحداث Payment Intent
 */
class PaymentIntentEvents {
    constructor() {
        this.successCallbacks = [];
        this.failedCallbacks = [];
        this.createdCallbacks = [];
        this.registerInternalHandlers();
    }
    /**
     * تسجيل المعالجات الداخلية
     */
    registerInternalHandlers() {
        // معالج نجاح الدفع
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED, async (event) => {
            const paymentIntent = event.data.object;
            await this.executeCallbacks(this.successCallbacks, paymentIntent, event);
        });
        // معالج فشل الدفع
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED, async (event) => {
            const paymentIntent = event.data.object;
            await this.executeCallbacks(this.failedCallbacks, paymentIntent, event);
        });
        // معالج إنشاء Payment Intent
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_CREATED, async (event) => {
            const paymentIntent = event.data.object;
            await this.executeCallbacks(this.createdCallbacks, paymentIntent, event);
        });
    }
    /**
     * تنفيذ callbacks
     */
    async executeCallbacks(callbacks, paymentIntent, event) {
        for (const callback of callbacks) {
            try {
                await callback(paymentIntent, event);
            }
            catch (error) {
                console.error('❌ Payment Intent event callback error:', error);
            }
        }
    }
    /**
     * تسجيل callback عند نجاح الدفع
     */
    onSuccess(callback) {
        this.successCallbacks.push(callback);
        console.log('📝 Registered payment intent success callback');
    }
    /**
     * تسجيل callback عند فشل الدفع
     */
    onFailed(callback) {
        this.failedCallbacks.push(callback);
        console.log('📝 Registered payment intent failed callback');
    }
    /**
     * تسجيل callback عند إنشاء Payment Intent
     */
    onCreated(callback) {
        this.createdCallbacks.push(callback);
        console.log('📝 Registered payment intent created callback');
    }
    /**
     * إزالة جميع callbacks
     */
    removeAllCallbacks() {
        this.successCallbacks = [];
        this.failedCallbacks = [];
        this.createdCallbacks = [];
        console.log('🗑️ All payment intent callbacks removed');
    }
    /**
     * معالجة حدث نجاح الدفع
     */
    static handleSucceeded(paymentIntent) {
        console.log('💰 Payment Intent Succeeded');
        console.log(`   ID: ${paymentIntent.id}`);
        console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
        console.log(`   Customer: ${paymentIntent.customer || 'Guest'}`);
        console.log(`   Payment Method: ${paymentIntent.payment_method}`);
    }
    /**
     * معالجة حدث فشل الدفع
     */
    static handleFailed(paymentIntent) {
        console.log('❌ Payment Intent Failed');
        console.log(`   ID: ${paymentIntent.id}`);
        console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
        console.log(`   Error: ${paymentIntent.last_payment_error?.message || 'Unknown error'}`);
        console.log(`   Error Code: ${paymentIntent.last_payment_error?.code || 'N/A'}`);
    }
}
// تصدير instance واحد
exports.paymentIntentEvents = new PaymentIntentEvents();
//# sourceMappingURL=payment-intent.events.js.map