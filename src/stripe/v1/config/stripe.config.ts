/**
 * Stripe Static Configuration
 * الإعدادات الثابتة لـ Stripe (غير المتغيرات البيئية)
 */

/**
 * أنواع طرق الدفع المدعومة
 */
export const SUPPORTED_PAYMENT_METHODS = [
  'card',
  'us_bank_account',
  'sepa_debit',
  'ideal',
  'bancontact',
] as const;

export type SupportedPaymentMethod = typeof SUPPORTED_PAYMENT_METHODS[number];

/**
 * العملات المدعومة
 */
export const SUPPORTED_CURRENCIES = [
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
] as const;

export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];

/**
 * حالات الاشتراك
 */
export const SUBSCRIPTION_STATUSES = [
  'incomplete',
  'incomplete_expired',
  'trialing',
  'active',
  'past_due',
  'canceled',
  'unpaid',
] as const;

export type SubscriptionStatus = typeof SUBSCRIPTION_STATUSES[number];

/**
 * أنواع أحداث الـ Webhook
 */
export const WEBHOOK_EVENTS = {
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
} as const;

/**
 * إعدادات الاشتراك الافتراضية
 */
export const SUBSCRIPTION_DEFAULTS = {
  paymentBehavior: 'default_incomplete' as const,
  collectionMethod: 'charge_automatically' as const,
  prorationBehavior: 'create_prorations' as const,
};

/**
 * إعدادات الفاتورة الافتراضية
 */
export const INVOICE_DEFAULTS = {
  autoAdvance: true,
  collectionMethod: 'charge_automatically' as const,
};

/**
 * حدود الطلبات
 */
export const API_LIMITS = {
  defaultPageSize: 20,
  maxPageSize: 100,
  priceListLimit: 20,
  subscriptionListLimit: 20,
} as const;

/**
 * إعدادات الـ Retry للطلبات الفاشلة
 */
export const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelay: 1000, // 1 second
  maxDelay: 5000, // 5 seconds
  backoffMultiplier: 2,
} as const;

/**
 * رسائل الخطأ الشائعة
 */
export const ERROR_MESSAGES = {
  CUSTOMER_NOT_FOUND: 'Customer not found. Please register first.',
  INVALID_PRICE_ID: 'Invalid price ID provided.',
  SUBSCRIPTION_NOT_FOUND: 'Subscription not found.',
  PAYMENT_FAILED: 'Payment failed. Please check your payment method.',
  WEBHOOK_VERIFICATION_FAILED: 'Webhook signature verification failed.',
  INVALID_REQUEST: 'Invalid request parameters.',
} as const;

/**
 * Cookie Names
 */
export const COOKIE_NAMES = {
  CUSTOMER_ID: 'customer',
  SESSION_ID: 'session',
} as const;

export default {
  SUPPORTED_PAYMENT_METHODS,
  SUPPORTED_CURRENCIES,
  SUBSCRIPTION_STATUSES,
  WEBHOOK_EVENTS,
  SUBSCRIPTION_DEFAULTS,
  INVOICE_DEFAULTS,
  API_LIMITS,
  RETRY_CONFIG,
  ERROR_MESSAGES,
  COOKIE_NAMES,
};