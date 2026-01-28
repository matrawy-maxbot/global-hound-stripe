/**
 * إنشاء idempotency key فريد
 */
export declare function generateIdempotencyKey(): string;
/**
 * إنشاء idempotency key بناءً على معرف المستخدم والعملية
 */
export declare function createIdempotencyKey(userId: string, operation: string, uniqueData?: unknown): string;
/**
 * حفظ idempotency key في Redis
 */
export declare function storeIdempotencyKey(requestId: string, idempotencyKey: string, operation?: string): Promise<void>;
/**
 * الحصول على idempotency key من Redis
 */
export declare function getIdempotencyKey(idempotencyKey: string): Promise<string | null>;
/**
 * التحقق من وجود idempotency key
 */
export declare function hasIdempotencyKey(idempotencyKey: string): Promise<boolean>;
/**
 * حذف idempotency key
 */
export declare function deleteIdempotencyKey(idempotencyKey: string): void;
/**
 * إنشاء idempotency key للاشتراك
 */
export declare function createSubscriptionIdempotencyKey(customerId: string, priceId: string): string;
/**
 * إنشاء idempotency key للدفع
 */
export declare function createPaymentIdempotencyKey(customerId: string, amount: number, currency: string): string;
/**
 * إنشاء idempotency key للاسترداد
 */
export declare function createRefundIdempotencyKey(paymentIntentId: string, amount?: number): string;
/**
 * استخدام idempotency key مع عملية Stripe
 * مع تخزين في Redis
 */
export declare function withIdempotency<T>(operation: (idempotencyKey: string) => Promise<T>, operationName?: string, idempotencyKey?: string): Promise<T>;
/**
 * التحقق من وجود عملية مكتملة بنفس المفتاح
 * يُستخدم لمنع تكرار العمليات
 */
export declare function getCompletedOperation<T>(idempotencyKey: string): Promise<T | null>;
declare const _default: {
    generateIdempotencyKey: typeof generateIdempotencyKey;
    createIdempotencyKey: typeof createIdempotencyKey;
    storeIdempotencyKey: typeof storeIdempotencyKey;
    getIdempotencyKey: typeof getIdempotencyKey;
    hasIdempotencyKey: typeof hasIdempotencyKey;
    deleteIdempotencyKey: typeof deleteIdempotencyKey;
    createSubscriptionIdempotencyKey: typeof createSubscriptionIdempotencyKey;
    createPaymentIdempotencyKey: typeof createPaymentIdempotencyKey;
    createRefundIdempotencyKey: typeof createRefundIdempotencyKey;
    withIdempotency: typeof withIdempotency;
    getCompletedOperation: typeof getCompletedOperation;
};
export default _default;
//# sourceMappingURL=idempotency.d.ts.map