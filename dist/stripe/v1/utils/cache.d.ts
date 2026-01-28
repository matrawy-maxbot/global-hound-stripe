/**
 * نظام Cache متقدم
 * يدعم TTL و LRU وتنظيف تلقائي
 */
export interface CacheOptions {
    ttl?: number;
    maxSize?: number;
    cleanupInterval?: number;
}
export interface CacheEntry<T> {
    value: T;
    expiresAt: number;
    lastAccessed: number;
    hits: number;
}
export interface CacheStats {
    size: number;
    hits: number;
    misses: number;
    hitRate: number;
}
/**
 * Cache Class مع دعم TTL و LRU
 */
declare class Cache<T = any> {
    private cache;
    private readonly ttl;
    private readonly maxSize;
    private readonly cleanupInterval;
    private cleanupTimer;
    private hits;
    private misses;
    constructor(options?: CacheOptions);
    /**
     * بدء التنظيف التلقائي
     */
    private startCleanup;
    /**
     * إيقاف التنظيف التلقائي
     */
    stopCleanup(): void;
    /**
     * تنظيف العناصر المنتهية الصلاحية
     */
    cleanup(): number;
    /**
     * تطبيق سياسة LRU عند الوصول للحد الأقصى
     */
    private evictLRU;
    /**
     * حفظ قيمة في الـ cache
     */
    set(key: string, value: T, ttl?: number): void;
    /**
     * الحصول على قيمة من الـ cache
     */
    get(key: string): T | undefined;
    /**
     * التحقق من وجود مفتاح
     */
    has(key: string): boolean;
    /**
     * حذف قيمة من الـ cache
     */
    delete(key: string): boolean;
    /**
     * مسح الـ cache بالكامل
     */
    clear(): void;
    /**
     * الحصول على حجم الـ cache
     */
    get size(): number;
    /**
     * الحصول على إحصائيات الـ cache
     */
    getStats(): CacheStats;
    /**
     * الحصول على قيمة أو حسابها وتخزينها
     */
    getOrSet(key: string, factory: () => Promise<T>, ttl?: number): Promise<T>;
    /**
     * الحصول على جميع المفاتيح
     */
    keys(): string[];
    /**
     * الحصول على جميع القيم
     */
    values(): T[];
    /**
     * تحديث TTL لمفتاح موجود
     */
    touch(key: string, ttl?: number): boolean;
}
export declare const priceCache: Cache<any>;
export declare const customerCache: Cache<any>;
export declare const subscriptionCache: Cache<any>;
export declare const balanceCache: Cache<any>;
/**
 * Decorator للـ caching (للاستخدام مع methods)
 */
export declare function Cached(cache: Cache, ttl?: number): (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
/**
 * مسح جميع الـ caches
 */
export declare function clearAllCaches(): void;
/**
 * الحصول على إحصائيات جميع الـ caches
 */
export declare function getAllCacheStats(): Record<string, CacheStats>;
export { Cache };
declare const _default: {
    Cache: typeof Cache;
    priceCache: Cache<any>;
    customerCache: Cache<any>;
    subscriptionCache: Cache<any>;
    balanceCache: Cache<any>;
    Cached: typeof Cached;
    clearAllCaches: typeof clearAllCaches;
    getAllCacheStats: typeof getAllCacheStats;
};
export default _default;
//# sourceMappingURL=cache.d.ts.map