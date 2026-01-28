import { randomBytes } from 'crypto';
import { IdempotencyCacheService } from '../../../cache/redis';

/**
 * مدة صلاحية الـ idempotency key (24 ساعة)
 */
const IDEMPOTENCY_KEY_TTL = 24 * 60 * 60; // بالثواني

/**
 * إنشاء idempotency key فريد
 */
export function generateIdempotencyKey(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = randomBytes(16).toString('hex');
  return `${timestamp}-${randomPart}`;
}

/**
 * إنشاء idempotency key بناءً على معرف المستخدم والعملية
 */
export function createIdempotencyKey(
  userId: string,
  operation: string,
  uniqueData?: unknown
): string {
  const timestamp = Date.now();
  const hash = randomBytes(8).toString('hex');

  return `${userId}-${operation}-${timestamp}-${hash}`;
}

/**
 * حفظ idempotency key في Redis
 */
export async function storeIdempotencyKey(
  requestId: string,
  idempotencyKey: string,
  operation: string = 'unknown'
): Promise<void> {
  await IdempotencyCacheService.setAsync(idempotencyKey, {
    operation,
    requestHash: requestId,
    status: 'pending',
  });
}

/**
 * الحصول على idempotency key من Redis
 */
export async function getIdempotencyKey(idempotencyKey: string): Promise<string | null> {
  const data = await IdempotencyCacheService.get(idempotencyKey);
  return data ? data.key : null;
}

/**
 * التحقق من وجود idempotency key
 */
export async function hasIdempotencyKey(idempotencyKey: string): Promise<boolean> {
  return IdempotencyCacheService.exists(idempotencyKey);
}

/**
 * حذف idempotency key
 */
export function deleteIdempotencyKey(idempotencyKey: string): void {
  IdempotencyCacheService.delete(idempotencyKey);
}

/**
 * إنشاء idempotency key للاشتراك
 */
export function createSubscriptionIdempotencyKey(
  customerId: string,
  priceId: string
): string {
  return createIdempotencyKey(customerId, 'subscription', { priceId });
}

/**
 * إنشاء idempotency key للدفع
 */
export function createPaymentIdempotencyKey(
  customerId: string,
  amount: number,
  currency: string
): string {
  return createIdempotencyKey(customerId, 'payment', { amount, currency });
}

/**
 * إنشاء idempotency key للاسترداد
 */
export function createRefundIdempotencyKey(
  paymentIntentId: string,
  amount?: number
): string {
  return createIdempotencyKey(paymentIntentId, 'refund', { amount });
}

/**
 * استخدام idempotency key مع عملية Stripe
 * مع تخزين في Redis
 */
export async function withIdempotency<T>(
  operation: (idempotencyKey: string) => Promise<T>,
  operationName: string = 'unknown',
  idempotencyKey?: string
): Promise<T> {
  const key = idempotencyKey || generateIdempotencyKey();

  try {
    // تخزين المفتاح كـ pending
    await IdempotencyCacheService.setAsync(key, {
      operation: operationName,
      status: 'pending',
    });

    const result = await operation(key);

    // تحديث الحالة إلى completed
    await IdempotencyCacheService.updateStatus(key, 'completed', result);

    return result;
  } catch (error) {
    // تحديث الحالة إلى failed
    await IdempotencyCacheService.updateStatus(key, 'failed');
    console.error('Error in idempotent operation:', error);
    throw error;
  }
}

/**
 * التحقق من وجود عملية مكتملة بنفس المفتاح
 * يُستخدم لمنع تكرار العمليات
 */
export async function getCompletedOperation<T>(idempotencyKey: string): Promise<T | null> {
  const data = await IdempotencyCacheService.get(idempotencyKey);
  
  if (data && data.status === 'completed' && data.response) {
    return data.response as T;
  }
  
  return null;
}

export default {
  generateIdempotencyKey,
  createIdempotencyKey,
  storeIdempotencyKey,
  getIdempotencyKey,
  hasIdempotencyKey,
  deleteIdempotencyKey,
  createSubscriptionIdempotencyKey,
  createPaymentIdempotencyKey,
  createRefundIdempotencyKey,
  withIdempotency,
  getCompletedOperation,
};