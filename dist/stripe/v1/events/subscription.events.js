"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.subscriptionEvents = void 0;
const webhook_service_1 = require("../services/webhook.service");
const stripe_config_1 = require("../config/stripe.config");
/**
 * مدير أحداث الاشتراكات
 * يتولى تسجيل ومعالجة أحداث الاشتراكات والفواتير
 */
class SubscriptionEvents {
    constructor() {
        this.createdCallbacks = [];
        this.updatedCallbacks = [];
        this.deletedCallbacks = [];
        this.trialEndingCallbacks = [];
        this.invoiceSuccessCallbacks = [];
        this.invoiceFailedCallbacks = [];
        this.registerInternalHandlers();
    }
    /**
     * تسجيل المعالجات الداخلية
     */
    registerInternalHandlers() {
        // معالج إنشاء الاشتراك
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_CREATED, async (event) => {
            const subscription = event.data.object;
            await this.executeSubscriptionCallbacks(this.createdCallbacks, subscription, event);
        });
        // معالج تحديث الاشتراك
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED, async (event) => {
            const subscription = event.data.object;
            await this.executeSubscriptionCallbacks(this.updatedCallbacks, subscription, event);
        });
        // معالج حذف الاشتراك
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_DELETED, async (event) => {
            const subscription = event.data.object;
            await this.executeSubscriptionCallbacks(this.deletedCallbacks, subscription, event);
        });
        // معالج اقتراب انتهاء الفترة التجريبية
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_TRIAL_WILL_END, async (event) => {
            const subscription = event.data.object;
            await this.executeSubscriptionCallbacks(this.trialEndingCallbacks, subscription, event);
        });
        // معالج نجاح دفع الفاتورة
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED, async (event) => {
            const invoice = event.data.object;
            await this.executeInvoiceCallbacks(this.invoiceSuccessCallbacks, invoice, event);
        });
        // معالج فشل دفع الفاتورة
        webhook_service_1.webhookService.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED, async (event) => {
            const invoice = event.data.object;
            await this.executeInvoiceCallbacks(this.invoiceFailedCallbacks, invoice, event);
        });
    }
    /**
     * تنفيذ subscription callbacks
     */
    async executeSubscriptionCallbacks(callbacks, subscription, event) {
        for (const callback of callbacks) {
            try {
                await callback(subscription, event);
            }
            catch (error) {
                console.error('❌ Subscription event callback error:', error);
            }
        }
    }
    /**
     * تنفيذ invoice callbacks
     */
    async executeInvoiceCallbacks(callbacks, invoice, event) {
        for (const callback of callbacks) {
            try {
                await callback(invoice, event);
            }
            catch (error) {
                console.error('❌ Invoice event callback error:', error);
            }
        }
    }
    /**
     * تسجيل callback عند إنشاء اشتراك
     */
    onCreated(callback) {
        this.createdCallbacks.push(callback);
        console.log('📝 Registered subscription created callback');
    }
    /**
     * تسجيل callback عند تحديث اشتراك
     */
    onUpdated(callback) {
        this.updatedCallbacks.push(callback);
        console.log('📝 Registered subscription updated callback');
    }
    /**
     * تسجيل callback عند حذف اشتراك
     */
    onDeleted(callback) {
        this.deletedCallbacks.push(callback);
        console.log('📝 Registered subscription deleted callback');
    }
    /**
     * تسجيل callback عند اقتراب انتهاء الفترة التجريبية
     */
    onTrialEnding(callback) {
        this.trialEndingCallbacks.push(callback);
        console.log('📝 Registered subscription trial ending callback');
    }
    /**
     * تسجيل callback عند نجاح دفع الفاتورة
     */
    onInvoicePaid(callback) {
        this.invoiceSuccessCallbacks.push(callback);
        console.log('📝 Registered invoice paid callback');
    }
    /**
     * تسجيل callback عند فشل دفع الفاتورة
     */
    onInvoiceFailed(callback) {
        this.invoiceFailedCallbacks.push(callback);
        console.log('📝 Registered invoice failed callback');
    }
    /**
     * إزالة جميع callbacks
     */
    removeAllCallbacks() {
        this.createdCallbacks = [];
        this.updatedCallbacks = [];
        this.deletedCallbacks = [];
        this.trialEndingCallbacks = [];
        this.invoiceSuccessCallbacks = [];
        this.invoiceFailedCallbacks = [];
        console.log('🗑️ All subscription callbacks removed');
    }
    /**
     * معالجة حدث إنشاء الاشتراك
     */
    static handleCreated(subscription) {
        console.log('📦 Subscription Created');
        console.log(`   ID: ${subscription.id}`);
        console.log(`   Customer: ${subscription.customer}`);
        console.log(`   Status: ${subscription.status}`);
        console.log(`   Items: ${subscription.items.data.length}`);
    }
    /**
     * معالجة حدث تحديث الاشتراك
     */
    static handleUpdated(subscription) {
        console.log('🔄 Subscription Updated');
        console.log(`   ID: ${subscription.id}`);
        console.log(`   Status: ${subscription.status}`);
        console.log(`   Cancel at period end: ${subscription.cancel_at_period_end}`);
    }
    /**
     * معالجة حدث حذف الاشتراك
     */
    static handleDeleted(subscription) {
        console.log('🗑️ Subscription Deleted');
        console.log(`   ID: ${subscription.id}`);
        console.log(`   Customer: ${subscription.customer}`);
        console.log(`   Ended at: ${subscription.ended_at}`);
    }
    /**
     * معالجة حدث اقتراب انتهاء الفترة التجريبية
     */
    static handleTrialEnding(subscription) {
        console.log('⏰ Trial Ending Soon');
        console.log(`   ID: ${subscription.id}`);
        console.log(`   Customer: ${subscription.customer}`);
        console.log(`   Trial ends: ${subscription.trial_end}`);
    }
}
// تصدير instance واحد
exports.subscriptionEvents = new SubscriptionEvents();
//# sourceMappingURL=subscription.events.js.map