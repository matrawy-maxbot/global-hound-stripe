"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customerIdParamSchema = exports.subscriptionIdParamSchema = exports.paymentIntentIdParamSchema = exports.idParamSchema = exports.listSubscriptionsQuerySchema = exports.paginationQuerySchema = exports.partialRefundSchema = exports.createRefundSchema = exports.updateSubscriptionSchema = exports.createSubscriptionSchema = exports.confirmPaymentIntentSchema = exports.updatePaymentIntentSchema = exports.createPaymentIntentSchema = exports.updateCustomerSchema = exports.createCustomerSchema = exports.metadataSchema = exports.stripeIdSchema = exports.emailSchema = exports.amountSchema = exports.paymentMethodSchema = exports.currencySchema = void 0;
exports.validateData = validateData;
exports.validateBody = validateBody;
exports.validateParams = validateParams;
exports.validateQuery = validateQuery;
const zod_1 = require("zod");
const stripe_config_1 = require("../config/stripe.config");
// ============================================
// Base Schemas
// ============================================
/**
 * Schema للعملة
 */
exports.currencySchema = zod_1.z.enum(stripe_config_1.SUPPORTED_CURRENCIES);
/**
 * Schema لطريقة الدفع
 */
exports.paymentMethodSchema = zod_1.z.enum(stripe_config_1.SUPPORTED_PAYMENT_METHODS);
/**
 * Schema للمبلغ (بالوحدة الأساسية - دولار، يورو، إلخ)
 */
exports.amountSchema = zod_1.z.number()
    .positive('Amount must be positive')
    .min(0.5, 'Minimum amount is 0.50');
/**
 * Schema للـ Email
 */
exports.emailSchema = zod_1.z.string()
    .email('Invalid email address')
    .max(255, 'Email too long');
/**
 * Schema للـ Stripe ID
 */
exports.stripeIdSchema = zod_1.z.string()
    .min(1, 'ID is required')
    .regex(/^[a-zA-Z0-9_]+$/, 'Invalid Stripe ID format');
/**
 * Schema للـ Metadata
 */
exports.metadataSchema = zod_1.z.record(zod_1.z.string(), zod_1.z.string().max(500)).optional();
// ============================================
// Customer Schemas
// ============================================
exports.createCustomerSchema = zod_1.z.object({
    email: exports.emailSchema,
    name: zod_1.z.string().min(1).max(255).optional(),
    phone: zod_1.z.string().max(20).optional(),
    description: zod_1.z.string().max(500).optional(),
    metadata: exports.metadataSchema,
    address: zod_1.z.object({
        line1: zod_1.z.string().max(255).optional(),
        line2: zod_1.z.string().max(255).optional(),
        city: zod_1.z.string().max(100).optional(),
        state: zod_1.z.string().max(100).optional(),
        postalCode: zod_1.z.string().max(20).optional(),
        country: zod_1.z.string().length(2).optional(),
    }).optional(),
    paymentMethodId: exports.stripeIdSchema.optional(),
});
exports.updateCustomerSchema = exports.createCustomerSchema.partial();
// ============================================
// Payment Intent Schemas
// ============================================
exports.createPaymentIntentSchema = zod_1.z.object({
    amount: exports.amountSchema,
    currency: exports.currencySchema,
    customerId: exports.stripeIdSchema.optional(),
    paymentMethodId: exports.stripeIdSchema.optional(),
    paymentMethodTypes: zod_1.z.array(exports.paymentMethodSchema).optional(),
    description: zod_1.z.string().max(500).optional(),
    metadata: exports.metadataSchema,
    receiptEmail: exports.emailSchema.optional(),
    captureMethod: zod_1.z.enum(['automatic', 'automatic_async', 'manual']).optional(),
    setupFutureUsage: zod_1.z.enum(['on_session', 'off_session']).optional(),
    confirm: zod_1.z.boolean().optional(),
    returnUrl: zod_1.z.string().url().optional(),
    statementDescriptor: zod_1.z.string().max(22).optional(),
    statementDescriptorSuffix: zod_1.z.string().max(22).optional(),
});
exports.updatePaymentIntentSchema = zod_1.z.object({
    amount: exports.amountSchema.optional(),
    currency: exports.currencySchema.optional(),
    customerId: exports.stripeIdSchema.optional(),
    paymentMethodId: exports.stripeIdSchema.optional(),
    description: zod_1.z.string().max(500).optional(),
    metadata: exports.metadataSchema,
    receiptEmail: exports.emailSchema.optional(),
});
exports.confirmPaymentIntentSchema = zod_1.z.object({
    paymentMethodId: exports.stripeIdSchema.optional(),
    returnUrl: zod_1.z.string().url().optional(),
    receiptEmail: exports.emailSchema.optional(),
    setupFutureUsage: zod_1.z.enum(['on_session', 'off_session']).optional(),
});
// ============================================
// Subscription Schemas
// ============================================
exports.createSubscriptionSchema = zod_1.z.object({
    customerId: exports.stripeIdSchema.optional(), // سيأتي من cookie
    priceId: exports.stripeIdSchema,
    quantity: zod_1.z.number().int().positive().optional(),
    trialPeriodDays: zod_1.z.number().int().min(0).max(730).optional(),
    metadata: exports.metadataSchema,
    paymentBehavior: zod_1.z.enum([
        'default_incomplete',
        'allow_incomplete',
        'error_if_incomplete',
        'pending_if_incomplete',
    ]).optional(),
    defaultPaymentMethod: exports.stripeIdSchema.optional(),
    couponId: exports.stripeIdSchema.optional(),
    promotionCodeId: exports.stripeIdSchema.optional(),
});
exports.updateSubscriptionSchema = zod_1.z.object({
    priceId: exports.stripeIdSchema.optional(),
    quantity: zod_1.z.number().int().positive().optional(),
    metadata: exports.metadataSchema,
    prorationBehavior: zod_1.z.enum([
        'create_prorations',
        'none',
        'always_invoice',
    ]).optional(),
    defaultPaymentMethod: exports.stripeIdSchema.optional(),
    couponId: exports.stripeIdSchema.nullable().optional(),
    cancelAtPeriodEnd: zod_1.z.boolean().optional(),
});
// ============================================
// Refund Schemas
// ============================================
exports.createRefundSchema = zod_1.z.object({
    paymentIntentId: exports.stripeIdSchema.optional(),
    chargeId: exports.stripeIdSchema.optional(),
    amount: zod_1.z.number().int().positive().optional(),
    reason: zod_1.z.enum(['duplicate', 'fraudulent', 'requested_by_customer']).optional(),
    metadata: exports.metadataSchema,
}).refine((data) => data.paymentIntentId || data.chargeId, { message: 'Either paymentIntentId or chargeId is required' });
exports.partialRefundSchema = zod_1.z.object({
    paymentIntentId: exports.stripeIdSchema,
    amount: zod_1.z.number().int().positive('Amount must be a positive integer'),
    reason: zod_1.z.enum(['duplicate', 'fraudulent', 'requested_by_customer']).optional(),
    metadata: exports.metadataSchema,
});
/**
 * تحقق من البيانات باستخدام schema
 */
