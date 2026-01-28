/**
 * نظام Cache متقدم
 * يدعم TTL و LRU وتنظيف تلقائي
 */

export interface CacheOptions {
  ttl?: number; // Time to live بالـ milliseconds
  maxSize?: number; // الحد الأقصى لعدد العناصر
  cleanupInterval?: number; // فترة التنظيف التلقائي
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
class Cache<T = any> {
  private cache: Map<string, CacheEntry<T>> = new Map();
  private readonly ttl: number;
  private readonly maxSize: number;
  private readonly cleanupInterval: number;
  private cleanupTimer: NodeJS.Timeout | null = null;
  private hits: number = 0;
  private misses: number = 0;

  constructor(options: CacheOptions = {}) {
    this.ttl = options.ttl ?? 5 * 60 * 1000; // 5 دقائق افتراضياً
    this.maxSize = options.maxSize ?? 1000;
    this.cleanupInterval = options.cleanupInterval ?? 60 * 1000; // دقيقة واحدة

    this.startCleanup();
  }

  /**
   * بدء التنظيف التلقائي
   */
  private startCleanup(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.cleanupInterval);

    // منع الـ interval من إبقاء العملية حية
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * إيقاف التنظيف التلقائي
   */
  stopCleanup(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  /**
   * تنظيف العناصر المنتهية الصلاحية
   */
  cleanup(): number {
    const now = Date.now();
    let removed = 0;

    this.cache.forEach((entry, key) => {
      if (entry.expiresAt <= now) {
        this.cache.delete(key);
        removed++;
      }
    });

    return removed;
  }

  /**
   * تطبيق سياسة LRU عند الوصول للحد الأقصى
   */
  private evictLRU(): void {
    if (this.cache.size < this.maxSize) {
      return;
    }

    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    this.cache.forEach((entry, key) => {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    });

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  /**
   * حفظ قيمة في الـ cache
   */
  set(key: string, value: T, ttl?: number): void {
    // إذا كان المفتاح موجود مسبقاً، لا نحتاج evict
    if (!this.cache.has(key)) {
      this.evictLRU();
    }

    const expiresAt = Date.now() + (ttl ?? this.ttl);

    this.cache.set(key, {
      value,
      expiresAt,
      lastAccessed: Date.now(),
      hits: 0,
    });
  }

  /**
   * الحصول على قيمة من الـ cache
   */
  get(key: string): T | undefined {
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return undefined;
    }

    // التحقق من انتهاء الصلاحية
    if (entry.expiresAt <= Date.now()) {
      this.cache.delete(key);
      this.misses++;
      return undefined;
    }

    // تحديث وقت الوصول الأخير
    entry.lastAccessed = Date.now();
    entry.hits++;
    this.hits++;

    return entry.value;
  }

  /**
   * التحقق من وجود مفتاح
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);

    if (!entry) {
      return false;
    }

    if (entry.expiresAt <= Date.now()) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * حذف قيمة من الـ cache
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * مسح الـ cache بالكامل
   */
  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * الحصول على حجم الـ cache
   */
  get size(): number {
    return this.cache.size;
  }

  /**
   * الحصول على إحصائيات الـ cache
   */
  getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? this.hits / total : 0,
    };
  }

  /**
   * الحصول على قيمة أو حسابها وتخزينها
   */
  async getOrSet(
    key: string,
    factory: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const existing = this.get(key);

    if (existing !== undefined) {
      return existing;
    }

    const value = await factory();
    this.set(key, value, ttl);

    return value;
  }

  /**
   * الحصول على جميع المفاتيح
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * الحصول على جميع القيم
   */
  values(): T[] {
    const result: T[] = [];
    const now = Date.now();

    this.cache.forEach((entry) => {
      if (entry.expiresAt > now) {
        result.push(entry.value);
      }
    });

    return result;
  }

  /**
   * تحديث TTL لمفتاح موجود
   */
  touch(key: string, ttl?: number): boolean {
    const entry = this.cache.get(key);

    if (!entry) {
      return false;
    }

    entry.expiresAt = Date.now() + (ttl ?? this.ttl);
    entry.lastAccessed = Date.now();

    return true;
  }
}

// إنشاء caches افتراضية لكل خدمة
export const priceCache = new Cache<any>({
  ttl: 60 * 60 * 1000, // ساعة واحدة
  maxSize: 500,
});

export const customerCache = new Cache<any>({
  ttl: 5 * 60 * 1000, // 5 دقائق
  maxSize: 1000,
});

export const subscriptionCache = new Cache<any>({
  ttl: 2 * 60 * 1000, // دقيقتان
  maxSize: 500,
});

export const balanceCache = new Cache<any>({
  ttl: 30 * 1000, // 30 ثانية
  maxSize: 100,
});

/**
 * Decorator للـ caching (للاستخدام مع methods)
 */
export function Cached(cache: Cache, ttl?: number) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const key = `${propertyKey}:${JSON.stringify(args)}`;
      
      return cache.getOrSet(
        key,
        () => originalMethod.apply(this, args),
        ttl
      );
    };

    return descriptor;
  };
}

/**
 * مسح جميع الـ caches
 */
export function clearAllCaches(): void {
  priceCache.clear();
  customerCache.clear();
  subscriptionCache.clear();
  balanceCache.clear();
}

/**
 * الحصول على إحصائيات جميع الـ caches
 */
export function getAllCacheStats(): Record<string, CacheStats> {
  return {
    price: priceCache.getStats(),
    customer: customerCache.getStats(),
    subscription: subscriptionCache.getStats(),
    balance: balanceCache.getStats(),
  };
}

export { Cache };

export default {
  Cache,
  priceCache,
  customerCache,
  subscriptionCache,
  balanceCache,
  Cached,
  clearAllCaches,
  getAllCacheStats,
};
