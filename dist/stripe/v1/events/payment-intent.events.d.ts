import Stripe from 'stripe';
/**
 * أنواع معالجات أحداث Payment Intent
 */
export type PaymentIntentEventCallback = (paymentIntent: Stripe.PaymentIntent, event: Stripe.Event) => Promise<void>;
/**
 * مدير أحداث Payment Intent
 * يتولى تسجيل ومعالجة أحداث Payment Intent
 */
declare class PaymentIntentEvents {
    private successCallbacks;
    private failedCallbacks;
    private createdCallbacks;
    constructor();
    /**
     * تسجيل المعالجات الداخلية
     */
    private registerInternalHandlers;
    /**
     * تنفيذ callbacks
     */
    private executeCallbacks;
    /**
     * تسجيل callback عند نجاح الدفع
     */
    onSuccess(callback: PaymentIntentEventCallback): void;
    /**
     * تسجيل callback عند فشل الدفع
     */
    onFailed(callback: PaymentIntentEventCallback): void;
    /**
     * تسجيل callback عند إنشاء Payment Intent
     */
    onCreated(callback: PaymentIntentEventCallback): void;
    /**
     * إزالة جميع callbacks
     */
    removeAllCallbacks(): void;
    /**
     * معالجة حدث نجاح الدفع
     */
    static handleSucceeded(paymentIntent: Stripe.PaymentIntent): void;
    /**
     * معالجة حدث فشل الدفع
     */
    static handleFailed(paymentIntent: Stripe.PaymentIntent): void;
}
export declare const paymentIntentEvents: PaymentIntentEvents;
export {};
//# sourceMappingURL=payment-intent.events.d.ts.map