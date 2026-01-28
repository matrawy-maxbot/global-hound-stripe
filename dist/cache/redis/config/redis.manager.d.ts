import RedisQueueBatchManager from './redis.config';
import type Redis from 'ioredis';
/**
 * إنشاء مدير Redis مع الإعدادات الافتراضية
 */
declare const queueManager: RedisQueueBatchManager;
/**
 * Redis Client للعمليات المباشرة
 */
declare const redisClient: Redis;
/**
 * تخزين قيمة في Cache
 * @param key - المفتاح
 * @param value - القيمة (string, number, object)
 * @param ttl - مدة الحياة بالثواني (افتراضي: 3600)
 */
declare function cacheSet<T>(key: string, value: T, ttl?: number): void;
/**
 * تخزين قيمة في Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @param value - القيمة
 * @param ttl - مدة الحياة بالثواني
 * @returns Promise<string>
 */
declare function cacheSetAsync<T>(key: string, value: T, ttl?: number): Promise<string>;
/**
 * حذف قيمة من Cache
 * @param key - المفتاح
 */
declare function cacheDelete(key: string): void;
/**
 * حذف قيمة من Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @returns Promise<number>
 */
declare function cacheDeleteAsync(key: string): Promise<number>;
/**
 * الحصول على قيمة من Cache
 * @param key - المفتاح
 * @returns Promise<T | null>
 */
declare function cacheGet<T = unknown>(key: string): Promise<T | null>;
/**
 * الحصول على إحصائيات Cache
 */
declare function getCacheMetrics(): import("./redis.config").QueueMetrics & {
    queueSizes: {
        setQueue: number;
        getQueue: number;
        delQueue: number;
    };
    averageProcessingTime: number;
    operationsPerSecond: {
        set: number;
        get: number;
        del: number;
    };
};
/**
 * إغلاق اتصال Redis
 */
declare function shutdownCache(): Promise<void>;
export { cacheSet, cacheSetAsync, cacheDelete, cacheDeleteAsync, cacheGet, getCacheMetrics, shutdownCache, redisClient, queueManager, };
declare const _default: {
    cacheSet: typeof cacheSet;
    cacheSetAsync: typeof cacheSetAsync;
    cacheDelete: typeof cacheDelete;
    cacheDeleteAsync: typeof cacheDeleteAsync;
    cacheGet: typeof cacheGet;
    getCacheMetrics: typeof getCacheMetrics;
    shutdownCache: typeof shutdownCache;
    redisClient: Redis;
};
export default _default;
//# sourceMappingURL=redis.manager.d.ts.map