import type { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/customer.service';
import { stripe } from '../stripe.client';

/**
 * خيارات التحقق من ملكية العميل
 */
interface CustomerOwnershipOptions {
  /** اسم الحقل الذي يحتوي على Customer ID في params */
  customerIdParam?: string;
  /** اسم الحقل الذي يحتوي على Customer ID في body */
  customerIdBody?: string;
  /** السماح بالطلبات بدون Customer ID */
  allowAnonymous?: boolean;
  /** السماح للـ Admin */
  allowAdmin?: boolean;
}

/**
 * خطأ عدم الصلاحية
 */
class UnauthorizedError extends Error {
  statusCode: number = 401;
  
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * خطأ ممنوع
 */
class ForbiddenError extends Error {
  statusCode: number = 403;
  
  constructor(message: string = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/**
 * الحصول على Customer ID من الطلب
 */
function getCustomerIdFromRequest(req: Request): string | null {
  // أولاً: من الـ Cookie (الطريقة الرئيسية)
  const cookieCustomerId = req.cookies?.['customer'];
  if (cookieCustomerId) {
    return cookieCustomerId;
  }

  // ثانياً: من الـ Header (لـ API clients)
  const headerCustomerId = req.headers['x-customer-id'];
  if (typeof headerCustomerId === 'string') {
    return headerCustomerId;
  }

  return null;
}

/**
 * التحقق من أن المستخدم يملك الـ Customer
 */
export function requireCustomer() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const customerId = getCustomerIdFromRequest(req);

    if (!customerId) {
      res.status(401).json({
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Customer not found. Please register first.',
        },
      });
      return;
    }

    // التحقق من وجود العميل في Stripe
    try {
      const customer = await customerService.getCustomer(customerId);
      
      if (!customer) {
        res.status(401).json({
          error: {
            type: 'AUTHENTICATION_ERROR',
            message: 'Invalid customer. Please register again.',
          },
        });
        return;
      }

      // إضافة بيانات العميل للـ request
      (req as any).customer = customer;
      (req as any).customerId = customerId;

      next();
    } catch (error) {
      console.error('Error validating customer:', error);
      res.status(401).json({
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Invalid customer. Please register again.',
        },
      });
    }
  };
}

/**
 * التحقق من ملكية المورد للعميل
 * يُستخدم للتأكد من أن العميل يملك الاشتراك أو الدفعة
 */
export function validateOwnership(options: CustomerOwnershipOptions = {}) {
  const {
    customerIdParam,
    customerIdBody,
    allowAnonymous = false,
    allowAdmin = false,
  } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // الحصول على Customer ID من المستخدم الحالي
    const currentCustomerId = getCustomerIdFromRequest(req);

    // إذا لا يوجد عميل مسجل
    if (!currentCustomerId) {
      if (allowAnonymous) {
        return next();
      }

      res.status(401).json({
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Authentication required.',
        },
      });
      return;
    }

    // الحصول على Customer ID من المورد المطلوب
    let resourceCustomerId: string | undefined;

    if (customerIdParam && req.params[customerIdParam]) {
      resourceCustomerId = req.params[customerIdParam] as string;
    } else if (customerIdBody && req.body?.[customerIdBody]) {
      resourceCustomerId = req.body[customerIdBody];
    }

    // إذا لا يوجد مورد محدد، نتابع (العميل يحاول الوصول لموارده)
    if (!resourceCustomerId) {
      (req as any).customerId = currentCustomerId;
      return next();
    }

    // التحقق من التطابق
    if (resourceCustomerId !== currentCustomerId) {
      // التحقق من صلاحيات Admin (يمكن توسيعها)
      if (allowAdmin && isAdmin(req)) {
        (req as any).customerId = currentCustomerId;
        (req as any).isAdmin = true;
        return next();
      }

      console.warn(
        `⚠️ Ownership violation: Customer ${currentCustomerId} tried to access resource of ${resourceCustomerId}`
      );

      res.status(403).json({
        error: {
          type: 'AUTHORIZATION_ERROR',
          message: 'You do not have permission to access this resource.',
        },
      });
      return;
    }

    (req as any).customerId = currentCustomerId;
    next();
  };
}

