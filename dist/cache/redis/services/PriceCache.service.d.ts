/**
 * بيانات السعر المخزنة
 */
interface PriceCacheData {
    id: string;
    productId: string;
    unitAmount: number;
    currency: string;
    type: 'one_time' | 'recurring';
    interval?: string;
    intervalCount?: number;
    active: boolean;
    nickname?: string;
    cachedAt: number;
}
/**
 * خدمة Cache للأسعار
 * الأسعار نادراً ما تتغير، لذا نستخدم TTL أطول
 */
declare const PRICE_BY_ID_PREFIX = "stripe:price:id:";
declare const PRICE_TTL: number;
declare class PriceCacheService {
    /**
     * تخزين بيانات السعر
     */
    static set(price: PriceCacheData, ttl?: number): void;
    /**
     * تخزين مع انتظار النتيجة
     */
    static setAsync(price: PriceCacheData, ttl?: number): Promise<void>;
    /**
     * الحصول على سعر بواسطة ID
     */
    static getById(priceId: string): Promise<PriceCacheData | null>;
    /**
     * تخزين قائمة الأسعار النشطة
     */
    static setActivePrices(prices: PriceCacheData[], ttl?: number): void;
    /**
     * الحصول على الأسعار النشطة
     */
    static getActivePrices(): Promise<PriceCacheData[] | null>;
    /**
     * حذف سعر من Cache
     */
    static delete(priceId: string): void;
    /**
     * إبطال جميع Caches للأسعار
     */
    static invalidateAll(): void;
    /**
     * الحصول على سعر أو جلبه من Stripe
     */
    static getOrFetch(priceId: string, fetchFn: () => Promise<PriceCacheData | null>, ttl?: number): Promise<PriceCacheData | null>;
    /**
     * الحصول على الأسعار النشطة أو جلبها
     */
    static getActivePricesOrFetch(fetchFn: () => Promise<PriceCacheData[]>, ttl?: number): Promise<PriceCacheData[]>;
}
export default PriceCacheService;
export { PriceCacheService, PriceCacheData, PRICE_BY_ID_PREFIX, PRICE_TTL };
//# sourceMappingURL=PriceCache.service.d.ts.map