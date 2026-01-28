/**
 * بيانات Idempotency Key المخزنة
 */
interface IdempotencyData {
    key: string;
    operation: string;
    createdAt: number;
    expiresAt: number;
    requestHash?: string;
    response?: unknown;
    status: 'pending' | 'completed' | 'failed';
}
/**
 * خدمة Cache لـ Idempotency Keys
 * تُستخدم لمنع تكرار العمليات في Stripe
 */
declare const IDEMPOTENCY_PREFIX = "stripe:idempotency:";
declare const IDEMPOTENCY_TTL: number;
declare class IdempotencyCacheService {
    /**
     * تخزين Idempotency Key
     */
    static set(idempotencyKey: string, data: Omit<IdempotencyData, 'key' | 'createdAt' | 'expiresAt'>, ttl?: number): void;
    /**
     * تخزين مع انتظار النتيجة
     */
    static setAsync(idempotencyKey: string, data: Omit<IdempotencyData, 'key' | 'createdAt' | 'expiresAt'>, ttl?: number): Promise<string | null>;
    /**
     * الحصول على Idempotency Key
     */
    static get(idempotencyKey: string): Promise<IdempotencyData | null>;
    /**
     * التحقق من وجود Idempotency Key
     */
    static exists(idempotencyKey: string): Promise<boolean>;
    /**
     * حذف Idempotency Key
     */
    static delete(idempotencyKey: string): void;
    /**
     * تحديث حالة Idempotency Key
     */
    static updateStatus(idempotencyKey: string, status: IdempotencyData['status'], response?: unknown): Promise<void>;
    /**
     * إنشاء أو الحصول على Idempotency Key
     * يُرجع البيانات الموجودة إذا كان المفتاح موجوداً
     */
    static getOrCreate(idempotencyKey: string, operation: string, requestHash?: string): Promise<{
        isNew: boolean;
        data: IdempotencyData;
    }>;
}
export default IdempotencyCacheService;
export { IdempotencyCacheService, IdempotencyData, IDEMPOTENCY_PREFIX, IDEMPOTENCY_TTL };
//# sourceMappingURL=IdempotencyCache.service.d.ts.map