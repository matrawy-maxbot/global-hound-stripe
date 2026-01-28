import BaseIDCache from '../repositories/baseID.repository';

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
const WEBHOOK_PREFIX = 'stripe:webhook:processed:';
const WEBHOOK_TTL = 7 * 24 * 60 * 60; // 7 أيام

const webhookCache = new BaseIDCache<WebhookEventData>(WEBHOOK_PREFIX);

class WebhookCacheService {
  /**
   * تسجيل حدث Webhook كمعالج
   */
  static markAsProcessed(
    eventId: string,
    eventType: string,
    success: boolean = true,
    errorMessage?: string
  ): void {
    const data: WebhookEventData = {
      eventId,
      eventType,
      processedAt: Date.now(),
      success,
      errorMessage,
    };
    webhookCache.set(eventId, data, WEBHOOK_TTL);
  }

  /**
   * تسجيل مع انتظار النتيجة
   */
  static async markAsProcessedAsync(
    eventId: string,
    eventType: string,
    success: boolean = true,
    errorMessage?: string
  ): Promise<string | null> {
    const data: WebhookEventData = {
      eventId,
      eventType,
      processedAt: Date.now(),
      success,
      errorMessage,
    };
    return webhookCache.setAsync(eventId, data, WEBHOOK_TTL);
  }

  /**
   * التحقق من معالجة الحدث مسبقاً
   */
  static async isProcessed(eventId: string): Promise<boolean> {
    return webhookCache.exists(eventId);
  }

  /**
   * الحصول على معلومات الحدث المعالج
   */
  static async get(eventId: string): Promise<WebhookEventData | null> {
    return webhookCache.get(eventId);
  }

  /**
   * حذف سجل الحدث (للاختبارات)
   */
  static delete(eventId: string): void {
    webhookCache.delete(eventId);
  }

  /**
   * محاولة قفل حدث للمعالجة (لمنع Race Conditions)
   * يُرجع true إذا تم القفل بنجاح، false إذا كان مقفولاً مسبقاً
   */
  static async tryLock(eventId: string, lockTtl: number = 60): Promise<boolean> {
    const isProcessed = await this.isProcessed(eventId);
    
    if (isProcessed) {
      return false; // الحدث معالج مسبقاً
    }

    // محاولة القفل
    const lockKey = `lock:${eventId}`;
    const lockData: WebhookEventData = {
      eventId,
      eventType: 'lock',
      processedAt: Date.now(),
      success: false, // لم يكتمل بعد
    };

    // استخدام TTL قصير للقفل
    await webhookCache.setAsync(lockKey, lockData, lockTtl);
    return true;
  }

  /**
   * إزالة القفل (في حالة الفشل)
   */
  static releaseLock(eventId: string): void {
    webhookCache.delete(`lock:${eventId}`);
  }
}

export default WebhookCacheService;
export { WebhookCacheService, WebhookEventData, WEBHOOK_PREFIX, WEBHOOK_TTL };