function validateData(schema, data) {
    const result = schema.safeParse(data);
    if (result.success) {
        return { success: true, data: result.data };
    }
    return {
        success: false,
        errors: result.error.issues,
    };
}
/**
 * Middleware للتحقق من body
 */
function validateBody(schema) {
    return (req, res, next) => {
        const result = validateData(schema, req.body);
        if (!result.success) {
            res.status(400).json({
                error: {
                    type: 'VALIDATION_ERROR',
                    message: 'Invalid request data',
                    details: result.errors?.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                        code: err.code,
                    })),
                },
            });
            return;
        }
        // استبدال body بالبيانات المُتحقق منها
        req.body = result.data;
        next();
    };
}
/**
 * Middleware للتحقق من params
 */
function validateParams(schema) {
    return (req, res, next) => {
        const result = validateData(schema, req.params);
        if (!result.success) {
            res.status(400).json({
                error: {
                    type: 'VALIDATION_ERROR',
                    message: 'Invalid URL parameters',
                    details: result.errors?.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                },
            });
            return;
        }
        next();
    };
}
/**
 * Middleware للتحقق من query
 */
function validateQuery(schema) {
    return (req, res, next) => {
        const result = validateData(schema, req.query);
        if (!result.success) {
            res.status(400).json({
                error: {
                    type: 'VALIDATION_ERROR',
                    message: 'Invalid query parameters',
                    details: result.errors?.map((err) => ({
                        field: err.path.join('.'),
                        message: err.message,
                    })),
                },
            });
            return;
        }
        next();
    };
}
// ============================================
// Query Schemas
// ============================================
exports.paginationQuerySchema = zod_1.z.object({
    limit: zod_1.z.string().regex(/^\d+$/).transform(Number).pipe(zod_1.z.number().min(1).max(100)).optional(),
    starting_after: exports.stripeIdSchema.optional(),
    ending_before: exports.stripeIdSchema.optional(),
});
exports.listSubscriptionsQuerySchema = exports.paginationQuerySchema.extend({
    status: zod_1.z.enum(['active', 'past_due', 'canceled', 'incomplete', 'all']).optional(),
});
// ============================================
// Param Schemas
// ============================================
exports.idParamSchema = zod_1.z.object({
    id: exports.stripeIdSchema,
});
exports.paymentIntentIdParamSchema = zod_1.z.object({
    paymentIntentId: exports.stripeIdSchema,
});
exports.subscriptionIdParamSchema = zod_1.z.object({
    subscriptionId: exports.stripeIdSchema,
});
exports.customerIdParamSchema = zod_1.z.object({
    customerId: exports.stripeIdSchema,
});
exports.default = {
    // Schemas
    createCustomerSchema: exports.createCustomerSchema,
    updateCustomerSchema: exports.updateCustomerSchema,
    createPaymentIntentSchema: exports.createPaymentIntentSchema,
    updatePaymentIntentSchema: exports.updatePaymentIntentSchema,
    confirmPaymentIntentSchema: exports.confirmPaymentIntentSchema,
    createSubscriptionSchema: exports.createSubscriptionSchema,
    updateSubscriptionSchema: exports.updateSubscriptionSchema,
    createRefundSchema: exports.createRefundSchema,
    paginationQuerySchema: exports.paginationQuerySchema,
    listSubscriptionsQuerySchema: exports.listSubscriptionsQuerySchema,
    idParamSchema: exports.idParamSchema,
    paymentIntentIdParamSchema: exports.paymentIntentIdParamSchema,
    subscriptionIdParamSchema: exports.subscriptionIdParamSchema,
    customerIdParamSchema: exports.customerIdParamSchema,
    // Middleware
    validateBody,
    validateParams,
    validateQuery,
    validateData,
};
//# sourceMappingURL=validation.middleware.js.map