/**
 * التحقق من ملكية الاشتراك
 */
export function validateSubscriptionOwnership() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const currentCustomerId = getCustomerIdFromRequest(req);
    const subscriptionId = req.params.subscriptionId || req.params.id;

    if (!currentCustomerId) {
      res.status(401).json({
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Authentication required.',
        },
      });
      return;
    }

    if (!subscriptionId) {
      return next();
    }

    try {
      // استخدام Stripe client مباشرة لتجنب circular dependency
      const subscription = await stripe.subscriptions.retrieve(subscriptionId as string);

      if (subscription.customer !== currentCustomerId) {
        console.warn(
          `⚠️ Subscription ownership violation: Customer ${currentCustomerId} tried to access subscription ${subscriptionId}`
        );

        res.status(403).json({
          error: {
            type: 'AUTHORIZATION_ERROR',
            message: 'You do not have permission to access this subscription.',
          },
        });
        return;
      }

      (req as any).subscription = subscription;
      (req as any).customerId = currentCustomerId;
      next();
    } catch (error) {
      console.error('Error validating subscription ownership:', error);
      res.status(404).json({
        error: {
          type: 'NOT_FOUND_ERROR',
          message: 'Subscription not found.',
        },
      });
    }
  };
}

/**
 * التحقق من ملكية Payment Intent
 */
export function validatePaymentIntentOwnership() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const currentCustomerId = getCustomerIdFromRequest(req);
    const paymentIntentId = req.params.paymentIntentId || req.params.id;

    if (!currentCustomerId) {
      res.status(401).json({
        error: {
          type: 'AUTHENTICATION_ERROR',
          message: 'Authentication required.',
        },
      });
      return;
    }

    if (!paymentIntentId) {
      return next();
    }

    try {
      // استخدام Stripe client مباشرة لتجنب circular dependency
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId as string);

      if (paymentIntent.customer && paymentIntent.customer !== currentCustomerId) {
        console.warn(
          `⚠️ Payment Intent ownership violation: Customer ${currentCustomerId} tried to access PI ${paymentIntentId}`
        );

        res.status(403).json({
          error: {
            type: 'AUTHORIZATION_ERROR',
            message: 'You do not have permission to access this payment.',
          },
        });
        return;
      }

      (req as any).paymentIntent = paymentIntent;
      (req as any).customerId = currentCustomerId;
      next();
    } catch (error) {
      console.error('Error validating payment intent ownership:', error);
      res.status(404).json({
        error: {
          type: 'NOT_FOUND_ERROR',
          message: 'Payment not found.',
        },
      });
    }
  };
}

/**
 * التحقق من صلاحيات Admin
 * يمكن توسيعها للتكامل مع نظام auth حقيقي
 */
function isAdmin(req: Request): boolean {
  // يمكن التحقق من:
  // 1. JWT token مع role: admin
  // 2. API key خاص بالـ admin
  // 3. Session مع صلاحيات admin
  
  const adminApiKey = req.headers['x-admin-api-key'];
  const expectedKey = process.env.ADMIN_API_KEY;
  
  if (expectedKey && adminApiKey === expectedKey) {
    return true;
  }

  return false;
}

/**
 * Middleware للسماح فقط للـ Admin
 */
export function requireAdmin() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAdmin(req)) {
      res.status(403).json({
        error: {
          type: 'AUTHORIZATION_ERROR',
          message: 'Admin access required.',
        },
      });
      return;
    }

    (req as any).isAdmin = true;
    next();
  };
}

// ============================================
// Type Augmentation
// ============================================

declare global {
  namespace Express {
    interface Request {
      customer?: any;
      customerId?: string;
      isAdmin?: boolean;
      subscription?: any;
      paymentIntent?: any;
    }
  }
}

export default {
  requireCustomer,
  validateOwnership,
  validateSubscriptionOwnership,
  validatePaymentIntentOwnership,
  requireAdmin,
  getCustomerIdFromRequest,
};
