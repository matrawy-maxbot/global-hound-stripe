"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUBSCRIPTION_TTL = exports.SUBSCRIPTION_BY_ID_PREFIX = exports.SubscriptionCacheService = void 0;
const baseID_repository_1 = __importDefault(require("../repositories/baseID.repository"));
/**
 * خدمة Cache للاشتراكات
 */
const SUBSCRIPTION_BY_ID_PREFIX = 'stripe:subscription:id:';
exports.SUBSCRIPTION_BY_ID_PREFIX = SUBSCRIPTION_BY_ID_PREFIX;
const SUBSCRIPTION_BY_CUSTOMER_PREFIX = 'stripe:subscription:customer:';
const SUBSCRIPTION_TTL = 5 * 60; // 5 دقائق
exports.SUBSCRIPTION_TTL = SUBSCRIPTION_TTL;
const subscriptionByIdCache = new baseID_repository_1.default(SUBSCRIPTION_BY_ID_PREFIX);
const subscriptionByCustomerCache = new baseID_repository_1.default(SUBSCRIPTION_BY_CUSTOMER_PREFIX);
class SubscriptionCacheService {
    /**
     * تخزين بيانات الاشتراك
     */
    static set(subscription, ttl = SUBSCRIPTION_TTL) {
        const data = {
            ...subscription,
            cachedAt: Date.now(),
        };
        subscriptionByIdCache.set(subscription.id, data, ttl);
    }
    /**
     * تخزين مع انتظار النتيجة
     */
    static async setAsync(subscription, ttl = SUBSCRIPTION_TTL) {
        const data = {
            ...subscription,
            cachedAt: Date.now(),
        };
        await subscriptionByIdCache.setAsync(subscription.id, data, ttl);
    }
    /**
     * الحصول على اشتراك بواسطة ID
     */
    static async getById(subscriptionId) {
        return subscriptionByIdCache.get(subscriptionId);
    }
    /**
     * تخزين قائمة اشتراكات العميل
     */
    static setCustomerSubscriptions(customerId, subscriptionIds, ttl = SUBSCRIPTION_TTL) {
        subscriptionByCustomerCache.set(customerId, subscriptionIds, ttl);
    }
    /**
     * الحصول على اشتراكات العميل
     */
    static async getCustomerSubscriptionIds(customerId) {
        return subscriptionByCustomerCache.get(customerId);
    }
    /**
     * حذف اشتراك من Cache
     */
    static delete(subscriptionId) {
        subscriptionByIdCache.delete(subscriptionId);
    }
    /**
     * حذف اشتراكات عميل من Cache
     */
    static deleteCustomerSubscriptions(customerId) {
        subscriptionByCustomerCache.delete(customerId);
    }
    /**
     * إبطال Cache عند تحديث الاشتراك
     */
    static async invalidate(subscriptionId, customerId) {
        this.delete(subscriptionId);
        if (customerId) {
            this.deleteCustomerSubscriptions(customerId);
        }
    }
    /**
     * الحصول على اشتراك أو جلبه من Stripe
     */
    static async getOrFetch(subscriptionId, fetchFn, ttl = SUBSCRIPTION_TTL) {
        return subscriptionByIdCache.getOrSet(subscriptionId, fetchFn, ttl);
    }
}
exports.SubscriptionCacheService = SubscriptionCacheService;
exports.default = SubscriptionCacheService;
//# sourceMappingURL=SubscriptionCache.service.js.map