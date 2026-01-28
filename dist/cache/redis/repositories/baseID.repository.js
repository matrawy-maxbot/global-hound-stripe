"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseIDCache = void 0;
const redis_manager_1 = require("../config/redis.manager");
/**
 * Base Cache Repository
 * يوفر عمليات CRUD أساسية مع prefix للمفاتيح
 */
class BaseIDCache {
    constructor(byIdPrefix) {
        this.byIdPrefix = byIdPrefix;
    }
    /**
     * الحصول على المفتاح الكامل
     */
    getKey(id) {
        return `${this.byIdPrefix}${String(id)}`;
    }
    /**
     * تخزين قيمة (بدون انتظار)
     * @param id - المعرف
     * @param data - البيانات
     * @param ttl - مدة الحياة بالثواني
     */
    set(id, data, ttl = 3600) {
        if (data === null || data === undefined)
            return;
        (0, redis_manager_1.cacheSet)(this.getKey(id), data, ttl);
    }
    /**
     * تخزين قيمة مع انتظار النتيجة
     * @param id - المعرف
     * @param data - البيانات
     * @param ttl - مدة الحياة بالثواني
     */
    async setAsync(id, data, ttl = 3600) {
        if (data === null || data === undefined)
            return null;
        return (0, redis_manager_1.cacheSetAsync)(this.getKey(id), data, ttl);
    }
    /**
     * الحصول على قيمة
     * @param id - المعرف
     */
    async get(id) {
        return (0, redis_manager_1.cacheGet)(this.getKey(id));
    }
    /**
     * حذف قيمة (بدون انتظار)
     * @param id - المعرف
     */
    delete(id) {
        (0, redis_manager_1.cacheDelete)(this.getKey(id));
    }
    /**
     * حذف قيمة مع انتظار النتيجة
     * @param id - المعرف
     */
    async deleteAsync(id) {
        return (0, redis_manager_1.cacheDeleteAsync)(this.getKey(id));
    }
    /**
     * التحقق من وجود قيمة
     * @param id - المعرف
     */
    async exists(id) {
        const value = await this.get(id);
        return value !== null;
    }
    /**
     * الحصول على قيمة أو تنفيذ callback إذا لم تكن موجودة
     * @param id - المعرف
     * @param fetchFn - دالة لجلب البيانات إذا لم تكن في Cache
     * @param ttl - مدة الحياة بالثواني
     */
    async getOrSet(id, fetchFn, ttl = 3600) {
        const cached = await this.get(id);
        if (cached !== null) {
            return cached;
        }
        const data = await fetchFn();
        if (data !== null && data !== undefined) {
            this.set(id, data, ttl);
        }
        return data;
    }
}
exports.BaseIDCache = BaseIDCache;
exports.default = BaseIDCache;
//# sourceMappingURL=baseID.repository.js.map