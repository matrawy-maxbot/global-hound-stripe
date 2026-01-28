import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { withErrorHandling } from '../utils/error-handler';
import { generateIdempotencyKey } from '../utils/idempotency';
import { formatAmount } from '../utils/currency';
import {
  SupportedCurrency,
  SubscriptionStatus,
  SUBSCRIPTION_DEFAULTS,
} from '../config/stripe.config';
import {
  BillingInterval,
  PaymentBehavior,
  ProrationBehavior,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  FormattedSubscription,
  SubscriptionItem,
  ListSubscriptionsOptions,
  FormattedPrice,
} from '../types';

/**
 * خدمة إدارة الاشتراكات في Stripe
 * تتيح إنشاء وإدارة الاشتراكات والأسعار
 */
class SubscriptionService {
  /**
   * إنشاء اشتراك جديد
   */
  async createSubscription(data: CreateSubscriptionData): Promise<FormattedSubscription> {
    return withErrorHandling(async () => {
      if (!data.customerId) {
        throw new Error('Customer ID is required');
      }
      if (!data.priceId) {
        throw new Error('Price ID is required');
      }

      const params: Stripe.SubscriptionCreateParams = {
        customer: data.customerId,
        items: [
          {
            price: data.priceId,
            quantity: data.quantity || 1,
          },
        ],
        payment_behavior: data.paymentBehavior || SUBSCRIPTION_DEFAULTS.paymentBehavior,
        collection_method: data.collectionMethod || SUBSCRIPTION_DEFAULTS.collectionMethod,
        metadata: data.metadata,
      };

      if (data.trialPeriodDays !== undefined) params.trial_period_days = data.trialPeriodDays;
      if (data.trialEnd !== undefined) params.trial_end = data.trialEnd;
      if (data.defaultPaymentMethod) params.default_payment_method = data.defaultPaymentMethod;
      if (data.couponId) params.coupon = data.couponId;
      if (data.promotionCodeId) params.promotion_code = data.promotionCodeId;
      if (data.cancelAtPeriodEnd !== undefined) params.cancel_at_period_end = data.cancelAtPeriodEnd;
      if (data.cancelAt !== undefined) params.cancel_at = data.cancelAt;
      if (data.billingCycleAnchor !== undefined) params.billing_cycle_anchor = data.billingCycleAnchor;
      if (data.prorationBehavior) params.proration_behavior = data.prorationBehavior;

      if (data.addInvoiceItems && data.addInvoiceItems.length > 0) {
        params.add_invoice_items = data.addInvoiceItems.map((item) => ({
          price: item.priceId,
          quantity: item.quantity,
        }));
      }

      // تضمين أحدث فاتورة مع Payment Intent
      params.expand = ['latest_invoice.payment_intent'];

      const subscription = await stripe.subscriptions.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Subscription created: ${subscription.id}`);
      return this.formatSubscription(subscription);
    });
  }

  /**
   * الحصول على اشتراك بواسطة المعرف
   */
  async getSubscription(subscriptionId: string): Promise<FormattedSubscription> {
    return withErrorHandling(async () => {
      if (!subscriptionId) {
        throw new Error('Subscription ID is required');
      }

      const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
        expand: ['latest_invoice.payment_intent', 'default_payment_method'],
      });

      return this.formatSubscription(subscription);
    });
  }

  /**
   * تحديث اشتراك
   */
  async updateSubscription(
    subscriptionId: string,
    data: UpdateSubscriptionData
  ): Promise<FormattedSubscription> {
    return withErrorHandling(async () => {
      if (!subscriptionId) {
        throw new Error('Subscription ID is required');
      }

      const params: Stripe.SubscriptionUpdateParams = {};

      if (data.priceId) {
        // الحصول على الاشتراك الحالي للحصول على subscription item id
        const currentSub = await stripe.subscriptions.retrieve(subscriptionId);
        const itemId = currentSub.items.data[0].id;

        params.items = [
          {
            id: itemId,
            price: data.priceId,
            quantity: data.quantity,
          },
        ];
      } else if (data.quantity !== undefined) {
        const currentSub = await stripe.subscriptions.retrieve(subscriptionId);
        const itemId = currentSub.items.data[0].id;

        params.items = [
          {
            id: itemId,
            quantity: data.quantity,
          },
        ];
      }

      if (data.metadata !== undefined) params.metadata = data.metadata;
      if (data.cancelAtPeriodEnd !== undefined) params.cancel_at_period_end = data.cancelAtPeriodEnd;
      if (data.cancelAt !== undefined) params.cancel_at = data.cancelAt;
      if (data.trialEnd !== undefined) params.trial_end = data.trialEnd;
      if (data.prorationBehavior) params.proration_behavior = data.prorationBehavior;
      if (data.defaultPaymentMethod) params.default_payment_method = data.defaultPaymentMethod;
      if (data.couponId !== undefined) params.coupon = data.couponId || undefined;
      if (data.promotionCodeId) params.promotion_code = data.promotionCodeId;
      if (data.pauseCollection !== undefined) params.pause_collection = data.pauseCollection;

      const subscription = await stripe.subscriptions.update(subscriptionId, params);

      console.log(`✅ Subscription updated: ${subscription.id}`);
      return this.formatSubscription(subscription);
    });
  }

  /**
   * إلغاء اشتراك فوراً
   */
  async cancelSubscription(subscriptionId: string): Promise<FormattedSubscription> {
    return withErrorHandling(async () => {
      if (!subscriptionId) {
        throw new Error('Subscription ID is required');
      }

      const subscription = await stripe.subscriptions.cancel(subscriptionId);

      console.log(`✅ Subscription canceled: ${subscription.id}`);
      return this.formatSubscription(subscription);
    });
  }

  /**
   * إلغاء اشتراك في نهاية الفترة
   */
  async cancelSubscriptionAtPeriodEnd(subscriptionId: string): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      cancelAtPeriodEnd: true,
    });
  }

  /**
   * إعادة تفعيل اشتراك ملغي
   */
  async reactivateSubscription(subscriptionId: string): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      cancelAtPeriodEnd: false,
      cancelAt: null,
    });
  }

  /**
   * إيقاف اشتراك مؤقتاً
   */
  async pauseSubscription(
    subscriptionId: string,
    resumesAt?: Date
  ): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      pauseCollection: {
        behavior: 'mark_uncollectible',
        resumesAt: resumesAt ? Math.floor(resumesAt.getTime() / 1000) : undefined,
      },
    });
  }

  /**
   * استئناف اشتراك متوقف
   */
  async resumeSubscription(subscriptionId: string): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      pauseCollection: null,
    });
  }

  /**
   * الحصول على قائمة الاشتراكات
   */
  async listSubscriptions(
    options: ListSubscriptionsOptions = {}
  ): Promise<{
    subscriptions: FormattedSubscription[];
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.SubscriptionListParams = {
        limit: options.limit || 20,
      };

      if (options.startingAfter) params.starting_after = options.startingAfter;
      if (options.endingBefore) params.ending_before = options.endingBefore;
      if (options.customerId) params.customer = options.customerId;
      if (options.priceId) params.price = options.priceId;
      if (options.status) params.status = options.status;
      if (options.created) params.created = options.created;

      const subscriptions = await stripe.subscriptions.list(params);

      return {
        subscriptions: subscriptions.data.map((s) => this.formatSubscription(s)),
        hasMore: subscriptions.has_more,
      };
    });
  }

  /**
   * الحصول على اشتراكات عميل معين
   */
  async getSubscriptionsForCustomer(
    customerId: string,
    status?: SubscriptionStatus | 'all'
  ): Promise<FormattedSubscription[]> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const result = await this.listSubscriptions({
        customerId,
        status,
        limit: 100,
      });

      return result.subscriptions;
    });
  }

  /**
   * الحصول على الاشتراك النشط للعميل
   */
  async getActiveSubscription(customerId: string): Promise<FormattedSubscription | null> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const result = await this.listSubscriptions({
        customerId,
        status: 'active',
        limit: 1,
      });

      return result.subscriptions[0] || null;
    });
  }

  /**
   * تغيير خطة الاشتراك (Upgrade/Downgrade)
   */
  async changeSubscriptionPlan(
    subscriptionId: string,
    newPriceId: string,
    prorationBehavior: ProrationBehavior = ProrationBehavior.CREATE_PRORATIONS
  ): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      priceId: newPriceId,
      prorationBehavior,
    });
  }

  /**
   * تحديث كمية الاشتراك
   */
  async updateSubscriptionQuantity(
    subscriptionId: string,
    quantity: number,
    prorationBehavior: ProrationBehavior = ProrationBehavior.CREATE_PRORATIONS
  ): Promise<FormattedSubscription> {
    return this.updateSubscription(subscriptionId, {
      quantity,
      prorationBehavior,
    });
  }

  /**
   * معاينة فاتورة الترقية/التخفيض
   */
  async previewProration(
    subscriptionId: string,
    newPriceId: string
  ): Promise<{
    immediateTotal: number;
    nextInvoiceTotal: number;
    prorationDate: Date;
    lineItems: Array<{
      description: string;
      amount: number;
      quantity: number;
    }>;
  }> {
    return withErrorHandling(async () => {
      if (!subscriptionId || !newPriceId) {
        throw new Error('Subscription ID and new Price ID are required');
      }

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const prorationDate = Math.floor(Date.now() / 1000);

      const invoice = await stripe.invoices.retrieveUpcoming({
        customer: subscription.customer as string,
        subscription: subscriptionId,
        subscription_items: [
          {
            id: subscription.items.data[0].id,
            price: newPriceId,
          },
        ],
        subscription_proration_date: prorationDate,
      });

      return {
        immediateTotal: invoice.total,
        nextInvoiceTotal: invoice.subtotal,
        prorationDate: new Date(prorationDate * 1000),
        lineItems: invoice.lines.data.map((line) => ({
          description: line.description || '',
          amount: line.amount,
          quantity: line.quantity || 1,
        })),
      };
    });
  }

  // ============================================
  // إدارة الأسعار (Prices)
  // ============================================

  /**
   * الحصول على سعر بواسطة المعرف
   */
  async getPrice(priceId: string): Promise<FormattedPrice> {
    return withErrorHandling(async () => {
      if (!priceId) {
        throw new Error('Price ID is required');
      }

      const price = await stripe.prices.retrieve(priceId, {
        expand: ['product'],
      });

      return this.formatPrice(price);
    });
  }

  /**
   * الحصول على قائمة الأسعار
   */
  async listPrices(options: {
    active?: boolean;
    productId?: string;
    type?: 'one_time' | 'recurring';
    limit?: number;
  } = {}): Promise<FormattedPrice[]> {
    return withErrorHandling(async () => {
      const params: Stripe.PriceListParams = {
        limit: options.limit || 100,
        expand: ['data.product'],
      };

      if (options.active !== undefined) params.active = options.active;
      if (options.productId) params.product = options.productId;
      if (options.type) params.type = options.type;

      const prices = await stripe.prices.list(params);

      return prices.data.map((p) => this.formatPrice(p));
    });
  }

  /**
   * الحصول على الأسعار النشطة للمنتجات
   */
  async getActivePrices(): Promise<FormattedPrice[]> {
    return this.listPrices({ active: true });
  }

  /**
   * إنشاء سعر جديد
   */
  async createPrice(data: {
    productId: string;
    unitAmount: number;
    currency: SupportedCurrency;
    recurring?: {
      interval: BillingInterval;
      intervalCount?: number;
      trialPeriodDays?: number;
    };
    nickname?: string;
    lookupKey?: string;
    metadata?: Record<string, string>;
  }): Promise<FormattedPrice> {
    return withErrorHandling(async () => {
      const params: Stripe.PriceCreateParams = {
        product: data.productId,
        unit_amount: data.unitAmount,
        currency: data.currency,
        metadata: data.metadata,
      };

      if (data.recurring) {
        params.recurring = {
          interval: data.recurring.interval,
          interval_count: data.recurring.intervalCount,
          trial_period_days: data.recurring.trialPeriodDays,
        };
      }

      if (data.nickname) params.nickname = data.nickname;
      if (data.lookupKey) params.lookup_key = data.lookupKey;

      const price = await stripe.prices.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Price created: ${price.id}`);
      return this.formatPrice(price);
    });
  }

  /**
   * إحصائيات الاشتراكات
   */
  async getSubscriptionStats(): Promise<{
    total: number;
    active: number;
    trialing: number;
    pastDue: number;
    canceled: number;
    byStatus: Record<SubscriptionStatus, number>;
    mrr: number;
  }> {
    return withErrorHandling(async () => {
      const stats = {
        total: 0,
        active: 0,
        trialing: 0,
        pastDue: 0,
        canceled: 0,
        byStatus: {} as Record<SubscriptionStatus, number>,
        mrr: 0,
      };

      // جلب جميع الاشتراكات
      let hasMore = true;
      let startingAfter: string | undefined;

      while (hasMore && stats.total < 1000) {
        const params: Stripe.SubscriptionListParams = {
          limit: 100,
          status: 'all',
          ...(startingAfter && { starting_after: startingAfter }),
        };

        const batch = await stripe.subscriptions.list(params);

        for (const sub of batch.data) {
          stats.total++;

          const status = sub.status as SubscriptionStatus;
          stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;

          switch (status) {
            case 'active':
              stats.active++;
              // حساب MRR
              for (const item of sub.items.data) {
                if (item.price.recurring) {
                  const amount = item.price.unit_amount || 0;
                  const quantity = item.quantity || 1;
                  const interval = item.price.recurring.interval;
                  const intervalCount = item.price.recurring.interval_count;

                  // تحويل إلى مبلغ شهري
                  let monthlyAmount = amount * quantity;
                  if (interval === 'year') monthlyAmount /= 12;
                  else if (interval === 'week') monthlyAmount *= 4;
                  else if (interval === 'day') monthlyAmount *= 30;

                  monthlyAmount /= intervalCount;
                  stats.mrr += monthlyAmount;
                }
              }
              break;
            case 'trialing':
              stats.trialing++;
              break;
            case 'past_due':
              stats.pastDue++;
              break;
            case 'canceled':
              stats.canceled++;
              break;
          }
        }

        hasMore = batch.has_more;
        if (batch.data.length > 0) {
          startingAfter = batch.data[batch.data.length - 1].id;
        }
      }

      return stats;
    });
  }

  /**
   * تنسيق بيانات الاشتراك
   */
  private formatSubscription(subscription: Stripe.Subscription): FormattedSubscription {
    return {
      id: subscription.id,
      customerId:
        typeof subscription.customer === 'string'
          ? subscription.customer
          : subscription.customer.id,
      status: subscription.status as SubscriptionStatus,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      cancelAt: subscription.cancel_at ? new Date(subscription.cancel_at * 1000) : null,
      canceledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000) : null,
      endedAt: subscription.ended_at ? new Date(subscription.ended_at * 1000) : null,
      trialStart: subscription.trial_start ? new Date(subscription.trial_start * 1000) : null,
      trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
      startDate: new Date(subscription.start_date * 1000),
      created: new Date(subscription.created * 1000),
      items: subscription.items.data.map((item) => this.formatSubscriptionItem(item)),
      latestInvoiceId:
        typeof subscription.latest_invoice === 'string'
          ? subscription.latest_invoice
          : subscription.latest_invoice?.id || null,
      defaultPaymentMethodId:
        typeof subscription.default_payment_method === 'string'
          ? subscription.default_payment_method
          : subscription.default_payment_method?.id || null,
      metadata: (subscription.metadata as Record<string, string>) || {},
      collectionMethod: subscription.collection_method,
      currency: subscription.currency,
      livemode: subscription.livemode,
      pendingUpdate: subscription.pending_update !== null,
      pauseCollection: subscription.pause_collection
        ? {
            behavior: subscription.pause_collection.behavior,
            resumesAt: subscription.pause_collection.resumes_at
              ? new Date(subscription.pause_collection.resumes_at * 1000)
              : null,
          }
        : null,
    };
  }

  /**
   * تنسيق عنصر الاشتراك
   */
  private formatSubscriptionItem(item: Stripe.SubscriptionItem): SubscriptionItem {
    const price = item.price;
    return {
      id: item.id,
      priceId: price.id,
      productId: typeof price.product === 'string' ? price.product : price.product?.id || null,
      quantity: item.quantity || 1,
      unitAmount: price.unit_amount,
      currency: price.currency.toUpperCase(),
      interval: price.recurring?.interval || 'one_time',
      intervalCount: price.recurring?.interval_count || 1,
    };
  }

  /**
   * تنسيق السعر
   */
  private formatPrice(price: Stripe.Price): FormattedPrice {
    const currency = price.currency as SupportedCurrency;

    return {
      id: price.id,
      productId: typeof price.product === 'string' ? price.product : price.product?.id || '',
      active: price.active,
      currency: currency.toUpperCase(),
      unitAmount: price.unit_amount,
      unitAmountFormatted: price.unit_amount
        ? formatAmount(price.unit_amount, currency)
        : 'Free',
      type: price.type,
      interval: price.recurring?.interval || null,
      intervalCount: price.recurring?.interval_count || null,
      trialPeriodDays: price.recurring?.trial_period_days || null,
      metadata: (price.metadata as Record<string, string>) || {},
      nickname: price.nickname,
      lookupKey: price.lookup_key,
    };
  }
}

// تصدير instance واحد (Singleton)
export const subscriptionService = new SubscriptionService();

// تصدير الـ class للاختبارات
export { SubscriptionService };

export default subscriptionService;
