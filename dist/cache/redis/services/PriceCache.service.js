"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRICE_TTL = exports.PRICE_BY_ID_PREFIX = exports.PriceCacheService = void 0;
const baseID_repository_1 = __importDefault(require("../repositories/baseID.repository"));
/**
 * خدمة Cache للأسعار
 * الأسعار نادراً ما تتغير، لذا نستخدم TTL أطول
 */
const PRICE_BY_ID_PREFIX = 'stripe:price:id:';
exports.PRICE_BY_ID_PREFIX = PRICE_BY_ID_PREFIX;
const ACTIVE_PRICES_KEY = 'stripe:prices:active';
const PRICE_TTL = 60 * 60; // ساعة واحدة
exports.PRICE_TTL = PRICE_TTL;
const priceByIdCache = new baseID_repository_1.default(PRICE_BY_ID_PREFIX);
const activePricesCache = new baseID_repository_1.default('stripe:prices:');
class PriceCacheService {
    /**
     * تخزين بيانات السعر
     */
    static set(price, ttl = PRICE_TTL) {
        const data = {
            ...price,
            cachedAt: Date.now(),
        };
        priceByIdCache.set(price.id, data, ttl);
    }
    /**
     * تخزين مع انتظار النتيجة
     */
    static async setAsync(price, ttl = PRICE_TTL) {
        const data = {
            ...price,
            cachedAt: Date.now(),
        };
        await priceByIdCache.setAsync(price.id, data, ttl);
    }
    /**
     * الحصول على سعر بواسطة ID
     */
    static async getById(priceId) {
        return priceByIdCache.get(priceId);
    }
    /**
     * تخزين قائمة الأسعار النشطة
     */
    static setActivePrices(prices, ttl = PRICE_TTL) {
        const data = prices.map((p) => ({ ...p, cachedAt: Date.now() }));
        activePricesCache.set('active', data, ttl);
    }
    /**
     * الحصول على الأسعار النشطة
     */
    static async getActivePrices() {
        return activePricesCache.get('active');
    }
    /**
     * حذف سعر من Cache
     */
    static delete(priceId) {
        priceByIdCache.delete(priceId);
    }
    /**
     * إبطال جميع Caches للأسعار
     */
    static invalidateAll() {
        activePricesCache.delete('active');
    }
    /**
     * الحصول على سعر أو جلبه من Stripe
     */
    static async getOrFetch(priceId, fetchFn, ttl = PRICE_TTL) {
        return priceByIdCache.getOrSet(priceId, fetchFn, ttl);
    }
    /**
     * الحصول على الأسعار النشطة أو جلبها
     */
    static async getActivePricesOrFetch(fetchFn, ttl = PRICE_TTL) {
        const cached = await this.getActivePrices();
        if (cached && cached.length > 0) {
            return cached;
        }
        const prices = await fetchFn();
        this.setActivePrices(prices, ttl);
        return prices;
    }
}
exports.PriceCacheService = PriceCacheService;
exports.default = PriceCacheService;
//# sourceMappingURL=PriceCache.service.js.map