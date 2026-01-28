import type { Request, Response, NextFunction } from 'express';
import Stripe from 'stripe';
/**
 * معالج Webhook الرئيسي
 * يتولى استقبال ومعالجة أحداث Stripe Webhook
 */
export declare class WebhookHandler {
    /**
     * معالجة طلب Webhook
     */
    handleWebhook(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * معالج حدث نجاح الدفع
     */
    handlePaymentIntentSucceeded(event: Stripe.Event): void;
    /**
     * معالج حدث فشل الدفع
     */
    handlePaymentIntentFailed(event: Stripe.Event): void;
    /**
     * معالج إنشاء الاشتراك
     */
    handleSubscriptionCreated(event: Stripe.Event): void;
    /**
     * معالج تحديث الاشتراك
     */
    handleSubscriptionUpdated(event: Stripe.Event): void;
    /**
     * معالج إلغاء الاشتراك
     */
    handleSubscriptionDeleted(event: Stripe.Event): void;
    /**
     * معالج نجاح دفع الفاتورة
     */
    handleInvoicePaymentSucceeded(event: Stripe.Event): void;
    /**
     * معالج فشل دفع الفاتورة
     */
    handleInvoicePaymentFailed(event: Stripe.Event): void;
    /**
     * تسجيل جميع المعالجات الافتراضية
     */
    registerDefaultHandlers(): void;
}
export declare const webhookHandler: WebhookHandler;
//# sourceMappingURL=webhook.handler.d.ts.map