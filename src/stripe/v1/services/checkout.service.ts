import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { withErrorHandling } from '../utils/error-handler';
import { generateIdempotencyKey } from '../utils/idempotency';
import { SupportedCurrency } from '../config/stripe.config';

/**
 * بيانات إنشاء Checkout Session للاشتراك
 */
export interface CreateCheckoutSessionData {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  mode?: 'subscription' | 'payment';
  quantity?: number;
  trialPeriodDays?: number;
  metadata?: Record<string, string>;
  allowPromotionCodes?: boolean;
}

/**
 * بيانات إنشاء Checkout Session للدفع لمرة واحدة
 */
export interface CreatePaymentCheckoutData {
  customerId?: string;
  customerEmail?: string;
  lineItems: Array<{
    priceId?: string;
    name?: string;
    amount?: number;
    currency?: SupportedCurrency;
    quantity: number;
  }>;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

/**
 * واجهة Checkout Session المُنسقة
 */
export interface FormattedCheckoutSession {
  id: string;
  url: string | null;
  status: string;
  customerId: string | null;
  customerEmail: string | null;
  mode: string;
  paymentStatus: string;
  subscriptionId: string | null;
  paymentIntentId: string | null;
  amountTotal: number | null;
  currency: string | null;
  created: Date;
  expiresAt: Date;
  metadata: Record<string, string>;
}

/**
 * خدمة إدارة Checkout Sessions في Stripe
 * تتيح إنشاء جلسات دفع آمنة تتم على صفحة Stripe المستضافة
 */
class CheckoutService {
  /**
   * إنشاء Checkout Session للاشتراك
   */
  async createSubscriptionCheckout(data: CreateCheckoutSessionData): Promise<FormattedCheckoutSession> {
    return withErrorHandling(async () => {
      if (!data.customerId) {
        throw new Error('Customer ID is required');
      }
      if (!data.priceId) {
        throw new Error('Price ID is required');
      }

      const params: Stripe.Checkout.SessionCreateParams = {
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

      const session = await stripe.checkout.sessions.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Checkout Session created: ${session.id}`);
      return this.formatCheckoutSession(session);
    });
  }

  /**
   * إنشاء Checkout Session للدفع لمرة واحدة
   */
  async createPaymentCheckout(data: CreatePaymentCheckoutData): Promise<FormattedCheckoutSession> {
    return withErrorHandling(async () => {
      if (!data.lineItems || data.lineItems.length === 0) {
        throw new Error('Line items are required');
      }

      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = data.lineItems.map((item) => {
        if (item.priceId) {
          return {
            price: item.priceId,
            quantity: item.quantity,
          };
        } else {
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

      const params: Stripe.Checkout.SessionCreateParams = {
        mode: 'payment',
        line_items: lineItems,
        success_url: data.successUrl,
        cancel_url: data.cancelUrl,
        metadata: data.metadata,
      };

      if (data.customerId) {
        params.customer = data.customerId;
      } else if (data.customerEmail) {
        params.customer_email = data.customerEmail;
      }

      const session = await stripe.checkout.sessions.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Payment Checkout Session created: ${session.id}`);
      return this.formatCheckoutSession(session);
    });
  }

  /**
   * الحصول على Checkout Session
   */
  async getCheckoutSession(sessionId: string): Promise<FormattedCheckoutSession> {
    return withErrorHandling(async () => {
      if (!sessionId) {
        throw new Error('Session ID is required');
      }

      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription', 'payment_intent'],
      });

      return this.formatCheckoutSession(session);
    });
  }

  /**
   * إلغاء Checkout Session (إذا لم تنتهِ صلاحيتها)
   */
  async expireCheckoutSession(sessionId: string): Promise<FormattedCheckoutSession> {
    return withErrorHandling(async () => {
      if (!sessionId) {
        throw new Error('Session ID is required');
      }

      const session = await stripe.checkout.sessions.expire(sessionId);

      console.log(`✅ Checkout Session expired: ${session.id}`);
      return this.formatCheckoutSession(session);
    });
  }

  /**
   * الحصول على قائمة Checkout Sessions
   */
  async listCheckoutSessions(options: {
    limit?: number;
    customerId?: string;
    status?: 'open' | 'complete' | 'expired';
    startingAfter?: string;
  } = {}): Promise<{
    sessions: FormattedCheckoutSession[];
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.Checkout.SessionListParams = {
        limit: options.limit || 20,
      };

      if (options.customerId) params.customer = options.customerId;
      if (options.status) params.status = options.status;
      if (options.startingAfter) params.starting_after = options.startingAfter;

      const sessions = await stripe.checkout.sessions.list(params);

      return {
        sessions: sessions.data.map((s) => this.formatCheckoutSession(s)),
        hasMore: sessions.has_more,
      };
    });
  }

  /**
   * تنسيق Checkout Session
   */
  private formatCheckoutSession(session: Stripe.Checkout.Session): FormattedCheckoutSession {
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
        : (session.subscription as Stripe.Subscription)?.id || null,
      paymentIntentId: typeof session.payment_intent === 'string'
        ? session.payment_intent
        : (session.payment_intent as Stripe.PaymentIntent)?.id || null,
      amountTotal: session.amount_total,
      currency: session.currency,
      created: new Date(session.created * 1000),
      expiresAt: new Date((session.expires_at || 0) * 1000),
      metadata: (session.metadata as Record<string, string>) || {},
    };
  }
}

// تصدير instance واحد
export const checkoutService = new CheckoutService();

// تصدير الـ class للاختبارات
export { CheckoutService };
