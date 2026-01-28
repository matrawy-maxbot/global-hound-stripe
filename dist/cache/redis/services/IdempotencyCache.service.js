"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IDEMPOTENCY_TTL = exports.IDEMPOTENCY_PREFIX = exports.IdempotencyCacheService = void 0;
const baseID_repository_1 = __importDefault(require("../repositories/baseID.repository"));
/**
 * خدمة Cache لـ Idempotency Keys
 * تُستخدم لمنع تكرار العمليات في Stripe
 */
const IDEMPOTENCY_PREFIX = 'stripe:idempotency:';
exports.IDEMPOTENCY_PREFIX = IDEMPOTENCY_PREFIX;
const IDEMPOTENCY_TTL = 24 * 60 * 60; // 24 ساعة
exports.IDEMPOTENCY_TTL = IDEMPOTENCY_TTL;
const idempotencyCache = new baseID_repository_1.default(IDEMPOTENCY_PREFIX);
class IdempotencyCacheService {
    /**
     * تخزين Idempotency Key
     */
    static set(idempotencyKey, data, ttl = IDEMPOTENCY_TTL) {
        const fullData = {
            ...data,
            key: idempotencyKey,
            createdAt: Date.now(),
            expiresAt: Date.now() + ttl * 1000,
        };
        idempotencyCache.set(idempotencyKey, fullData, ttl);
    }
    /**
     * تخزين مع انتظار النتيجة
     */
    static async setAsync(idempotencyKey, data, ttl = IDEMPOTENCY_TTL) {
        const fullData = {
            ...data,
            key: idempotencyKey,
            createdAt: Date.now(),
            expiresAt: Date.now() + ttl * 1000,
        };
        return idempotencyCache.setAsync(idempotencyKey, fullData, ttl);
    }
    /**
     * الحصول على Idempotency Key
     */
    static async get(idempotencyKey) {
        return idempotencyCache.get(idempotencyKey);
    }
    /**
     * التحقق من وجود Idempotency Key
     */
    static async exists(idempotencyKey) {
        return idempotencyCache.exists(idempotencyKey);
    }
    /**
     * حذف Idempotency Key
     */
    static delete(idempotencyKey) {
        idempotencyCache.delete(idempotencyKey);
    }
    /**
     * تحديث حالة Idempotency Key
     */
    static async updateStatus(idempotencyKey, status, response) {
        const existing = await this.get(idempotencyKey);
        if (existing) {
            const ttl = Math.max(1, Math.floor((existing.expiresAt - Date.now()) / 1000));
            idempotencyCache.set(idempotencyKey, { ...existing, status, response }, ttl);
        }
    }
    /**
     * إنشاء أو الحصول على Idempotency Key
     * يُرجع البيانات الموجودة إذا كان المفتاح موجوداً
     */
    static async getOrCreate(idempotencyKey, operation, requestHash) {
        const existing = await this.get(idempotencyKey);
        if (existing) {
            return { isNew: false, data: existing };
        }
        const newData = {
            key: idempotencyKey,
            operation,
            requestHash,
            createdAt: Date.now(),
            expiresAt: Date.now() + IDEMPOTENCY_TTL * 1000,
            status: 'pending',
        };
        await this.setAsync(idempotencyKey, { operation, requestHash, status: 'pending' });
        return { isNew: true, data: newData };
    }
}
exports.IdempotencyCacheService = IdempotencyCacheService;
exports.default = IdempotencyCacheService;
//# sourceMappingURL=IdempotencyCache.service.js.map