import Stripe from 'stripe';
/**
 * أنواع معالجات أحداث الاشتراك
 */
export type SubscriptionEventCallback = (subscription: Stripe.Subscription, event: Stripe.Event) => Promise<void>;
/**
 * أنواع معالجات أحداث الفاتورة
 */
export type InvoiceEventCallback = (invoice: Stripe.Invoice, event: Stripe.Event) => Promise<void>;
/**
 * مدير أحداث الاشتراكات
 * يتولى تسجيل ومعالجة أحداث الاشتراكات والفواتير
 */
declare class SubscriptionEvents {
    private createdCallbacks;
    private updatedCallbacks;
    private deletedCallbacks;
    private trialEndingCallbacks;
    private invoiceSuccessCallbacks;
    private invoiceFailedCallbacks;
    constructor();
    /**
     * تسجيل المعالجات الداخلية
     */
    private registerInternalHandlers;
    /**
     * تنفيذ subscription callbacks
     */
    private executeSubscriptionCallbacks;
    /**
     * تنفيذ invoice callbacks
     */
    private executeInvoiceCallbacks;
    /**
     * تسجيل callback عند إنشاء اشتراك
     */
    onCreated(callback: SubscriptionEventCallback): void;
    /**
     * تسجيل callback عند تحديث اشتراك
     */
    onUpdated(callback: SubscriptionEventCallback): void;
    /**
     * تسجيل callback عند حذف اشتراك
     */
    onDeleted(callback: SubscriptionEventCallback): void;
    /**
     * تسجيل callback عند اقتراب انتهاء الفترة التجريبية
     */
    onTrialEnding(callback: SubscriptionEventCallback): void;
    /**
     * تسجيل callback عند نجاح دفع الفاتورة
     */
    onInvoicePaid(callback: InvoiceEventCallback): void;
    /**
     * تسجيل callback عند فشل دفع الفاتورة
     */
    onInvoiceFailed(callback: InvoiceEventCallback): void;
    /**
     * إزالة جميع callbacks
     */
    removeAllCallbacks(): void;
    /**
     * معالجة حدث إنشاء الاشتراك
     */
    static handleCreated(subscription: Stripe.Subscription): void;
    /**
     * معالجة حدث تحديث الاشتراك
     */
    static handleUpdated(subscription: Stripe.Subscription): void;
    /**
     * معالجة حدث حذف الاشتراك
     */
    static handleDeleted(subscription: Stripe.Subscription): void;
    /**
     * معالجة حدث اقتراب انتهاء الفترة التجريبية
     */
    static handleTrialEnding(subscription: Stripe.Subscription): void;
}
export declare const subscriptionEvents: SubscriptionEvents;
export {};
//# sourceMappingURL=subscription.events.d.ts.map