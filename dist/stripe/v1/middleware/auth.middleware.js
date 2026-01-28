"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireCustomer = requireCustomer;
exports.validateOwnership = validateOwnership;
exports.validateSubscriptionOwnership = validateSubscriptionOwnership;
exports.validatePaymentIntentOwnership = validatePaymentIntentOwnership;
exports.requireAdmin = requireAdmin;
const customer_service_1 = require("../services/customer.service");
const stripe_client_1 = require("../stripe.client");
/**
 * خطأ عدم الصلاحية
 */
class UnauthorizedError extends Error {
    constructor(message = 'Unauthorized') {
        super(message);
        this.statusCode = 401;
        this.name = 'UnauthorizedError';
    }
}
/**
 * خطأ ممنوع
 */
class ForbiddenError extends Error {
    constructor(message = 'Forbidden') {
        super(message);
        this.statusCode = 403;
        this.name = 'ForbiddenError';
    }
}
/**
 * الحصول على Customer ID من الطلب
 */
function getCustomerIdFromRequest(req) {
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
function requireCustomer() {
    return async (req, res, next) => {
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
            const customer = await customer_service_1.customerService.getCustomer(customerId);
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
            req.customer = customer;
            req.customerId = customerId;
            next();
        }
        catch (error) {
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
function validateOwnership(options = {}) {
    const { customerIdParam, customerIdBody, allowAnonymous = false, allowAdmin = false, } = options;
    return async (req, res, next) => {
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
        let resourceCustomerId;
        if (customerIdParam && req.params[customerIdParam]) {
            resourceCustomerId = req.params[customerIdParam];
        }
        else if (customerIdBody && req.body?.[customerIdBody]) {
            resourceCustomerId = req.body[customerIdBody];
        }
        // إذا لا يوجد مورد محدد، نتابع (العميل يحاول الوصول لموارده)
        if (!resourceCustomerId) {
            req.customerId = currentCustomerId;
            return next();
        }
        // التحقق من التطابق
        if (resourceCustomerId !== currentCustomerId) {
            // التحقق من صلاحيات Admin (يمكن توسيعها)
            if (allowAdmin && isAdmin(req)) {
                req.customerId = currentCustomerId;
                req.isAdmin = true;
                return next();
            }
            console.warn(`⚠️ Ownership violation: Customer ${currentCustomerId} tried to access resource of ${resourceCustomerId}`);
            res.status(403).json({
                error: {
                    type: 'AUTHORIZATION_ERROR',
                    message: 'You do not have permission to access this resource.',
                },
            });
            return;
        }
        req.customerId = currentCustomerId;
        next();
    };
}
/**
 * التحقق من ملكية الاشتراك
 */
function validateSubscriptionOwnership() {
    return async (req, res, next) => {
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
            const subscription = await stripe_client_1.stripe.subscriptions.retrieve(subscriptionId);
            if (subscription.customer !== currentCustomerId) {
                console.warn(`⚠️ Subscription ownership violation: Customer ${currentCustomerId} tried to access subscription ${subscriptionId}`);
                res.status(403).json({
                    error: {
                        type: 'AUTHORIZATION_ERROR',
                        message: 'You do not have permission to access this subscription.',
                    },
                });
                return;
            }
            req.subscription = subscription;
            req.customerId = currentCustomerId;
            next();
        }
        catch (error) {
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
function validatePaymentIntentOwnership() {
    return async (req, res, next) => {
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
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.retrieve(paymentIntentId);
            if (paymentIntent.customer && paymentIntent.customer !== currentCustomerId) {
                console.warn(`⚠️ Payment Intent ownership violation: Customer ${currentCustomerId} tried to access PI ${paymentIntentId}`);
                res.status(403).json({
                    error: {
                        type: 'AUTHORIZATION_ERROR',
                        message: 'You do not have permission to access this payment.',
                    },
                });
                return;
            }
            req.paymentIntent = paymentIntent;
            req.customerId = currentCustomerId;
            next();
        }
        catch (error) {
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
function isAdmin(req) {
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
function requireAdmin() {
    return (req, res, next) => {
        if (!isAdmin(req)) {
            res.status(403).json({
                error: {
                    type: 'AUTHORIZATION_ERROR',
                    message: 'Admin access required.',
                },
            });
            return;
        }
        req.isAdmin = true;
        next();
    };
}
exports.default = {
    requireCustomer,
    validateOwnership,
    validateSubscriptionOwnership,
    validatePaymentIntentOwnership,
    requireAdmin,
    getCustomerIdFromRequest,
};
//# sourceMappingURL=auth.middleware.js.map