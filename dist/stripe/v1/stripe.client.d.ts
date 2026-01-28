import Stripe from 'stripe';
/**
 * Stripe Client Singleton
 * تهيئة واحدة لـ Stripe client تُستخدم في كل التطبيق
 */
declare class StripeClient {
    private static instance;
    /**
     * الحصول على Stripe instance (Singleton Pattern)
     */
    static getInstance(): Stripe;
    /**
     * إعادة تعيين الـ instance (مفيد للاختبارات)
     */
    static reset(): void;
}
export declare const stripe: Stripe;
export { StripeClient };
//# sourceMappingURL=stripe.client.d.ts.map