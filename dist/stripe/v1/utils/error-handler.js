"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorType = void 0;
exports.handleStripeError = handleStripeError;
exports.formatErrorResponse = formatErrorResponse;
exports.withErrorHandling = withErrorHandling;
exports.isStripeError = isStripeError;
exports.getUserFriendlyMessage = getUserFriendlyMessage;
exports.logError = logError;
const stripe_1 = __importDefault(require("stripe"));
/**
 * أنواع الأخطاء المخصصة
 */
var ErrorType;
(function (ErrorType) {
    ErrorType["VALIDATION"] = "VALIDATION_ERROR";
    ErrorType["AUTHENTICATION"] = "AUTHENTICATION_ERROR";
    ErrorType["PAYMENT"] = "PAYMENT_ERROR";
    ErrorType["NETWORK"] = "NETWORK_ERROR";
    ErrorType["RATE_LIMIT"] = "RATE_LIMIT_ERROR";
    ErrorType["UNKNOWN"] = "UNKNOWN_ERROR";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
/**
 * تحويل أخطاء Stripe إلى أخطاء مخصصة
 */
function handleStripeError(error) {
    console.error('🔴 Stripe Error:', error);
    // Stripe API errors
    if (error instanceof stripe_1.default.errors.StripeError) {
        switch (error.type) {
            case 'StripeCardError':
                return {
                    type: ErrorType.PAYMENT,
                    message: error.message || 'Your card was declined.',
                    statusCode: 402,
                    code: error.code,
                    param: error.param,
                    originalError: error,
                };
            case 'StripeInvalidRequestError':
                return {
                    type: ErrorType.VALIDATION,
                    message: error.message || 'Invalid request parameters.',
                    statusCode: 400,
                    code: error.code,
                    param: error.param,
                    originalError: error,
                };
            case 'StripeAPIError':
                return {
                    type: ErrorType.NETWORK,
                    message: 'An error occurred with Stripe API. Please try again.',
                    statusCode: 500,
                    code: error.code,
                    originalError: error,
                };
            case 'StripeConnectionError':
                return {
                    type: ErrorType.NETWORK,
                    message: 'Network error. Please check your connection and try again.',
                    statusCode: 503,
                    originalError: error,
                };
            case 'StripeAuthenticationError':
                return {
                    type: ErrorType.AUTHENTICATION,
                    message: 'Authentication failed. Please check your API keys.',
                    statusCode: 401,
                    originalError: error,
                };
            case 'StripeRateLimitError':
                return {
                    type: ErrorType.RATE_LIMIT,
                    message: 'Too many requests. Please try again later.',
                    statusCode: 429,
                    originalError: error,
                };
            default:
                return {
                    type: ErrorType.UNKNOWN,
                    message: error.message || 'An unexpected error occurred.',
                    statusCode: 500,
                    originalError: error,
                };
        }
    }
    // Generic errors
    return {
        type: ErrorType.UNKNOWN,
        message: error.message || 'An unexpected error occurred.',
        statusCode: 500,
        originalError: error,
    };
}
/**
 * تنسيق الخطأ للإرجاع إلى العميل
 */
function formatErrorResponse(error) {
    return {
        error: {
            type: error.type,
            message: error.message,
            code: error.code,
            param: error.param,
            ...(process.env.NODE_ENV === 'development' && {
                details: error.details,
                stack: error.originalError?.stack,
            }),
        },
    };
}
/**
 * معالج الأخطاء الشامل
 */
async function withErrorHandling(operation) {
    try {
        return await operation();
    }
    catch (error) {
        const customError = handleStripeError(error);
        // Throw an Error with the custom message for better test compatibility
        const err = new Error(customError.message);
        err.customError = customError;
        throw err;
    }
}
/**
 * التحقق من نوع الخطأ
 */
function isStripeError(error) {
    return error instanceof stripe_1.default.errors.StripeError;
}
/**
 * الحصول على رسالة خطأ ودية للمستخدم
 */
function getUserFriendlyMessage(error) {
    const friendlyMessages = {
        card_declined: 'Your card was declined. Please try a different payment method.',
        insufficient_funds: 'Your card has insufficient funds.',
        expired_card: 'Your card has expired. Please use a different card.',
        incorrect_cvc: 'The security code is incorrect.',
        processing_error: 'An error occurred while processing your card. Please try again.',
        rate_limit: 'Too many requests. Please wait a moment and try again.',
    };
    return friendlyMessages[error.code || ''] || error.message;
}
/**
 * تسجيل الأخطاء (يمكن دمجها مع خدمة لوقينق)
 */
function logError(error, context) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        type: error.type,
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        context,
        stack: error.originalError?.stack,
    };
    if (process.env.NODE_ENV === 'production') {
        // في الإنتاج، أرسل إلى خدمة logging مثل Sentry أو CloudWatch
        console.error('Production Error:', JSON.stringify(logEntry));
    }
    else {
        console.error('Development Error:', logEntry);
    }
}
exports.default = {
    handleStripeError,
    formatErrorResponse,
    withErrorHandling,
    isStripeError,
    getUserFriendlyMessage,
    logError,
    ErrorType,
};
//# sourceMappingURL=error-handler.js.map