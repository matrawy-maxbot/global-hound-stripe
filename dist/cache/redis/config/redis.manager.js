"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.queueManager = exports.redisClient = void 0;
exports.cacheSet = cacheSet;
exports.cacheSetAsync = cacheSetAsync;
exports.cacheDelete = cacheDelete;
exports.cacheDeleteAsync = cacheDeleteAsync;
exports.cacheGet = cacheGet;
exports.getCacheMetrics = getCacheMetrics;
exports.shutdownCache = shutdownCache;
const redis_config_1 = __importDefault(require("./redis.config"));
/**
 * إنشاء مدير Redis مع الإعدادات الافتراضية
 */
const queueManager = new redis_config_1.default({
    batchInterval: 500, // 500ms for SET/DEL
    getBatchInterval: 25, // 25ms for GET
    maxBatchSize: 100000,
    getMaxBatchSize: 20000,
    enableMetrics: true,
});
exports.queueManager = queueManager;
/**
 * Redis Client للعمليات المباشرة
 */
const redisClient = queueManager.getRedisClient();
exports.redisClient = redisClient;
// مراقبة الأحداث
queueManager.on('batchProcessed', (data) => {
    if (data.operations > 100) {
        console.log(`📊 Batch processed: ${data.operations} operations in ${data.processingTime.toFixed(2)}ms`);
    }
});
queueManager.on('error', (error) => {
    console.error('❌ Redis Queue Manager Error:', error.message);
});
/**
 * تخزين قيمة في Cache
 * @param key - المفتاح
 * @param value - القيمة (string, number, object)
 * @param ttl - مدة الحياة بالثواني (افتراضي: 3600)
 */
function cacheSet(key, value, ttl = 3600) {
    queueManager.queueSet(key, value, ttl);
}
/**
 * تخزين قيمة في Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @param value - القيمة
 * @param ttl - مدة الحياة بالثواني
 * @returns Promise<string>
 */
async function cacheSetAsync(key, value, ttl = 3600) {
    return queueManager.queueSet(key, value, ttl);
}
/**
 * حذف قيمة من Cache
 * @param key - المفتاح
 */
function cacheDelete(key) {
    queueManager.queueDel(key);
}
/**
 * حذف قيمة من Cache مع انتظار النتيجة
 * @param key - المفتاح
 * @returns Promise<number>
 */
async function cacheDeleteAsync(key) {
    return queueManager.queueDel(key);
}
/**
 * الحصول على قيمة من Cache
 * @param key - المفتاح
 * @returns Promise<T | null>
 */
async function cacheGet(key) {
    return queueManager.queueGet(key);
}
/**
 * الحصول على إحصائيات Cache
 */
function getCacheMetrics() {
    return queueManager.getMetrics();
}
/**
 * إغلاق اتصال Redis
 */
async function shutdownCache() {
    await queueManager.shutdown();
}
exports.default = {
    cacheSet,
    cacheSetAsync,
    cacheDelete,
    cacheDeleteAsync,
    cacheGet,
    getCacheMetrics,
    shutdownCache,
    redisClient,
};
//# sourceMappingURL=redis.manager.js.map