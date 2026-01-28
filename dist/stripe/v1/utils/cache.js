"use strict";
/**
 * نظام Cache متقدم
 * يدعم TTL و LRU وتنظيف تلقائي
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cache = exports.balanceCache = exports.subscriptionCache = exports.customerCache = exports.priceCache = void 0;
exports.Cached = Cached;
exports.clearAllCaches = clearAllCaches;
exports.getAllCacheStats = getAllCacheStats;
/**
 * Cache Class مع دعم TTL و LRU
 */
class Cache {
    constructor(options = {}) {
        this.cache = new Map();
        this.cleanupTimer = null;
        this.hits = 0;
        this.misses = 0;
        this.ttl = options.ttl ?? 5 * 60 * 1000; // 5 دقائق افتراضياً
        this.maxSize = options.maxSize ?? 1000;
        this.cleanupInterval = options.cleanupInterval ?? 60 * 1000; // دقيقة واحدة
        this.startCleanup();
    }
    /**
     * بدء التنظيف التلقائي
     */
    startCleanup() {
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
    stopCleanup() {
        if (this.cleanupTimer) {
            clearInterval(this.cleanupTimer);
            this.cleanupTimer = null;
        }
    }
    /**
     * تنظيف العناصر المنتهية الصلاحية
     */
    cleanup() {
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
    evictLRU() {
        if (this.cache.size < this.maxSize) {
            return;
        }
        let oldestKey = null;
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
    set(key, value, ttl) {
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
    get(key) {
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
    has(key) {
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
    delete(key) {
        return this.cache.delete(key);
    }
    /**
     * مسح الـ cache بالكامل
     */
    clear() {
        this.cache.clear();
        this.hits = 0;
        this.misses = 0;
    }
    /**
     * الحصول على حجم الـ cache
     */
    get size() {
        return this.cache.size;
    }
    /**
     * الحصول على إحصائيات الـ cache
     */
    getStats() {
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
    async getOrSet(key, factory, ttl) {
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
    keys() {
        return Array.from(this.cache.keys());
    }
    /**
     * الحصول على جميع القيم
     */
    values() {
        const result = [];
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
    touch(key, ttl) {
        const entry = this.cache.get(key);
        if (!entry) {
            return false;
        }
        entry.expiresAt = Date.now() + (ttl ?? this.ttl);
        entry.lastAccessed = Date.now();
        return true;
    }
}
exports.Cache = Cache;
// إنشاء caches افتراضية لكل خدمة
exports.priceCache = new Cache({
    ttl: 60 * 60 * 1000, // ساعة واحدة
    maxSize: 500,
});
exports.customerCache = new Cache({
    ttl: 5 * 60 * 1000, // 5 دقائق
    maxSize: 1000,
});
exports.subscriptionCache = new Cache({
    ttl: 2 * 60 * 1000, // دقيقتان
    maxSize: 500,
});
exports.balanceCache = new Cache({
    ttl: 30 * 1000, // 30 ثانية
    maxSize: 100,
});
/**
 * Decorator للـ caching (للاستخدام مع methods)
 */
function Cached(cache, ttl) {
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
            const key = `${propertyKey}:${JSON.stringify(args)}`;
            return cache.getOrSet(key, () => originalMethod.apply(this, args), ttl);
        };
        return descriptor;
    };
}
/**
 * مسح جميع الـ caches
 */
function clearAllCaches() {
    exports.priceCache.clear();
    exports.customerCache.clear();
    exports.subscriptionCache.clear();
    exports.balanceCache.clear();
}
/**
 * الحصول على إحصائيات جميع الـ caches
 */
function getAllCacheStats() {
    return {
        price: exports.priceCache.getStats(),
        customer: exports.customerCache.getStats(),
        subscription: exports.subscriptionCache.getStats(),
        balance: exports.balanceCache.getStats(),
    };
}
exports.default = {
    Cache,
    priceCache: exports.priceCache,
    customerCache: exports.customerCache,
    subscriptionCache: exports.subscriptionCache,
    balanceCache: exports.balanceCache,
    Cached,
    clearAllCaches,
    getAllCacheStats,
};
//# sourceMappingURL=cache.js.map