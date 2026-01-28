import BaseIDCache from '../repositories/baseID.repository';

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
const IDEMPOTENCY_PREFIX = 'stripe:idempotency:';
const IDEMPOTENCY_TTL = 24 * 60 * 60; // 24 ساعة

const idempotencyCache = new BaseIDCache<IdempotencyData>(IDEMPOTENCY_PREFIX);

class IdempotencyCacheService {
  /**
   * تخزين Idempotency Key
   */
  static set(
    idempotencyKey: string,
    data: Omit<IdempotencyData, 'key' | 'createdAt' | 'expiresAt'>,
    ttl: number = IDEMPOTENCY_TTL
  ): void {
    const fullData: IdempotencyData = {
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
  static async setAsync(
    idempotencyKey: string,
    data: Omit<IdempotencyData, 'key' | 'createdAt' | 'expiresAt'>,
    ttl: number = IDEMPOTENCY_TTL
  ): Promise<string | null> {
    const fullData: IdempotencyData = {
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
  static async get(idempotencyKey: string): Promise<IdempotencyData | null> {
    return idempotencyCache.get(idempotencyKey);
  }

  /**
   * التحقق من وجود Idempotency Key
   */
  static async exists(idempotencyKey: string): Promise<boolean> {
    return idempotencyCache.exists(idempotencyKey);
  }

  /**
   * حذف Idempotency Key
   */
  static delete(idempotencyKey: string): void {
    idempotencyCache.delete(idempotencyKey);
  }

  /**
   * تحديث حالة Idempotency Key
   */
  static async updateStatus(
    idempotencyKey: string,
    status: IdempotencyData['status'],
    response?: unknown
  ): Promise<void> {
    const existing = await this.get(idempotencyKey);
    if (existing) {
      const ttl = Math.max(1, Math.floor((existing.expiresAt - Date.now()) / 1000));
      idempotencyCache.set(
        idempotencyKey,
        { ...existing, status, response },
        ttl
      );
    }
  }

  /**
   * إنشاء أو الحصول على Idempotency Key
   * يُرجع البيانات الموجودة إذا كان المفتاح موجوداً
   */
  static async getOrCreate(
    idempotencyKey: string,
    operation: string,
    requestHash?: string
  ): Promise<{ isNew: boolean; data: IdempotencyData }> {
    const existing = await this.get(idempotencyKey);

    if (existing) {
      return { isNew: false, data: existing };
    }

    const newData: IdempotencyData = {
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

export default IdempotencyCacheService;
export { IdempotencyCacheService, IdempotencyData, IDEMPOTENCY_PREFIX, IDEMPOTENCY_TTL };
