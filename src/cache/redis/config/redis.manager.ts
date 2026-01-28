import RedisQueueBatchManager from './redis.config';
import type Redis from 'ioredis';

/**
 * التحقق من توفر Redis
 */
const isRedisAvailable = process.env.REDIS_AVAILABLE !== 'false';
console.log(`🔧 Redis Available: ${isRedisAvailable}`);

/**
 * In-Memory Map كبديل عند عدم توفر Redis
 */
interface CacheEntry<T = unknown> {
  value: T;
  expiresAt: number;
}
const memoryCache = new Map<string, CacheEntry>();

/**
 * تنظيف المفاتيح المنتهية الصلاحية بشكل دوري
 */
let cleanupInterval: NodeJS.Timeout | null = null;
if (!isRedisAvailable) {
  cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of memoryCache) {
      if (entry.expiresAt <= now) {
        memoryCache.delete(key);
      }
    }
  }, 60_000); // كل دقيقة
  console.log('⚠️ Redis غير متاح، استخدام Memory Cache كبديل');
}

/**
 * إنشاء مدير Redis مع الإعدادات الافتراضية
 */
let queueManager: RedisQueueBatchManager | null = null;
let redisClient: Redis | null = null;

if (isRedisAvailable) {
  queueManager = new RedisQueueBatchManager({
    batchInterval: 500, // 500ms for SET/DEL
    getBatchInterval: 25, // 25ms for GET
    maxBatchSize: 100_000,
    getMaxBatchSize: 20_000,
    enableMetrics: true,
  });

  /**
   * Redis Client للعمليات المباشرة
   */
  redisClient = queueManager.getRedisClient();

  // مراقبة الأحداث
  queueManager.on('batchProcessed', (data) => {
    if (data.operations > 100) {
      console.log(`📊 Batch processed: ${data.operations} operations in ${data.processingTime.toFixed(2)}ms`);
    }
  });

  queueManager.on('error', (error) => {
    console.error('❌ Redis Queue Manager Error:', error.message);
  });
}

/**
 * تخزين قيمة في Cache
 * @param key - المفتاح
 * @param value - القيمة (string, number, object)
 * @param ttl - مدة الحياة بالثواني (افتراضي: 3600)
 */
function cacheSet<T>(key: string, value: T, ttl: number = 3600): void {
  if (!isRedisAvailable) {
    const expiresAt = Date.now() + ttl * 1000;
    memoryCache.set(key, { value, expiresAt });
    return;
  }
  queueManager!.queueSet(key, value, ttl);
}

/**
 * تخزين قيمة في Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @param value - القيمة
 * @param ttl - مدة الحياة بالثواني
 * @returns Promise<string>
 */
async function cacheSetAsync<T>(key: string, value: T, ttl: number = 3600): Promise<string> {
  if (!isRedisAvailable) {
    const expiresAt = Date.now() + ttl * 1000;
    memoryCache.set(key, { value, expiresAt });
    return 'OK';
  }
  return queueManager!.queueSet(key, value, ttl);
}

/**
 * حذف قيمة من Cache
 * @param key - المفتاح
 */
function cacheDelete(key: string): void {
  if (!isRedisAvailable) {
    memoryCache.delete(key);
    return;
  }
  queueManager!.queueDel(key);
}

/**
 * حذف قيمة من Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @returns Promise<number>
 */
async function cacheDeleteAsync(key: string): Promise<number> {
  if (!isRedisAvailable) {
    const existed = memoryCache.has(key);
    memoryCache.delete(key);
    return existed ? 1 : 0;
  }
  return queueManager!.queueDel(key);
}

/**
 * الحصول على قيمة من Cache
 * @param key - المفتاح
 * @returns Promise<T | null>
 */
async function cacheGet<T = unknown>(key: string): Promise<T | null> {
  if (!isRedisAvailable) {
    const entry = memoryCache.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      memoryCache.delete(key);
      return null;
    }
    return entry.value as T;
  }
  return queueManager!.queueGet<T>(key);
}

/**
 * الحصول على إحصائيات Cache
 */
function getCacheMetrics() {
  if (!isRedisAvailable) {
    return {
      type: 'memory',
      size: memoryCache.size,
      keys: Array.from(memoryCache.keys()),
    };
  }
  return queueManager!.getMetrics();
}

/**
 * إغلاق اتصال Redis
 */
async function shutdownCache(): Promise<void> {
  if (!isRedisAvailable) {
    if (cleanupInterval) {
      clearInterval(cleanupInterval);
      cleanupInterval = null;
    }
    memoryCache.clear();
    return;
  }
  await queueManager!.shutdown();
}

export {
  cacheSet,
  cacheSetAsync,
  cacheDelete,
  cacheDeleteAsync,
  cacheGet,
  getCacheMetrics,
  shutdownCache,
  redisClient,
  queueManager,
};

export default {
  cacheSet,
  cacheSetAsync,
  cacheDelete,
  cacheDeleteAsync,
  cacheGet,
  getCacheMetrics,
  shutdownCache,
  redisClient,
};
