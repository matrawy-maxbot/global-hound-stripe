import Stripe from 'stripe';
import { SupportedCurrency } from '../config/stripe.config';
import { PaymentIntentStatus, CreatePaymentIntentData, UpdatePaymentIntentData, FormattedPaymentIntent, ListPaymentIntentsOptions, ConfirmPaymentIntentOptions } from '../types';
/**
 * خدمة إدارة Payment Intents في Stripe
 * تتيح إنشاء وإدارة عمليات الدفع
 */
declare class PaymentIntentService {
    /**
     * إنشاء Payment Intent جديد
     */
    createPaymentIntent(data: CreatePaymentIntentData): Promise<FormattedPaymentIntent>;
    /**
     * إنشاء Payment Intent بسيط (للاستخدام السريع)
     */
    createSimplePaymentIntent(amount: number, currency: SupportedCurrency, customerId?: string): Promise<FormattedPaymentIntent>;
    /**
     * الحصول على Payment Intent بواسطة المعرف
     */
    getPaymentIntent(paymentIntentId: string): Promise<FormattedPaymentIntent>;
    /**
     * تحديث Payment Intent
     */
    updatePaymentIntent(paymentIntentId: string, data: UpdatePaymentIntentData): Promise<FormattedPaymentIntent>;
    /**
     * تأكيد Payment Intent
     */
    confirmPaymentIntent(paymentIntentId: string, options?: ConfirmPaymentIntentOptions): Promise<FormattedPaymentIntent>;
    /**
     * التقاط Payment Intent (للـ Manual Capture)
     */
    capturePaymentIntent(paymentIntentId: string, amountToCapture?: number): Promise<FormattedPaymentIntent>;
    /**
     * إلغاء Payment Intent
     */
    cancelPaymentIntent(paymentIntentId: string, cancellationReason?: Stripe.PaymentIntentCancelParams.CancellationReason): Promise<FormattedPaymentIntent>;
    /**
     * الحصول على قائمة Payment Intents
     */
    listPaymentIntents(options?: ListPaymentIntentsOptions): Promise<{
        paymentIntents: FormattedPaymentIntent[];
        hasMore: boolean;
    }>;
    /**
     * البحث في Payment Intents
     */
    searchPaymentIntents(query: string): Promise<FormattedPaymentIntent[]>;
    /**
     * الحصول على Payment Intents لعميل معين
     */
    getPaymentIntentsForCustomer(customerId: string, limit?: number): Promise<FormattedPaymentIntent[]>;
    /**
     * إعادة المحاولة لـ Payment Intent فاشل
     */
    retryPaymentIntent(paymentIntentId: string, paymentMethodId?: string): Promise<FormattedPaymentIntent>;
    /**
     * إنشاء Payment Intent مع Setup Future Usage
     */
    createPaymentIntentForFutureUse(amount: number, currency: SupportedCurrency, customerId: string, setupFutureUsage?: 'on_session' | 'off_session'): Promise<FormattedPaymentIntent>;
    /**
     * إحصائيات Payment Intents
     * @param startDate تاريخ البداية (اختياري)
     * @param endDate تاريخ النهاية (اختياري)
     * @param maxRecords الحد الأقصى للسجلات (افتراضي: 1000، أقصى: 10000)
     */
    getPaymentIntentStats(startDate?: Date, endDate?: Date, maxRecords?: number): Promise<{
        total: number;
        succeeded: number;
        failed: number;
        pending: number;
        totalAmount: number;
        byStatus: Record<PaymentIntentStatus, number>;
        isComplete: boolean;
    }>;
    /**
     * إنشاء Payment Intent مع التقاط يدوي
     */
    createAuthOnlyPaymentIntent(amount: number, currency: SupportedCurrency, customerId?: string, paymentMethodId?: string): Promise<FormattedPaymentIntent>;
    /**
     * تنسيق بيانات Payment Intent
     */
    private formatPaymentIntent;
}
export declare const paymentIntentService: PaymentIntentService;
export { PaymentIntentService };
export default paymentIntentService;
//# sourceMappingURL=payment-intent.service.d.ts.map