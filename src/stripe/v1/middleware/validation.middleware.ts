import { z } from 'zod';
import type { Request, Response, NextFunction } from 'express';
import { SUPPORTED_CURRENCIES, SUPPORTED_PAYMENT_METHODS } from '../config/stripe.config';

// ============================================
// Base Schemas
// ============================================

/**
 * Schema للعملة
 */
export const currencySchema = z.enum(SUPPORTED_CURRENCIES as unknown as [string, ...string[]]);

/**
 * Schema لطريقة الدفع
 */
export const paymentMethodSchema = z.enum(SUPPORTED_PAYMENT_METHODS as unknown as [string, ...string[]]);

/**
 * Schema للمبلغ (بالوحدة الأساسية - دولار، يورو، إلخ)
 */
export const amountSchema = z.number()
  .positive('Amount must be positive')
  .min(0.5, 'Minimum amount is 0.50');

/**
 * Schema للـ Email
 */
export const emailSchema = z.string()
  .email('Invalid email address')
  .max(255, 'Email too long');

/**
 * Schema للـ Stripe ID
 */
export const stripeIdSchema = z.string()
  .min(1, 'ID is required')
  .regex(/^[a-zA-Z0-9_]+$/, 'Invalid Stripe ID format');

/**
 * Schema للـ Metadata
 */
export const metadataSchema = z.record(z.string(), z.string().max(500)).optional();

// ============================================
// Customer Schemas
// ============================================

export const createCustomerSchema = z.object({
  email: emailSchema,
  name: z.string().min(1).max(255).optional(),
  phone: z.string().max(20).optional(),
  description: z.string().max(500).optional(),
  metadata: metadataSchema,
  address: z.object({
    line1: z.string().max(255).optional(),
    line2: z.string().max(255).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().length(2).optional(),
  }).optional(),
  paymentMethodId: stripeIdSchema.optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

// ============================================
// Payment Intent Schemas
// ============================================

export const createPaymentIntentSchema = z.object({
  amount: amountSchema,
  currency: currencySchema,
  customerId: stripeIdSchema.optional(),
  paymentMethodId: stripeIdSchema.optional(),
  paymentMethodTypes: z.array(paymentMethodSchema).optional(),
  description: z.string().max(500).optional(),
  metadata: metadataSchema,
  receiptEmail: emailSchema.optional(),
  captureMethod: z.enum(['automatic', 'automatic_async', 'manual']).optional(),
  setupFutureUsage: z.enum(['on_session', 'off_session']).optional(),
  confirm: z.boolean().optional(),
  returnUrl: z.string().url().optional(),
  statementDescriptor: z.string().max(22).optional(),
  statementDescriptorSuffix: z.string().max(22).optional(),
});

export const updatePaymentIntentSchema = z.object({
  amount: amountSchema.optional(),
  currency: currencySchema.optional(),
  customerId: stripeIdSchema.optional(),
  paymentMethodId: stripeIdSchema.optional(),
  description: z.string().max(500).optional(),
  metadata: metadataSchema,
  receiptEmail: emailSchema.optional(),
});

export const confirmPaymentIntentSchema = z.object({
  paymentMethodId: stripeIdSchema.optional(),
  returnUrl: z.string().url().optional(),
  receiptEmail: emailSchema.optional(),
  setupFutureUsage: z.enum(['on_session', 'off_session']).optional(),
});

// ============================================
// Subscription Schemas
// ============================================

export const createSubscriptionSchema = z.object({
  customerId: stripeIdSchema.optional(), // سيأتي من cookie
  priceId: stripeIdSchema,
  quantity: z.number().int().positive().optional(),
  trialPeriodDays: z.number().int().min(0).max(730).optional(),
  metadata: metadataSchema,
  paymentBehavior: z.enum([
    'default_incomplete',
    'allow_incomplete',
    'error_if_incomplete',
    'pending_if_incomplete',
  ]).optional(),
  defaultPaymentMethod: stripeIdSchema.optional(),
  couponId: stripeIdSchema.optional(),
  promotionCodeId: stripeIdSchema.optional(),
});

export const updateSubscriptionSchema = z.object({
  priceId: stripeIdSchema.optional(),
  quantity: z.number().int().positive().optional(),
  metadata: metadataSchema,
  prorationBehavior: z.enum([
    'create_prorations',
    'none',
    'always_invoice',
  ]).optional(),
  defaultPaymentMethod: stripeIdSchema.optional(),
  couponId: stripeIdSchema.nullable().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});

// ============================================
// Refund Schemas
// ============================================

export const createRefundSchema = z.object({
  paymentIntentId: stripeIdSchema.optional(),
  chargeId: stripeIdSchema.optional(),
  amount: z.number().int().positive().optional(),
  reason: z.enum(['duplicate', 'fraudulent', 'requested_by_customer']).optional(),
  metadata: metadataSchema,
}).refine(
  (data) => data.paymentIntentId || data.chargeId,
  { message: 'Either paymentIntentId or chargeId is required' }
);

export const partialRefundSchema = z.object({
  paymentIntentId: stripeIdSchema,
  amount: z.number().int().positive('Amount must be a positive integer'),
  reason: z.enum(['duplicate', 'fraudulent', 'requested_by_customer']).optional(),
  metadata: metadataSchema,
});

// ============================================
// Validation Middleware
// ============================================

/**
 * نوع خطأ Zod Issue
 */
interface ZodIssue {
  path: (string | number)[];
  message: string;
  code: string;
}

/**
 * نتيجة التحقق
 */
export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: ZodIssue[];
}

/**
 * تحقق من البيانات باستخدام schema
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    errors: result.error.issues as ZodIssue[],
  };
}

/**
 * Middleware للتحقق من body
 */
export function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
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
export function validateParams<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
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
export function validateQuery<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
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

export const paginationQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().min(1).max(100)).optional(),
  starting_after: stripeIdSchema.optional(),
  ending_before: stripeIdSchema.optional(),
});

export const listSubscriptionsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['active', 'past_due', 'canceled', 'incomplete', 'all']).optional(),
});

// ============================================
// Param Schemas
// ============================================

export const idParamSchema = z.object({
  id: stripeIdSchema,
});

export const paymentIntentIdParamSchema = z.object({
  paymentIntentId: stripeIdSchema,
});

export const subscriptionIdParamSchema = z.object({
  subscriptionId: stripeIdSchema,
});

export const customerIdParamSchema = z.object({
  customerId: stripeIdSchema,
});

// ============================================
// Type Exports
// ============================================

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
export type UpdatePaymentIntentInput = z.infer<typeof updatePaymentIntentSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type CreateRefundInput = z.infer<typeof createRefundSchema>;

export default {
  // Schemas
  createCustomerSchema,
  updateCustomerSchema,
  createPaymentIntentSchema,
  updatePaymentIntentSchema,
  confirmPaymentIntentSchema,
  createSubscriptionSchema,
  updateSubscriptionSchema,
  createRefundSchema,
  paginationQuerySchema,
  listSubscriptionsQuerySchema,
  idParamSchema,
  paymentIntentIdParamSchema,
  subscriptionIdParamSchema,
  customerIdParamSchema,
  // Middleware
  validateBody,
  validateParams,
  validateQuery,
  validateData,
};
