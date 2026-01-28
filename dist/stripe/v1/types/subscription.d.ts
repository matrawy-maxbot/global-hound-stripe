import { SubscriptionStatus } from '../config/stripe.config';
/**
 * فترات الفوترة
 */
export declare enum BillingInterval {
    DAY = "day",
    WEEK = "week",
    MONTH = "month",
    YEAR = "year"
}
/**
 * سلوك الدفع
 */
export declare enum PaymentBehavior {
    DEFAULT_INCOMPLETE = "default_incomplete",
    ALLOW_INCOMPLETE = "allow_incomplete",
    ERROR_IF_INCOMPLETE = "error_if_incomplete",
    PENDING_IF_INCOMPLETE = "pending_if_incomplete"
}
/**
 * سلوك التناسب
 */
export declare enum ProrationBehavior {
    CREATE_PRORATIONS = "create_prorations",
    NONE = "none",
    ALWAYS_INVOICE = "always_invoice"
}
/**
 * واجهة إنشاء اشتراك
 */
export interface CreateSubscriptionData {
    customerId: string;
    priceId: string;
    quantity?: number;
    trialPeriodDays?: number;
    trialEnd?: number | 'now';
    metadata?: Record<string, string>;
    paymentBehavior?: PaymentBehavior;
    collectionMethod?: 'charge_automatically' | 'send_invoice';
    defaultPaymentMethod?: string;
    couponId?: string;
    promotionCodeId?: string;
    cancelAtPeriodEnd?: boolean;
    cancelAt?: number;
    billingCycleAnchor?: number;
    prorationBehavior?: ProrationBehavior;
    addInvoiceItems?: Array<{
        priceId: string;
        quantity?: number;
    }>;
}
/**
 * واجهة تحديث الاشتراك
 */
export interface UpdateSubscriptionData {
    priceId?: string;
    quantity?: number;
    metadata?: Record<string, string>;
    cancelAtPeriodEnd?: boolean;
    cancelAt?: number | null;
    trialEnd?: number | 'now';
    prorationBehavior?: ProrationBehavior;
    defaultPaymentMethod?: string;
    couponId?: string | null;
    promotionCodeId?: string;
    pauseCollection?: {
        behavior: 'keep_as_draft' | 'mark_uncollectible' | 'void';
        resumesAt?: number;
    } | null;
}
/**
 * واجهة الاشتراك المُنسق
 */
export interface FormattedSubscription {
    id: string;
    customerId: string;
    status: SubscriptionStatus;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    cancelAtPeriodEnd: boolean;
    cancelAt: Date | null;
    canceledAt: Date | null;
    endedAt: Date | null;
    trialStart: Date | null;
    trialEnd: Date | null;
    startDate: Date;
    created: Date;
    items: SubscriptionItem[];
    latestInvoiceId: string | null;
    defaultPaymentMethodId: string | null;
    metadata: Record<string, string>;
    collectionMethod: string;
    currency: string;
    livemode: boolean;
    pendingUpdate: boolean;
    pauseCollection: {
        behavior: string;
        resumesAt: Date | null;
    } | null;
}
/**
 * واجهة عنصر الاشتراك
 */
export interface SubscriptionItem {
    id: string;
    priceId: string;
    productId: string | null;
    quantity: number;
    unitAmount: number | null;
    currency: string;
    interval: string;
    intervalCount: number;
}
/**
 * خيارات قائمة الاشتراكات
 */
export interface ListSubscriptionsOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    customerId?: string;
    priceId?: string;
    status?: SubscriptionStatus | 'all';
    created?: {
        gt?: number;
        gte?: number;
        lt?: number;
        lte?: number;
    };
}
/**
 * واجهة السعر المُنسق
 */
export interface FormattedPrice {
    id: string;
    productId: string;
    active: boolean;
    currency: string;
    unitAmount: number | null;
    unitAmountFormatted: string;
    type: 'one_time' | 'recurring';
    interval: string | null;
    intervalCount: number | null;
    trialPeriodDays: number | null;
    metadata: Record<string, string>;
    nickname: string | null;
    lookupKey: string | null;
}
//# sourceMappingURL=subscription.d.ts.map