"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckoutService = exports.checkoutService = void 0;
const stripe_client_1 = require("../stripe.client");
const error_handler_1 = require("../utils/error-handler");
const idempotency_1 = require("../utils/idempotency");
/**
 * خدمة إدارة Checkout Sessions في Stripe
 * تتيح إنشاء جلسات دفع آمنة تتم على صفحة Stripe المستضافة
 */
class CheckoutService {
    /**
     * إنشاء Checkout Session للاشتراك
     */
    async createSubscriptionCheckout(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!data.customerId) {
                throw new Error('Customer ID is required');
            }
            if (!data.priceId) {
                throw new Error('Price ID is required');
            }
            const params = {
                customer: data.customerId,
                mode: 'subscription',
                line_items: [
                    {
                        price: data.priceId,
                        quantity: data.quantity || 1,
                    },
                ],
                success_url: data.successUrl,
                cancel_url: data.cancelUrl,
                metadata: data.metadata,
                allow_promotion_codes: data.allowPromotionCodes,
            };
            if (data.trialPeriodDays) {
                params.subscription_data = {
                    trial_period_days: data.trialPeriodDays,
                };
            }
            const session = await stripe_client_1.stripe.checkout.sessions.create(params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Checkout Session created: ${session.id}`);
            return this.formatCheckoutSession(session);
        });
    }
    /**
     * إنشاء Checkout Session للدفع لمرة واحدة
     */
    async createPaymentCheckout(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!data.lineItems || data.lineItems.length === 0) {
                throw new Error('Line items are required');
            }
            const lineItems = data.lineItems.map((item) => {
                if (item.priceId) {
                    return {
                        price: item.priceId,
                        quantity: item.quantity,
                    };
                }
                else {
                    return {
                        price_data: {
                            currency: item.currency || 'usd',
                            product_data: {
                                name: item.name || 'Product',
                            },
                            unit_amount: item.amount || 0,
                        },
                        quantity: item.quantity,
                    };
                }
            });
            const params = {
                mode: 'payment',
                line_items: lineItems,
                success_url: data.successUrl,
                cancel_url: data.cancelUrl,
                metadata: data.metadata,
            };
            if (data.customerId) {
                params.customer = data.customerId;
            }
            else if (data.customerEmail) {
                params.customer_email = data.customerEmail;
            }
            const session = await stripe_client_1.stripe.checkout.sessions.create(params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Payment Checkout Session created: ${session.id}`);
            return this.formatCheckoutSession(session);
        });
    }
    /**
     * الحصول على Checkout Session
     */
    async getCheckoutSession(sessionId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!sessionId) {
                throw new Error('Session ID is required');
            }
            const session = await stripe_client_1.stripe.checkout.sessions.retrieve(sessionId, {
                expand: ['subscription', 'payment_intent'],
            });
            return this.formatCheckoutSession(session);
        });
    }
    /**
     * إلغاء Checkout Session (إذا لم تنتهِ صلاحيتها)
     */
    async expireCheckoutSession(sessionId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!sessionId) {
                throw new Error('Session ID is required');
            }
            const session = await stripe_client_1.stripe.checkout.sessions.expire(sessionId);
            console.log(`✅ Checkout Session expired: ${session.id}`);
            return this.formatCheckoutSession(session);
        });
    }
    /**
     * الحصول على قائمة Checkout Sessions
     */
    async listCheckoutSessions(options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: options.limit || 20,
            };
            if (options.customerId)
                params.customer = options.customerId;
            if (options.status)
                params.status = options.status;
            if (options.startingAfter)
                params.starting_after = options.startingAfter;
            const sessions = await stripe_client_1.stripe.checkout.sessions.list(params);
            return {
                sessions: sessions.data.map((s) => this.formatCheckoutSession(s)),
                hasMore: sessions.has_more,
            };
        });
    }
    /**
     * تنسيق Checkout Session
     */
    formatCheckoutSession(session) {
        return {
            id: session.id,
            url: session.url,
            status: session.status || 'unknown',
            customerId: typeof session.customer === 'string' ? session.customer : session.customer?.id || null,
            customerEmail: session.customer_email,
            mode: session.mode || 'payment',
            paymentStatus: session.payment_status,
            subscriptionId: typeof session.subscription === 'string'
                ? session.subscription
                : session.subscription?.id || null,
            paymentIntentId: typeof session.payment_intent === 'string'
                ? session.payment_intent
                : session.payment_intent?.id || null,
            amountTotal: session.amount_total,
            currency: session.currency,
            created: new Date(session.created * 1000),
            expiresAt: new Date((session.expires_at || 0) * 1000),
            metadata: session.metadata || {},
        };
    }
}
exports.CheckoutService = CheckoutService;
// تصدير instance واحد
exports.checkoutService = new CheckoutService();
//# sourceMappingURL=checkout.service.js.map