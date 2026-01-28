/**
 * Stripe Static Configuration
 * الإعدادات الثابتة لـ Stripe (غير المتغيرات البيئية)
 */
/**
 * أنواع طرق الدفع المدعومة
 */
export declare const SUPPORTED_PAYMENT_METHODS: readonly ["card", "us_bank_account", "sepa_debit", "ideal", "bancontact"];
export type SupportedPaymentMethod = typeof SUPPORTED_PAYMENT_METHODS[number];
/**
 * العملات المدعومة
 */
export declare const SUPPORTED_CURRENCIES: readonly ["usd", "eur", "gbp", "jpy", "cad", "aud", "chf", "sek", "nok", "dkk"];
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];
/**
 * حالات الاشتراك
 */
export declare const SUBSCRIPTION_STATUSES: readonly ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "canceled", "unpaid"];
export type SubscriptionStatus = typeof SUBSCRIPTION_STATUSES[number];
/**
 * أنواع أحداث الـ Webhook
 */
export declare const WEBHOOK_EVENTS: {
    readonly INVOICE_PAYMENT_SUCCEEDED: "invoice.payment_succeeded";
    readonly INVOICE_PAYMENT_FAILED: "invoice.payment_failed";
    readonly INVOICE_FINALIZED: "invoice.finalized";
    readonly INVOICE_CREATED: "invoice.created";
    readonly INVOICE_UPDATED: "invoice.updated";
    readonly SUBSCRIPTION_CREATED: "customer.subscription.created";
    readonly SUBSCRIPTION_UPDATED: "customer.subscription.updated";
    readonly SUBSCRIPTION_DELETED: "customer.subscription.deleted";
    readonly SUBSCRIPTION_TRIAL_WILL_END: "customer.subscription.trial_will_end";
    readonly PAYMENT_INTENT_SUCCEEDED: "payment_intent.succeeded";
    readonly PAYMENT_INTENT_FAILED: "payment_intent.payment_failed";
    readonly PAYMENT_INTENT_CREATED: "payment_intent.created";
    readonly CUSTOMER_CREATED: "customer.created";
    readonly CUSTOMER_UPDATED: "customer.updated";
    readonly CUSTOMER_DELETED: "customer.deleted";
    readonly PAYMENT_METHOD_ATTACHED: "payment_method.attached";
    readonly PAYMENT_METHOD_DETACHED: "payment_method.detached";
};
/**
 * إعدادات الاشتراك الافتراضية
 */
export declare const SUBSCRIPTION_DEFAULTS: {
    paymentBehavior: "default_incomplete";
    collectionMethod: "charge_automatically";
    prorationBehavior: "create_prorations";
};
/**
 * إعدادات الفاتورة الافتراضية
 */
export declare const INVOICE_DEFAULTS: {
    autoAdvance: boolean;
    collectionMethod: "charge_automatically";
};
/**
 * حدود الطلبات
 */
export declare const API_LIMITS: {
    readonly defaultPageSize: 20;
    readonly maxPageSize: 100;
    readonly priceListLimit: 20;
    readonly subscriptionListLimit: 20;
};
/**
 * إعدادات الـ Retry للطلبات الفاشلة
 */
export declare const RETRY_CONFIG: {
    readonly maxRetries: 3;
    readonly initialDelay: 1000;
    readonly maxDelay: 5000;
    readonly backoffMultiplier: 2;
};
/**
 * رسائل الخطأ الشائعة
 */
export declare const ERROR_MESSAGES: {
    readonly CUSTOMER_NOT_FOUND: "Customer not found. Please register first.";
    readonly INVALID_PRICE_ID: "Invalid price ID provided.";
    readonly SUBSCRIPTION_NOT_FOUND: "Subscription not found.";
    readonly PAYMENT_FAILED: "Payment failed. Please check your payment method.";
    readonly WEBHOOK_VERIFICATION_FAILED: "Webhook signature verification failed.";
    readonly INVALID_REQUEST: "Invalid request parameters.";
};
/**
 * Cookie Names
 */
export declare const COOKIE_NAMES: {
    readonly CUSTOMER_ID: "customer";
    readonly SESSION_ID: "session";
};
declare const _default: {
    SUPPORTED_PAYMENT_METHODS: readonly ["card", "us_bank_account", "sepa_debit", "ideal", "bancontact"];
    SUPPORTED_CURRENCIES: readonly ["usd", "eur", "gbp", "jpy", "cad", "aud", "chf", "sek", "nok", "dkk"];
    SUBSCRIPTION_STATUSES: readonly ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "canceled", "unpaid"];
    WEBHOOK_EVENTS: {
        readonly INVOICE_PAYMENT_SUCCEEDED: "invoice.payment_succeeded";
        readonly INVOICE_PAYMENT_FAILED: "invoice.payment_failed";
        readonly INVOICE_FINALIZED: "invoice.finalized";
        readonly INVOICE_CREATED: "invoice.created";
        readonly INVOICE_UPDATED: "invoice.updated";
        readonly SUBSCRIPTION_CREATED: "customer.subscription.created";
        readonly SUBSCRIPTION_UPDATED: "customer.subscription.updated";
        readonly SUBSCRIPTION_DELETED: "customer.subscription.deleted";
        readonly SUBSCRIPTION_TRIAL_WILL_END: "customer.subscription.trial_will_end";
        readonly PAYMENT_INTENT_SUCCEEDED: "payment_intent.succeeded";
        readonly PAYMENT_INTENT_FAILED: "payment_intent.payment_failed";
        readonly PAYMENT_INTENT_CREATED: "payment_intent.created";
        readonly CUSTOMER_CREATED: "customer.created";
        readonly CUSTOMER_UPDATED: "customer.updated";
        readonly CUSTOMER_DELETED: "customer.deleted";
        readonly PAYMENT_METHOD_ATTACHED: "payment_method.attached";
        readonly PAYMENT_METHOD_DETACHED: "payment_method.detached";
    };
    SUBSCRIPTION_DEFAULTS: {
        paymentBehavior: "default_incomplete";
        collectionMethod: "charge_automatically";
        prorationBehavior: "create_prorations";
    };
    INVOICE_DEFAULTS: {
        autoAdvance: boolean;
        collectionMethod: "charge_automatically";
    };
    API_LIMITS: {
        readonly defaultPageSize: 20;
        readonly maxPageSize: 100;
        readonly priceListLimit: 20;
        readonly subscriptionListLimit: 20;
    };
    RETRY_CONFIG: {
        readonly maxRetries: 3;
        readonly initialDelay: 1000;
        readonly maxDelay: 5000;
        readonly backoffMultiplier: 2;
    };
    ERROR_MESSAGES: {
        readonly CUSTOMER_NOT_FOUND: "Customer not found. Please register first.";
        readonly INVALID_PRICE_ID: "Invalid price ID provided.";
        readonly SUBSCRIPTION_NOT_FOUND: "Subscription not found.";
        readonly PAYMENT_FAILED: "Payment failed. Please check your payment method.";
        readonly WEBHOOK_VERIFICATION_FAILED: "Webhook signature verification failed.";
        readonly INVALID_REQUEST: "Invalid request parameters.";
    };
    COOKIE_NAMES: {
        readonly CUSTOMER_ID: "customer";
        readonly SESSION_ID: "session";
    };
};
export default _default;
//# sourceMappingURL=stripe.config.d.ts.map