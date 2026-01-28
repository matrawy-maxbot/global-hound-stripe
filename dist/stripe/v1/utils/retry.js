"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRetryableError = isRetryableError;
exports.calculateDelay = calculateDelay;
exports.withRetry = withRetry;
exports.sleep = sleep;
exports.withTimeout = withTimeout;
exports.withRetryAndTimeout = withRetryAndTimeout;
exports.Retry = Retry;
const stripe_config_1 = require("../config/stripe.config");
/**
 * أخطاء قابلة لإعادة المحاولة
 */
const RETRYABLE_ERROR_CODES = [
    'ECONNRESET',
    'ETIMEDOUT',
    'ECONNREFUSED',
    'EPIPE',
    'ENETUNREACH',
    'EAI_AGAIN',
];
const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];
/**
 * التحقق من إمكانية إعادة المحاولة
 */
function isRetryableError(error) {
    // أخطاء الشبكة
    if (error.code && RETRYABLE_ERROR_CODES.includes(error.code)) {
        return true;
    }
    // أخطاء HTTP
    if (error.statusCode && RETRYABLE_STATUS_CODES.includes(error.statusCode)) {
        return true;
    }
    // أخطاء Stripe
    if (error.type === 'StripeConnectionError' || error.type === 'StripeRateLimitError') {
        return true;
    }
    // أخطاء Rate Limiting
    if (error.message?.includes('rate limit') || error.message?.includes('too many requests')) {
        return true;
    }
    return false;
}
/**
 * حساب التأخير مع Exponential Backoff
 */
function calculateDelay(attempt, initialDelay, maxDelay, backoffMultiplier) {
    const delay = initialDelay * Math.pow(backoffMultiplier, attempt - 1);
    // إضافة jitter لتجنب thundering herd
    const jitter = Math.random() * 0.3 * delay;
    return Math.min(delay + jitter, maxDelay);
}
/**
 * تنفيذ عملية مع إعادة المحاولة
 */
async function withRetry(operation, options = {}) {
    const { maxRetries = stripe_config_1.RETRY_CONFIG.maxRetries, initialDelay = stripe_config_1.RETRY_CONFIG.initialDelay, maxDelay = stripe_config_1.RETRY_CONFIG.maxDelay, backoffMultiplier = stripe_config_1.RETRY_CONFIG.backoffMultiplier, retryCondition = isRetryableError, onRetry, } = options;
    let lastError;
    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
        try {
            return await operation();
        }
        catch (error) {
            lastError = error;
            // التحقق من إمكانية إعادة المحاولة
            if (attempt > maxRetries || !retryCondition(error)) {
                throw error;
            }
            // حساب التأخير
            const delay = calculateDelay(attempt, initialDelay, maxDelay, backoffMultiplier);
            // إخطار بإعادة المحاولة
            if (onRetry) {
                onRetry(error, attempt);
            }
            console.log(`⚠️ Retry attempt ${attempt}/${maxRetries} after ${Math.round(delay)}ms - Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            // الانتظار قبل إعادة المحاولة
            await sleep(delay);
        }
    }
    throw lastError;
}
/**
 * Promise-based sleep
 */
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * تنفيذ عملية مع timeout
 */
async function withTimeout(operation, timeoutMs, timeoutMessage = 'Operation timed out') {
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
    });
    return Promise.race([operation(), timeoutPromise]);
}
/**
 * تنفيذ عملية مع retry و timeout
 */
async function withRetryAndTimeout(operation, retryOptions = {}, timeoutMs = 30000) {
    return withRetry(() => withTimeout(operation, timeoutMs), retryOptions);
}
/**
 * Decorator للـ retry (للاستخدام مع classes)
 */
function Retry(options = {}) {
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
            return withRetry(() => originalMethod.apply(this, args), options);
        };
        return descriptor;
    };
}
exports.default = {
    withRetry,
    withTimeout,
    withRetryAndTimeout,
    isRetryableError,
    calculateDelay,
    sleep,
    Retry,
};
//# sourceMappingURL=retry.js.map