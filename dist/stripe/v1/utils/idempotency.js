"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateIdempotencyKey = generateIdempotencyKey;
exports.createIdempotencyKey = createIdempotencyKey;
exports.storeIdempotencyKey = storeIdempotencyKey;
exports.getIdempotencyKey = getIdempotencyKey;
exports.hasIdempotencyKey = hasIdempotencyKey;
exports.deleteIdempotencyKey = deleteIdempotencyKey;
exports.createSubscriptionIdempotencyKey = createSubscriptionIdempotencyKey;
exports.createPaymentIdempotencyKey = createPaymentIdempotencyKey;
exports.createRefundIdempotencyKey = createRefundIdempotencyKey;
exports.withIdempotency = withIdempotency;
exports.getCompletedOperation = getCompletedOperation;
const crypto_1 = require("crypto");
const redis_1 = require("../../../cache/redis");
/**
 * مدة صلاحية الـ idempotency key (24 ساعة)
 */
const IDEMPOTENCY_KEY_TTL = 24 * 60 * 60; // بالثواني
/**
 * إنشاء idempotency key فريد
 */
function generateIdempotencyKey() {
    const timestamp = Date.now().toString(36);
    const randomPart = (0, crypto_1.randomBytes)(16).toString('hex');
    return `${timestamp}-${randomPart}`;
}
/**
 * إنشاء idempotency key بناءً على معرف المستخدم والعملية
 */
function createIdempotencyKey(userId, operation, uniqueData) {
    const timestamp = Date.now();
    const hash = (0, crypto_1.randomBytes)(8).toString('hex');
    return `${userId}-${operation}-${timestamp}-${hash}`;
}
/**
 * حفظ idempotency key في Redis
 */
async function storeIdempotencyKey(requestId, idempotencyKey, operation = 'unknown') {
    await redis_1.IdempotencyCacheService.setAsync(idempotencyKey, {
        operation,
        requestHash: requestId,
        status: 'pending',
    });
}
/**
 * الحصول على idempotency key من Redis
 */
async function getIdempotencyKey(idempotencyKey) {
    const data = await redis_1.IdempotencyCacheService.get(idempotencyKey);
    return data ? data.key : null;
}
/**
 * التحقق من وجود idempotency key
 */
async function hasIdempotencyKey(idempotencyKey) {
    return redis_1.IdempotencyCacheService.exists(idempotencyKey);
}
/**
 * حذف idempotency key
 */
function deleteIdempotencyKey(idempotencyKey) {
    redis_1.IdempotencyCacheService.delete(idempotencyKey);
}
/**
 * إنشاء idempotency key للاشتراك
 */
function createSubscriptionIdempotencyKey(customerId, priceId) {
    return createIdempotencyKey(customerId, 'subscription', { priceId });
}
/**
 * إنشاء idempotency key للدفع
 */
function createPaymentIdempotencyKey(customerId, amount, currency) {
    return createIdempotencyKey(customerId, 'payment', { amount, currency });
}
/**
 * إنشاء idempotency key للاسترداد
 */
function createRefundIdempotencyKey(paymentIntentId, amount) {
    return createIdempotencyKey(paymentIntentId, 'refund', { amount });
}
/**
 * استخدام idempotency key مع عملية Stripe
 * مع تخزين في Redis
 */
async function withIdempotency(operation, operationName = 'unknown', idempotencyKey) {
    const key = idempotencyKey || generateIdempotencyKey();
    try {
        // تخزين المفتاح كـ pending
        await redis_1.IdempotencyCacheService.setAsync(key, {
            operation: operationName,
            status: 'pending',
        });
        const result = await operation(key);
        // تحديث الحالة إلى completed
        await redis_1.IdempotencyCacheService.updateStatus(key, 'completed', result);
        return result;
    }
    catch (error) {
        // تحديث الحالة إلى failed
        await redis_1.IdempotencyCacheService.updateStatus(key, 'failed');
        console.error('Error in idempotent operation:', error);
        throw error;
    }
}
/**
 * التحقق من وجود عملية مكتملة بنفس المفتاح
 * يُستخدم لمنع تكرار العمليات
 */
async function getCompletedOperation(idempotencyKey) {
    const data = await redis_1.IdempotencyCacheService.get(idempotencyKey);
    if (data && data.status === 'completed' && data.response) {
        return data.response;
    }
    return null;
}
exports.default = {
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
//# sourceMappingURL=idempotency.js.map