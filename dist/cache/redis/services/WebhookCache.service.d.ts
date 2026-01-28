/**
 * بيانات Webhook Event المخزنة
 */
interface WebhookEventData {
    eventId: string;
    eventType: string;
    processedAt: number;
    success: boolean;
    errorMessage?: string;
}
/**
 * خدمة Cache لـ Webhook Events
 * تُستخدم لمنع معالجة نفس الحدث مرتين (Idempotent Webhooks)
 */
declare const WEBHOOK_PREFIX = "stripe:webhook:processed:";
declare const WEBHOOK_TTL: number;
declare class WebhookCacheService {
    /**
     * تسجيل حدث Webhook كمعالج
     */
    static markAsProcessed(eventId: string, eventType: string, success?: boolean, errorMessage?: string): void;
    /**
     * تسجيل مع انتظار النتيجة
     */
    static markAsProcessedAsync(eventId: string, eventType: string, success?: boolean, errorMessage?: string): Promise<string | null>;
    /**
     * التحقق من معالجة الحدث مسبقاً
     */
    static isProcessed(eventId: string): Promise<boolean>;
    /**
     * الحصول على معلومات الحدث المعالج
     */
    static get(eventId: string): Promise<WebhookEventData | null>;
    /**
     * حذف سجل الحدث (للاختبارات)
     */
    static delete(eventId: string): void;
    /**
     * محاولة قفل حدث للمعالجة (لمنع Race Conditions)
     * يُرجع true إذا تم القفل بنجاح، false إذا كان مقفولاً مسبقاً
     */
    static tryLock(eventId: string, lockTtl?: number): Promise<boolean>;
    /**
     * إزالة القفل (في حالة الفشل)
     */
    static releaseLock(eventId: string): void;
}
export default WebhookCacheService;
export { WebhookCacheService, WebhookEventData, WEBHOOK_PREFIX, WEBHOOK_TTL };
//# sourceMappingURL=WebhookCache.service.d.ts.map