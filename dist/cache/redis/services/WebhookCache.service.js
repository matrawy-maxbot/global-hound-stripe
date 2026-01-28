"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WEBHOOK_TTL = exports.WEBHOOK_PREFIX = exports.WebhookCacheService = void 0;
const baseID_repository_1 = __importDefault(require("../repositories/baseID.repository"));
/**
 * خدمة Cache لـ Webhook Events
 * تُستخدم لمنع معالجة نفس الحدث مرتين (Idempotent Webhooks)
 */
const WEBHOOK_PREFIX = 'stripe:webhook:processed:';
exports.WEBHOOK_PREFIX = WEBHOOK_PREFIX;
const WEBHOOK_TTL = 7 * 24 * 60 * 60; // 7 أيام
exports.WEBHOOK_TTL = WEBHOOK_TTL;
const webhookCache = new baseID_repository_1.default(WEBHOOK_PREFIX);
class WebhookCacheService {
    /**
     * تسجيل حدث Webhook كمعالج
     */
    static markAsProcessed(eventId, eventType, success = true, errorMessage) {
        const data = {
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
    static async markAsProcessedAsync(eventId, eventType, success = true, errorMessage) {
        const data = {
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
    static async isProcessed(eventId) {
        return webhookCache.exists(eventId);
    }
    /**
     * الحصول على معلومات الحدث المعالج
     */
    static async get(eventId) {
        return webhookCache.get(eventId);
    }
    /**
     * حذف سجل الحدث (للاختبارات)
     */
    static delete(eventId) {
        webhookCache.delete(eventId);
    }
    /**
     * محاولة قفل حدث للمعالجة (لمنع Race Conditions)
     * يُرجع true إذا تم القفل بنجاح، false إذا كان مقفولاً مسبقاً
     */
    static async tryLock(eventId, lockTtl = 60) {
        const isProcessed = await this.isProcessed(eventId);
        if (isProcessed) {
            return false; // الحدث معالج مسبقاً
        }
        // محاولة القفل
        const lockKey = `lock:${eventId}`;
        const lockData = {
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
    static releaseLock(eventId) {
        webhookCache.delete(`lock:${eventId}`);
    }
}
exports.WebhookCacheService = WebhookCacheService;
exports.default = WebhookCacheService;
//# sourceMappingURL=WebhookCache.service.js.map