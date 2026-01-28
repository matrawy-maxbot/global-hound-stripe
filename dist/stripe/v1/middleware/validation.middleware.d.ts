import { z } from 'zod';
import type { Request, Response, NextFunction } from 'express';
/**
 * Schema للعملة
 */
export declare const currencySchema: z.ZodEnum<{
    [x: string]: string;
}>;
/**
 * Schema لطريقة الدفع
 */
export declare const paymentMethodSchema: z.ZodEnum<{
    [x: string]: string;
}>;
/**
 * Schema للمبلغ (بالوحدة الأساسية - دولار، يورو، إلخ)
 */
export declare const amountSchema: z.ZodNumber;
/**
 * Schema للـ Email
 */
export declare const emailSchema: z.ZodString;
/**
 * Schema للـ Stripe ID
 */
export declare const stripeIdSchema: z.ZodString;
/**
 * Schema للـ Metadata
 */
export declare const metadataSchema: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
export declare const createCustomerSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    address: z.ZodOptional<z.ZodObject<{
        line1: z.ZodOptional<z.ZodString>;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodOptional<z.ZodString>;
        state: z.ZodOptional<z.ZodString>;
        postalCode: z.ZodOptional<z.ZodString>;
        country: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    paymentMethodId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateCustomerSchema: z.ZodObject<{
    email: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    phone: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    metadata: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>>;
    address: z.ZodOptional<z.ZodOptional<z.ZodObject<{
        line1: z.ZodOptional<z.ZodString>;
        line2: z.ZodOptional<z.ZodString>;
        city: z.ZodOptional<z.ZodString>;
        state: z.ZodOptional<z.ZodString>;
        postalCode: z.ZodOptional<z.ZodString>;
        country: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    paymentMethodId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export declare const createPaymentIntentSchema: z.ZodObject<{
    amount: z.ZodNumber;
    currency: z.ZodEnum<{
        [x: string]: string;
    }>;
    customerId: z.ZodOptional<z.ZodString>;
    paymentMethodId: z.ZodOptional<z.ZodString>;
    paymentMethodTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<{
        [x: string]: string;
    }>>>;
    description: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    receiptEmail: z.ZodOptional<z.ZodString>;
    captureMethod: z.ZodOptional<z.ZodEnum<{
        automatic: "automatic";
        manual: "manual";
        automatic_async: "automatic_async";
    }>>;
    setupFutureUsage: z.ZodOptional<z.ZodEnum<{
        on_session: "on_session";
        off_session: "off_session";
    }>>;
    confirm: z.ZodOptional<z.ZodBoolean>;
    returnUrl: z.ZodOptional<z.ZodString>;
    statementDescriptor: z.ZodOptional<z.ZodString>;
    statementDescriptorSuffix: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updatePaymentIntentSchema: z.ZodObject<{
    amount: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodOptional<z.ZodEnum<{
        [x: string]: string;
    }>>;
    customerId: z.ZodOptional<z.ZodString>;
    paymentMethodId: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    receiptEmail: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const confirmPaymentIntentSchema: z.ZodObject<{
    paymentMethodId: z.ZodOptional<z.ZodString>;
    returnUrl: z.ZodOptional<z.ZodString>;
    receiptEmail: z.ZodOptional<z.ZodString>;
    setupFutureUsage: z.ZodOptional<z.ZodEnum<{
        on_session: "on_session";
        off_session: "off_session";
    }>>;
}, z.core.$strip>;
export declare const createSubscriptionSchema: z.ZodObject<{
    customerId: z.ZodOptional<z.ZodString>;
    priceId: z.ZodString;
    quantity: z.ZodOptional<z.ZodNumber>;
    trialPeriodDays: z.ZodOptional<z.ZodNumber>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    paymentBehavior: z.ZodOptional<z.ZodEnum<{
        default_incomplete: "default_incomplete";
        allow_incomplete: "allow_incomplete";
        error_if_incomplete: "error_if_incomplete";
        pending_if_incomplete: "pending_if_incomplete";
    }>>;
    defaultPaymentMethod: z.ZodOptional<z.ZodString>;
    couponId: z.ZodOptional<z.ZodString>;
    promotionCodeId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateSubscriptionSchema: z.ZodObject<{
    priceId: z.ZodOptional<z.ZodString>;
    quantity: z.ZodOptional<z.ZodNumber>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    prorationBehavior: z.ZodOptional<z.ZodEnum<{
        create_prorations: "create_prorations";
        none: "none";
        always_invoice: "always_invoice";
    }>>;
    defaultPaymentMethod: z.ZodOptional<z.ZodString>;
    couponId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    cancelAtPeriodEnd: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const createRefundSchema: z.ZodObject<{
    paymentIntentId: z.ZodOptional<z.ZodString>;
    chargeId: z.ZodOptional<z.ZodString>;
    amount: z.ZodOptional<z.ZodNumber>;
    reason: z.ZodOptional<z.ZodEnum<{
        duplicate: "duplicate";
        fraudulent: "fraudulent";
        requested_by_customer: "requested_by_customer";
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
export declare const partialRefundSchema: z.ZodObject<{
    paymentIntentId: z.ZodString;
    amount: z.ZodNumber;
    reason: z.ZodOptional<z.ZodEnum<{
        duplicate: "duplicate";
        fraudulent: "fraudulent";
        requested_by_customer: "requested_by_customer";
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>;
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
export declare function validateData<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult<T>;
/**
 * Middleware للتحقق من body
 */
export declare function validateBody<T>(schema: z.ZodSchema<T>): (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware للتحقق من params
 */
export declare function validateParams<T>(schema: z.ZodSchema<T>): (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware للتحقق من query
 */
export declare function validateQuery<T>(schema: z.ZodSchema<T>): (req: Request, res: Response, next: NextFunction) => void;
export declare const paginationQuerySchema: z.ZodObject<{
    limit: z.ZodOptional<z.ZodPipe<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>, z.ZodNumber>>;
    starting_after: z.ZodOptional<z.ZodString>;
    ending_before: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const listSubscriptionsQuerySchema: z.ZodObject<{
    limit: z.ZodOptional<z.ZodPipe<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>, z.ZodNumber>>;
    starting_after: z.ZodOptional<z.ZodString>;
    ending_before: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<{
        incomplete: "incomplete";
        active: "active";
        past_due: "past_due";
        canceled: "canceled";
        all: "all";
    }>>;
}, z.core.$strip>;
export declare const idParamSchema: z.ZodObject<{
    id: z.ZodString;
}, z.core.$strip>;
export declare const paymentIntentIdParamSchema: z.ZodObject<{
    paymentIntentId: z.ZodString;
}, z.core.$strip>;
export declare const subscriptionIdParamSchema: z.ZodObject<{
    subscriptionId: z.ZodString;
}, z.core.$strip>;
export declare const customerIdParamSchema: z.ZodObject<{
    customerId: z.ZodString;
}, z.core.$strip>;
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
export type UpdatePaymentIntentInput = z.infer<typeof updatePaymentIntentSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type CreateRefundInput = z.infer<typeof createRefundSchema>;
declare const _default: {
    createCustomerSchema: z.ZodObject<{
        email: z.ZodString;
        name: z.ZodOptional<z.ZodString>;
        phone: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        address: z.ZodOptional<z.ZodObject<{
            line1: z.ZodOptional<z.ZodString>;
            line2: z.ZodOptional<z.ZodString>;
            city: z.ZodOptional<z.ZodString>;
            state: z.ZodOptional<z.ZodString>;
            postalCode: z.ZodOptional<z.ZodString>;
            country: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        paymentMethodId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    updateCustomerSchema: z.ZodObject<{
        email: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        phone: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        metadata: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>>;
        address: z.ZodOptional<z.ZodOptional<z.ZodObject<{
            line1: z.ZodOptional<z.ZodString>;
            line2: z.ZodOptional<z.ZodString>;
            city: z.ZodOptional<z.ZodString>;
            state: z.ZodOptional<z.ZodString>;
            postalCode: z.ZodOptional<z.ZodString>;
            country: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        paymentMethodId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    }, z.core.$strip>;
    createPaymentIntentSchema: z.ZodObject<{
        amount: z.ZodNumber;
        currency: z.ZodEnum<{
            [x: string]: string;
        }>;
        customerId: z.ZodOptional<z.ZodString>;
        paymentMethodId: z.ZodOptional<z.ZodString>;
        paymentMethodTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<{
            [x: string]: string;
        }>>>;
        description: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        receiptEmail: z.ZodOptional<z.ZodString>;
        captureMethod: z.ZodOptional<z.ZodEnum<{
            automatic: "automatic";
            manual: "manual";
            automatic_async: "automatic_async";
        }>>;
        setupFutureUsage: z.ZodOptional<z.ZodEnum<{
            on_session: "on_session";
            off_session: "off_session";
        }>>;
        confirm: z.ZodOptional<z.ZodBoolean>;
        returnUrl: z.ZodOptional<z.ZodString>;
        statementDescriptor: z.ZodOptional<z.ZodString>;
        statementDescriptorSuffix: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    updatePaymentIntentSchema: z.ZodObject<{
        amount: z.ZodOptional<z.ZodNumber>;
        currency: z.ZodOptional<z.ZodEnum<{
            [x: string]: string;
        }>>;
        customerId: z.ZodOptional<z.ZodString>;
        paymentMethodId: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        receiptEmail: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    confirmPaymentIntentSchema: z.ZodObject<{
        paymentMethodId: z.ZodOptional<z.ZodString>;
        returnUrl: z.ZodOptional<z.ZodString>;
        receiptEmail: z.ZodOptional<z.ZodString>;
        setupFutureUsage: z.ZodOptional<z.ZodEnum<{
            on_session: "on_session";
            off_session: "off_session";
        }>>;
    }, z.core.$strip>;
    createSubscriptionSchema: z.ZodObject<{
        customerId: z.ZodOptional<z.ZodString>;
        priceId: z.ZodString;
        quantity: z.ZodOptional<z.ZodNumber>;
        trialPeriodDays: z.ZodOptional<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        paymentBehavior: z.ZodOptional<z.ZodEnum<{
            default_incomplete: "default_incomplete";
            allow_incomplete: "allow_incomplete";
            error_if_incomplete: "error_if_incomplete";
            pending_if_incomplete: "pending_if_incomplete";
        }>>;
        defaultPaymentMethod: z.ZodOptional<z.ZodString>;
        couponId: z.ZodOptional<z.ZodString>;
        promotionCodeId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    updateSubscriptionSchema: z.ZodObject<{
        priceId: z.ZodOptional<z.ZodString>;
        quantity: z.ZodOptional<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        prorationBehavior: z.ZodOptional<z.ZodEnum<{
            create_prorations: "create_prorations";
            none: "none";
            always_invoice: "always_invoice";
        }>>;
        defaultPaymentMethod: z.ZodOptional<z.ZodString>;
        couponId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        cancelAtPeriodEnd: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>;
    createRefundSchema: z.ZodObject<{
        paymentIntentId: z.ZodOptional<z.ZodString>;
        chargeId: z.ZodOptional<z.ZodString>;
        amount: z.ZodOptional<z.ZodNumber>;
        reason: z.ZodOptional<z.ZodEnum<{
            duplicate: "duplicate";
            fraudulent: "fraudulent";
            requested_by_customer: "requested_by_customer";
        }>>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, z.core.$strip>;
    paginationQuerySchema: z.ZodObject<{
        limit: z.ZodOptional<z.ZodPipe<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>, z.ZodNumber>>;
        starting_after: z.ZodOptional<z.ZodString>;
        ending_before: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    listSubscriptionsQuerySchema: z.ZodObject<{
        limit: z.ZodOptional<z.ZodPipe<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>, z.ZodNumber>>;
        starting_after: z.ZodOptional<z.ZodString>;
        ending_before: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodEnum<{
            incomplete: "incomplete";
            active: "active";
            past_due: "past_due";
            canceled: "canceled";
            all: "all";
        }>>;
    }, z.core.$strip>;
    idParamSchema: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    paymentIntentIdParamSchema: z.ZodObject<{
        paymentIntentId: z.ZodString;
    }, z.core.$strip>;
    subscriptionIdParamSchema: z.ZodObject<{
        subscriptionId: z.ZodString;
    }, z.core.$strip>;
    customerIdParamSchema: z.ZodObject<{
        customerId: z.ZodString;
    }, z.core.$strip>;
    validateBody: typeof validateBody;
    validateParams: typeof validateParams;
    validateQuery: typeof validateQuery;
    validateData: typeof validateData;
};
export default _default;
//# sourceMappingURL=validation.middleware.d.ts.map