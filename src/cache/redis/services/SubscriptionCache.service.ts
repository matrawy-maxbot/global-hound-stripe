import BaseIDCache from '../repositories/baseID.repository';

/**
 * بيانات الاشتراك المخزنة
 */
interface SubscriptionCacheData {
  id: string;
  customerId: string;
  status: string;
  priceId: string;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
  cachedAt: number;
}

/**
 * خدمة Cache للاشتراكات
 */
const SUBSCRIPTION_BY_ID_PREFIX = 'stripe:subscription:id:';
const SUBSCRIPTION_BY_CUSTOMER_PREFIX = 'stripe:subscription:customer:';
const SUBSCRIPTION_TTL = 5 * 60; // 5 دقائق

const subscriptionByIdCache = new BaseIDCache<SubscriptionCacheData>(SUBSCRIPTION_BY_ID_PREFIX);
const subscriptionByCustomerCache = new BaseIDCache<string[]>(SUBSCRIPTION_BY_CUSTOMER_PREFIX);

class SubscriptionCacheService {
  /**
   * تخزين بيانات الاشتراك
   */
  static set(subscription: SubscriptionCacheData, ttl: number = SUBSCRIPTION_TTL): void {
    const data: SubscriptionCacheData = {
      ...subscription,
      cachedAt: Date.now(),
    };

    subscriptionByIdCache.set(subscription.id, data, ttl);
  }

  /**
   * تخزين مع انتظار النتيجة
   */
  static async setAsync(subscription: SubscriptionCacheData, ttl: number = SUBSCRIPTION_TTL): Promise<void> {
    const data: SubscriptionCacheData = {
      ...subscription,
      cachedAt: Date.now(),
    };

    await subscriptionByIdCache.setAsync(subscription.id, data, ttl);
  }

  /**
   * الحصول على اشتراك بواسطة ID
   */
  static async getById(subscriptionId: string): Promise<SubscriptionCacheData | null> {
    return subscriptionByIdCache.get(subscriptionId);
  }

  /**
   * تخزين قائمة اشتراكات العميل
   */
  static setCustomerSubscriptions(
    customerId: string,
    subscriptionIds: string[],
    ttl: number = SUBSCRIPTION_TTL
  ): void {
    subscriptionByCustomerCache.set(customerId, subscriptionIds, ttl);
  }

  /**
   * الحصول على اشتراكات العميل
   */
  static async getCustomerSubscriptionIds(customerId: string): Promise<string[] | null> {
    return subscriptionByCustomerCache.get(customerId);
  }

  /**
   * حذف اشتراك من Cache
   */
  static delete(subscriptionId: string): void {
    subscriptionByIdCache.delete(subscriptionId);
  }

  /**
   * حذف اشتراكات عميل من Cache
   */
  static deleteCustomerSubscriptions(customerId: string): void {
    subscriptionByCustomerCache.delete(customerId);
  }

  /**
   * إبطال Cache عند تحديث الاشتراك
   */
  static async invalidate(subscriptionId: string, customerId?: string): Promise<void> {
    this.delete(subscriptionId);
    
    if (customerId) {
      this.deleteCustomerSubscriptions(customerId);
    }
  }

  /**
   * الحصول على اشتراك أو جلبه من Stripe
   */
  static async getOrFetch(
    subscriptionId: string,
    fetchFn: () => Promise<SubscriptionCacheData | null>,
    ttl: number = SUBSCRIPTION_TTL
  ): Promise<SubscriptionCacheData | null> {
    return subscriptionByIdCache.getOrSet(subscriptionId, fetchFn, ttl);
  }
}

export default SubscriptionCacheService;
export { SubscriptionCacheService, SubscriptionCacheData, SUBSCRIPTION_BY_ID_PREFIX, SUBSCRIPTION_TTL };
