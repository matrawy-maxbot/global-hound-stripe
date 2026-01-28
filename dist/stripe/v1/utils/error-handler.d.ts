import Stripe from 'stripe';
/**
 * أنواع الأخطاء المخصصة
 */
export declare enum ErrorType {
    VALIDATION = "VALIDATION_ERROR",
    AUTHENTICATION = "AUTHENTICATION_ERROR",
    PAYMENT = "PAYMENT_ERROR",
    NETWORK = "NETWORK_ERROR",
    RATE_LIMIT = "RATE_LIMIT_ERROR",
    UNKNOWN = "UNKNOWN_ERROR"
}
/**
 * واجهة الخطأ المخصص
 */
export interface CustomError {
    type: ErrorType;
    message: string;
    statusCode: number;
    code?: string;
    param?: string;
    details?: any;
    originalError?: any;
}
/**
 * تحويل أخطاء Stripe إلى أخطاء مخصصة
 */
export declare function handleStripeError(error: any): CustomError;
/**
 * تنسيق الخطأ للإرجاع إلى العميل
 */
export declare function formatErrorResponse(error: CustomError): {
    error: {
        details?: any;
        stack?: any;
        type: ErrorType;
        message: string;
        code: string | undefined;
        param: string | undefined;
    };
};
/**
 * معالج الأخطاء الشامل
 */
export declare function withErrorHandling<T>(operation: () => Promise<T>): Promise<T>;
/**
 * التحقق من نوع الخطأ
 */
export declare function isStripeError(error: any): error is Stripe.errors.StripeError;
/**
 * الحصول على رسالة خطأ ودية للمستخدم
 */
export declare function getUserFriendlyMessage(error: CustomError): string;
/**
 * تسجيل الأخطاء (يمكن دمجها مع خدمة لوقينق)
 */
export declare function logError(error: CustomError, context?: any): void;
declare const _default: {
    handleStripeError: typeof handleStripeError;
    formatErrorResponse: typeof formatErrorResponse;
    withErrorHandling: typeof withErrorHandling;
    isStripeError: typeof isStripeError;
    getUserFriendlyMessage: typeof getUserFriendlyMessage;
    logError: typeof logError;
    ErrorType: typeof ErrorType;
};
export default _default;
//# sourceMappingURL=error-handler.d.ts.map