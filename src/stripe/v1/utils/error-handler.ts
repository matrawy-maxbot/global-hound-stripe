import Stripe from 'stripe';

/**
 * أنواع الأخطاء المخصصة
 */
export enum ErrorType {
  VALIDATION = 'VALIDATION_ERROR',
  AUTHENTICATION = 'AUTHENTICATION_ERROR',
  PAYMENT = 'PAYMENT_ERROR',
  NETWORK = 'NETWORK_ERROR',
  RATE_LIMIT = 'RATE_LIMIT_ERROR',
  UNKNOWN = 'UNKNOWN_ERROR',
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
export function handleStripeError(error: any): CustomError {
  console.error('🔴 Stripe Error:', error);

  // Stripe API errors
  if (error instanceof Stripe.errors.StripeError) {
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
export function formatErrorResponse(error: CustomError) {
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
export async function withErrorHandling<T>(
  operation: () => Promise<T>
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const customError = handleStripeError(error);
    // Throw an Error with the custom message for better test compatibility
    const err = new Error(customError.message);
    (err as any).customError = customError;
    throw err;
  }
}

/**
 * التحقق من نوع الخطأ
 */
export function isStripeError(error: any): error is Stripe.errors.StripeError {
  return error instanceof Stripe.errors.StripeError;
}

/**
 * الحصول على رسالة خطأ ودية للمستخدم
 */
export function getUserFriendlyMessage(error: CustomError): string {
  const friendlyMessages: Record<string, string> = {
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
export function logError(error: CustomError, context?: any): void {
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
  } else {
    console.error('Development Error:', logEntry);
  }
}

export default {
  handleStripeError,
  formatErrorResponse,
  withErrorHandling,
  isStripeError,
  getUserFriendlyMessage,
  logError,
  ErrorType,
};