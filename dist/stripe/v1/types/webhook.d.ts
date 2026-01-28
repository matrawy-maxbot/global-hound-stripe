import Stripe from 'stripe';
import { WEBHOOK_EVENTS } from '../config/stripe.config';
/**
 * أنواع أحداث Webhook المدعومة
 */
export type WebhookEventType = typeof WEBHOOK_EVENTS[keyof typeof WEBHOOK_EVENTS];
/**
 * واجهة حدث Webhook المُنسق
 */
export interface FormattedWebhookEvent {
    id: string;
    type: WebhookEventType;
    created: Date;
    livemode: boolean;
    data: {
        object: any;
        previousAttributes?: any;
    };
    request: {
        id: string | null;
        idempotencyKey: string | null;
    } | null;
    apiVersion: string | null;
    pendingWebhooks: number;
}
/**
 * واجهة نتيجة التحقق
 */
export interface WebhookVerificationResult {
    valid: boolean;
    event?: Stripe.Event;
    error?: string;
}
/**
 * واجهة معالج الحدث
 */
export type WebhookEventHandler = (event: Stripe.Event) => Promise<void>;
/**
 * واجهة تسجيل المعالجات
 */
export interface WebhookHandlerRegistry {
    [eventType: string]: WebhookEventHandler[];
}
//# sourceMappingURL=webhook.d.ts.map