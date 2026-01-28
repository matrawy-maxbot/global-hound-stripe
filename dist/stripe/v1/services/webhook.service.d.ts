import Stripe from 'stripe';
import { WebhookEventType, FormattedWebhookEvent, WebhookVerificationResult, WebhookEventHandler } from '../types';
/**
 * خدمة إدارة Webhooks في Stripe
 * تتيح التحقق من الأحداث ومعالجتها
 * تستخدم Redis للتحقق من معالجة الأحداث (Idempotent Webhooks)
 */
declare class WebhookService {
    private handlers;
    private useRedisCache;
    constructor();
    /**
     * التحقق من توقيع Webhook
     */
    verifyWebhookSignature(payload: string | Buffer, signature: string, webhookSecret?: string): WebhookVerificationResult;
    /**
     * التحقق من الحدث ومعالجته
     */
    verifyAndProcessEvent(payload: string | Buffer, signature: string, webhookSecret?: string): Promise<{
        success: boolean;
        eventId?: string;
        eventType?: string;
        error?: string;
    }>;
    /**
     * تسجيل معالج لنوع حدث معين
     */
    registerHandler(eventType: WebhookEventType | string, handler: WebhookEventHandler): void;
    /**
     * إزالة معالج لنوع حدث معين
     */
    removeHandler(eventType: WebhookEventType | string, handler: WebhookEventHandler): void;
    /**
     * إزالة جميع المعالجات لنوع حدث معين
     */
    removeAllHandlers(eventType: WebhookEventType | string): void;
    /**
     * معالجة حدث Webhook
     */
    processEvent(event: Stripe.Event): Promise<void>;
    /**
     * الحصول على حدث من Stripe بواسطة المعرف
     */
    getEvent(eventId: string): Promise<FormattedWebhookEvent>;
    /**
     * الحصول على قائمة الأحداث
     */
    listEvents(options?: {
        limit?: number;
        startingAfter?: string;
        endingBefore?: string;
        type?: string;
        created?: {
            gt?: number;
            gte?: number;
            lt?: number;
            lte?: number;
        };
        deliverySuccess?: boolean;
    }): Promise<{
        events: FormattedWebhookEvent[];
        hasMore: boolean;
    }>;
    /**
     * الحصول على أحداث فاشلة التسليم
     */
    getFailedEvents(limit?: number): Promise<FormattedWebhookEvent[]>;
    /**
     * التحقق من معالجة الحدث مسبقاً (باستخدام Redis)
     */
    isEventProcessed(eventId: string): Promise<boolean>;
    /**
     * تسجيل الحدث كمعالج (في Redis)
     */
    markEventAsProcessed(eventId: string, eventType: string): Promise<void>;
    /**
     * تسجيل حدث فاشل
     */
    markEventAsFailed(eventId: string, eventType: string, errorMessage: string): Promise<void>;
    /**
     * الحصول على المعالجات المسجلة
     */
    getRegisteredHandlers(): {
        [eventType: string]: number;
    };
    /**
     * إنشاء Webhook Endpoint جديد
     */
    createWebhookEndpoint(data: {
        url: string;
        enabledEvents: WebhookEventType[];
        description?: string;
        metadata?: Record<string, string>;
    }): Promise<{
        id: string;
        url: string;
        secret: string;
        status: string;
        enabledEvents: string[];
    }>;
    /**
     * الحصول على قائمة Webhook Endpoints
     */
    listWebhookEndpoints(limit?: number): Promise<Array<{
        id: string;
        url: string;
        status: string;
        enabledEvents: string[];
    }>>;
    /**
     * تحديث Webhook Endpoint
     */
    updateWebhookEndpoint(endpointId: string, data: {
        url?: string;
        enabledEvents?: WebhookEventType[];
        description?: string;
        disabled?: boolean;
    }): Promise<{
        id: string;
        url: string;
        status: string;
        enabledEvents: string[];
    }>;
    /**
     * حذف Webhook Endpoint
     */
    deleteWebhookEndpoint(endpointId: string): Promise<{
        id: string;
        deleted: boolean;
    }>;
    /**
     * إعادة إرسال حدث Webhook
     */
    resendEvent(eventId: string): Promise<void>;
    /**
     * تنسيق حدث Webhook
     */
    private formatEvent;
    /**
     * تسجيل المعالجات الافتراضية
     */
    registerDefaultHandlers(): void;
}
export declare const webhookService: WebhookService;
export { WebhookService };
export default webhookService;
//# sourceMappingURL=webhook.service.d.ts.map