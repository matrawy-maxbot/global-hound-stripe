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
declare const SUBSCRIPTION_BY_ID_PREFIX = "stripe:subscription:id:";
declare const SUBSCRIPTION_TTL: number;
declare class SubscriptionCacheService {
    /**
     * تخزين بيانات الاشتراك
     */
    static set(subscription: SubscriptionCacheData, ttl?: number): void;
    /**
     * تخزين مع انتظار النتيجة
     */
    static setAsync(subscription: SubscriptionCacheData, ttl?: number): Promise<void>;
    /**
     * الحصول على اشتراك بواسطة ID
     */
    static getById(subscriptionId: string): Promise<SubscriptionCacheData | null>;
    /**
     * تخزين قائمة اشتراكات العميل
     */
    static setCustomerSubscriptions(customerId: string, subscriptionIds: string[], ttl?: number): void;
    /**
     * الحصول على اشتراكات العميل
     */
    static getCustomerSubscriptionIds(customerId: string): Promise<string[] | null>;
    /**
     * حذف اشتراك من Cache
     */
    static delete(subscriptionId: string): void;
    /**
     * حذف اشتراكات عميل من Cache
     */
    static deleteCustomerSubscriptions(customerId: string): void;
    /**
     * إبطال Cache عند تحديث الاشتراك
     */
    static invalidate(subscriptionId: string, customerId?: string): Promise<void>;
    /**
     * الحصول على اشتراك أو جلبه من Stripe
     */
    static getOrFetch(subscriptionId: string, fetchFn: () => Promise<SubscriptionCacheData | null>, ttl?: number): Promise<SubscriptionCacheData | null>;
}
export default SubscriptionCacheService;
export { SubscriptionCacheService, SubscriptionCacheData, SUBSCRIPTION_BY_ID_PREFIX, SUBSCRIPTION_TTL };
//# sourceMappingURL=SubscriptionCache.service.d.ts.map