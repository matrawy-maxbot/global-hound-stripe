"use strict";
/**
 * Stripe Static Configuration
 * الإعدادات الثابتة لـ Stripe (غير المتغيرات البيئية)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.COOKIE_NAMES = exports.ERROR_MESSAGES = exports.RETRY_CONFIG = exports.API_LIMITS = exports.INVOICE_DEFAULTS = exports.SUBSCRIPTION_DEFAULTS = exports.WEBHOOK_EVENTS = exports.SUBSCRIPTION_STATUSES = exports.SUPPORTED_CURRENCIES = exports.SUPPORTED_PAYMENT_METHODS = void 0;
/**
 * أنواع طرق الدفع المدعومة
 */
exports.SUPPORTED_PAYMENT_METHODS = [
    'card',
    'us_bank_account',
    'sepa_debit',
    'ideal',
    'bancontact',
];
/**
 * العملات المدعومة
 */
exports.SUPPORTED_CURRENCIES = [
    'usd',
    'eur',
    'gbp',
    'jpy',
    'cad',
    'aud',
    'chf',
    'sek',
    'nok',
    'dkk',
];
/**
 * حالات الاشتراك
 */
exports.SUBSCRIPTION_STATUSES = [
    'incomplete',
    'incomplete_expired',
    'trialing',
    'active',
    'past_due',
    'canceled',
    'unpaid',
];
/**
 * أنواع أحداث الـ Webhook
 */
exports.WEBHOOK_EVENTS = {
    // Invoice Events
    INVOICE_PAYMENT_SUCCEEDED: 'invoice.payment_succeeded',
    INVOICE_PAYMENT_FAILED: 'invoice.payment_failed',
    INVOICE_FINALIZED: 'invoice.finalized',
    INVOICE_CREATED: 'invoice.created',
    INVOICE_UPDATED: 'invoice.updated',
    // Subscription Events
    SUBSCRIPTION_CREATED: 'customer.subscription.created',
    SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
    SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
    SUBSCRIPTION_TRIAL_WILL_END: 'customer.subscription.trial_will_end',
    // Payment Intent Events
    PAYMENT_INTENT_SUCCEEDED: 'payment_intent.succeeded',
    PAYMENT_INTENT_FAILED: 'payment_intent.payment_failed',
    PAYMENT_INTENT_CREATED: 'payment_intent.created',
    // Customer Events
    CUSTOMER_CREATED: 'customer.created',
    CUSTOMER_UPDATED: 'customer.updated',
    CUSTOMER_DELETED: 'customer.deleted',
    // Payment Method Events
    PAYMENT_METHOD_ATTACHED: 'payment_method.attached',
    PAYMENT_METHOD_DETACHED: 'payment_method.detached',
};
/**
 * إعدادات الاشتراك الافتراضية
 */
exports.SUBSCRIPTION_DEFAULTS = {
    paymentBehavior: 'default_incomplete',
    collectionMethod: 'charge_automatically',
    prorationBehavior: 'create_prorations',
};
/**
 * إعدادات الفاتورة الافتراضية
 */
exports.INVOICE_DEFAULTS = {
    autoAdvance: true,
    collectionMethod: 'charge_automatically',
};
/**
 * حدود الطلبات
 */
exports.API_LIMITS = {
    defaultPageSize: 20,
    maxPageSize: 100,
    priceListLimit: 20,
    subscriptionListLimit: 20,
};
/**
 * إعدادات الـ Retry للطلبات الفاشلة
 */
exports.RETRY_CONFIG = {
    maxRetries: 3,
    initialDelay: 1000, // 1 second
    maxDelay: 5000, // 5 seconds
    backoffMultiplier: 2,
};
/**
 * رسائل الخطأ الشائعة
 */
exports.ERROR_MESSAGES = {
    CUSTOMER_NOT_FOUND: 'Customer not found. Please register first.',
    INVALID_PRICE_ID: 'Invalid price ID provided.',
    SUBSCRIPTION_NOT_FOUND: 'Subscription not found.',
    PAYMENT_FAILED: 'Payment failed. Please check your payment method.',
    WEBHOOK_VERIFICATION_FAILED: 'Webhook signature verification failed.',
    INVALID_REQUEST: 'Invalid request parameters.',
};
/**
 * Cookie Names
 */
exports.COOKIE_NAMES = {
    CUSTOMER_ID: 'customer',
    SESSION_ID: 'session',
};
exports.default = {
    SUPPORTED_PAYMENT_METHODS: exports.SUPPORTED_PAYMENT_METHODS,
    SUPPORTED_CURRENCIES: exports.SUPPORTED_CURRENCIES,
    SUBSCRIPTION_STATUSES: exports.SUBSCRIPTION_STATUSES,
    WEBHOOK_EVENTS: exports.WEBHOOK_EVENTS,
    SUBSCRIPTION_DEFAULTS: exports.SUBSCRIPTION_DEFAULTS,
    INVOICE_DEFAULTS: exports.INVOICE_DEFAULTS,
    API_LIMITS: exports.API_LIMITS,
    RETRY_CONFIG: exports.RETRY_CONFIG,
    ERROR_MESSAGES: exports.ERROR_MESSAGES,
    COOKIE_NAMES: exports.COOKIE_NAMES,
};
//# sourceMappingURL=stripe.config.js.map