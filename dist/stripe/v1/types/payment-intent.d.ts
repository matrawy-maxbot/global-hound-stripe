import Stripe from 'stripe';
import { SupportedCurrency, SupportedPaymentMethod } from '../config/stripe.config';
/**
 * حالات Payment Intent
 */
export declare enum PaymentIntentStatus {
    REQUIRES_PAYMENT_METHOD = "requires_payment_method",
    REQUIRES_CONFIRMATION = "requires_confirmation",
    REQUIRES_ACTION = "requires_action",
    PROCESSING = "processing",
    REQUIRES_CAPTURE = "requires_capture",
    CANCELED = "canceled",
    SUCCEEDED = "succeeded"
}
/**
 * أنواع الالتقاط
 */
export declare enum CaptureMethod {
    AUTOMATIC = "automatic",
    MANUAL = "manual"
}
/**
 * واجهة إنشاء Payment Intent
 */
export interface CreatePaymentIntentData {
    amount: number;
    currency: SupportedCurrency;
    customerId?: string;
    paymentMethodId?: string;
    paymentMethodTypes?: SupportedPaymentMethod[];
    description?: string;
    metadata?: Record<string, string>;
    receiptEmail?: string;
    captureMethod?: CaptureMethod;
    setupFutureUsage?: 'on_session' | 'off_session';
    confirm?: boolean;
    returnUrl?: string;
    statementDescriptor?: string;
    statementDescriptorSuffix?: string;
}
/**
 * واجهة تحديث Payment Intent
 */
export interface UpdatePaymentIntentData {
    amount?: number;
    currency?: SupportedCurrency;
    customerId?: string;
    paymentMethodId?: string;
    description?: string;
    metadata?: Record<string, string>;
    receiptEmail?: string;
    setupFutureUsage?: 'on_session' | 'off_session' | null;
    statementDescriptor?: string;
    statementDescriptorSuffix?: string;
}
/**
 * واجهة Payment Intent المُنسق
 */
export interface FormattedPaymentIntent {
    id: string;
    amount: number;
    amountFormatted: string;
    amountReceived: number;
    currency: string;
    status: PaymentIntentStatus;
    clientSecret: string | null;
    customerId: string | null;
    paymentMethodId: string | null;
    description: string | null;
    metadata: Record<string, string>;
    receiptEmail: string | null;
    captureMethod: string;
    confirmationMethod: string;
    created: Date;
    canceledAt: Date | null;
    cancellationReason: string | null;
    latestChargeId: string | null;
    livemode: boolean;
    setupFutureUsage: string | null;
    statementDescriptor: string | null;
    statementDescriptorSuffix: string | null;
}
/**
 * خيارات قائمة Payment Intents
 */
export interface ListPaymentIntentsOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    customerId?: string;
    created?: {
        gt?: number;
        gte?: number;
        lt?: number;
        lte?: number;
    };
}
/**
 * خيارات التأكيد
 */
export interface ConfirmPaymentIntentOptions {
    paymentMethodId?: string;
    returnUrl?: string;
    receiptEmail?: string;
    setupFutureUsage?: 'on_session' | 'off_session';
    mandateData?: Stripe.PaymentIntentConfirmParams.MandateData;
}
//# sourceMappingURL=payment-intent.d.ts.map