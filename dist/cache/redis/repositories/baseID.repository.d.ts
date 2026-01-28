/**
 * Base Cache Repository
 * يوفر عمليات CRUD أساسية مع prefix للمفاتيح
 */
declare class BaseIDCache<T = unknown> {
    private readonly byIdPrefix;
    constructor(byIdPrefix: string);
    /**
     * الحصول على المفتاح الكامل
     */
    private getKey;
    /**
     * تخزين قيمة (بدون انتظار)
     * @param id - المعرف
     * @param data - البيانات
     * @param ttl - مدة الحياة بالثواني
     */
    set(id: string | number, data: T, ttl?: number): void;
    /**
     * تخزين قيمة مع انتظار النتيجة
     * @param id - المعرف
     * @param data - البيانات
     * @param ttl - مدة الحياة بالثواني
     */
    setAsync(id: string | number, data: T, ttl?: number): Promise<string | null>;
    /**
     * الحصول على قيمة
     * @param id - المعرف
     */
    get(id: string | number): Promise<T | null>;
    /**
     * حذف قيمة (بدون انتظار)
     * @param id - المعرف
     */
    delete(id: string | number): void;
    /**
     * حذف قيمة مع انتظار النتيجة
     * @param id - المعرف
     */
    deleteAsync(id: string | number): Promise<number>;
    /**
     * التحقق من وجود قيمة
     * @param id - المعرف
     */
    exists(id: string | number): Promise<boolean>;
    /**
     * الحصول على قيمة أو تنفيذ callback إذا لم تكن موجودة
     * @param id - المعرف
     * @param fetchFn - دالة لجلب البيانات إذا لم تكن في Cache
     * @param ttl - مدة الحياة بالثواني
     */
    getOrSet(id: string | number, fetchFn: () => Promise<T | null>, ttl?: number): Promise<T | null>;
}
export default BaseIDCache;
export { BaseIDCache };
//# sourceMappingURL=baseID.repository.d.ts.map