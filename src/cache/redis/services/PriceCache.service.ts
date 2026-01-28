import BaseIDCache from '../repositories/baseID.repository';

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
const PRICE_BY_ID_PREFIX = 'stripe:price:id:';
const ACTIVE_PRICES_KEY = 'stripe:prices:active';
const PRICE_TTL = 60 * 60; // ساعة واحدة

const priceByIdCache = new BaseIDCache<PriceCacheData>(PRICE_BY_ID_PREFIX);
const activePricesCache = new BaseIDCache<PriceCacheData[]>('stripe:prices:');

class PriceCacheService {
  /**
   * تخزين بيانات السعر
   */
  static set(price: PriceCacheData, ttl: number = PRICE_TTL): void {
    const data: PriceCacheData = {
      ...price,
      cachedAt: Date.now(),
    };
    priceByIdCache.set(price.id, data, ttl);
  }

  /**
   * تخزين مع انتظار النتيجة
   */
  static async setAsync(price: PriceCacheData, ttl: number = PRICE_TTL): Promise<void> {
    const data: PriceCacheData = {
      ...price,
      cachedAt: Date.now(),
    };
    await priceByIdCache.setAsync(price.id, data, ttl);
  }

  /**
   * الحصول على سعر بواسطة ID
   */
  static async getById(priceId: string): Promise<PriceCacheData | null> {
    return priceByIdCache.get(priceId);
  }

  /**
   * تخزين قائمة الأسعار النشطة
   */
  static setActivePrices(prices: PriceCacheData[], ttl: number = PRICE_TTL): void {
    const data = prices.map((p) => ({ ...p, cachedAt: Date.now() }));
    activePricesCache.set('active', data, ttl);
  }

  /**
   * الحصول على الأسعار النشطة
   */
  static async getActivePrices(): Promise<PriceCacheData[] | null> {
    return activePricesCache.get('active');
  }

  /**
   * حذف سعر من Cache
   */
  static delete(priceId: string): void {
    priceByIdCache.delete(priceId);
  }

  /**
   * إبطال جميع Caches للأسعار
   */
  static invalidateAll(): void {
    activePricesCache.delete('active');
  }

  /**
   * الحصول على سعر أو جلبه من Stripe
   */
  static async getOrFetch(
    priceId: string,
    fetchFn: () => Promise<PriceCacheData | null>,
    ttl: number = PRICE_TTL
  ): Promise<PriceCacheData | null> {
    return priceByIdCache.getOrSet(priceId, fetchFn, ttl);
  }

  /**
   * الحصول على الأسعار النشطة أو جلبها
   */
  static async getActivePricesOrFetch(
    fetchFn: () => Promise<PriceCacheData[]>,
    ttl: number = PRICE_TTL
  ): Promise<PriceCacheData[]> {
    const cached = await this.getActivePrices();
    
    if (cached && cached.length > 0) {
      return cached;
    }

    const prices = await fetchFn();
    this.setActivePrices(prices, ttl);
    
    return prices;
  }
}

export default PriceCacheService;
export { PriceCacheService, PriceCacheData, PRICE_BY_ID_PREFIX, PRICE_TTL };
