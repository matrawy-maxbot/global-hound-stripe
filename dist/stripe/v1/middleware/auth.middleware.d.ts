import type { Request, Response, NextFunction } from 'express';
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
 * الحصول على Customer ID من الطلب
 */
declare function getCustomerIdFromRequest(req: Request): string | null;
/**
 * التحقق من أن المستخدم يملك الـ Customer
 */
export declare function requireCustomer(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * التحقق من ملكية المورد للعميل
 * يُستخدم للتأكد من أن العميل يملك الاشتراك أو الدفعة
 */
export declare function validateOwnership(options?: CustomerOwnershipOptions): (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * التحقق من ملكية الاشتراك
 */
export declare function validateSubscriptionOwnership(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * التحقق من ملكية Payment Intent
 */
export declare function validatePaymentIntentOwnership(): (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Middleware للسماح فقط للـ Admin
 */
export declare function requireAdmin(): (req: Request, res: Response, next: NextFunction) => void;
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
declare const _default: {
    requireCustomer: typeof requireCustomer;
    validateOwnership: typeof validateOwnership;
    validateSubscriptionOwnership: typeof validateSubscriptionOwnership;
    validatePaymentIntentOwnership: typeof validatePaymentIntentOwnership;
    requireAdmin: typeof requireAdmin;
    getCustomerIdFromRequest: typeof getCustomerIdFromRequest;
};
export default _default;
//# sourceMappingURL=auth.middleware.d.ts.map