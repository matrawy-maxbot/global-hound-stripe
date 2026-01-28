import { SupportedCurrency } from '../config/stripe.config';
/**
 * بيانات إنشاء Checkout Session للاشتراك
 */
export interface CreateCheckoutSessionData {
    customerId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode?: 'subscription' | 'payment';
    quantity?: number;
    trialPeriodDays?: number;
    metadata?: Record<string, string>;
    allowPromotionCodes?: boolean;
}
/**
 * بيانات إنشاء Checkout Session للدفع لمرة واحدة
 */
export interface CreatePaymentCheckoutData {
    customerId?: string;
    customerEmail?: string;
    lineItems: Array<{
        priceId?: string;
        name?: string;
        amount?: number;
        currency?: SupportedCurrency;
        quantity: number;
    }>;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
}
/**
 * واجهة Checkout Session المُنسقة
 */
export interface FormattedCheckoutSession {
    id: string;
    url: string | null;
    status: string;
    customerId: string | null;
    customerEmail: string | null;
    mode: string;
    paymentStatus: string;
    subscriptionId: string | null;
    paymentIntentId: string | null;
    amountTotal: number | null;
    currency: string | null;
    created: Date;
    expiresAt: Date;
    metadata: Record<string, string>;
}
/**
 * خدمة إدارة Checkout Sessions في Stripe
 * تتيح إنشاء جلسات دفع آمنة تتم على صفحة Stripe المستضافة
 */
declare class CheckoutService {
    /**
     * إنشاء Checkout Session للاشتراك
     */
    createSubscriptionCheckout(data: CreateCheckoutSessionData): Promise<FormattedCheckoutSession>;
    /**
     * إنشاء Checkout Session للدفع لمرة واحدة
     */
    createPaymentCheckout(data: CreatePaymentCheckoutData): Promise<FormattedCheckoutSession>;
    /**
     * الحصول على Checkout Session
     */
    getCheckoutSession(sessionId: string): Promise<FormattedCheckoutSession>;
    /**
     * إلغاء Checkout Session (إذا لم تنتهِ صلاحيتها)
     */
    expireCheckoutSession(sessionId: string): Promise<FormattedCheckoutSession>;
    /**
     * الحصول على قائمة Checkout Sessions
     */
    listCheckoutSessions(options?: {
        limit?: number;
        customerId?: string;
        status?: 'open' | 'complete' | 'expired';
        startingAfter?: string;
    }): Promise<{
        sessions: FormattedCheckoutSession[];
        hasMore: boolean;
    }>;
    /**
     * تنسيق Checkout Session
     */
    private formatCheckoutSession;
}
export declare const checkoutService: CheckoutService;
export { CheckoutService };
//# sourceMappingURL=checkout.service.d.ts.map