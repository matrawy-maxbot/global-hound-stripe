/**
 * بيانات العميل المخزنة
 */
interface CustomerCacheData {
    id: string;
    email: string;
    name?: string;
    metadata?: Record<string, string>;
    cachedAt: number;
}
/**
 * خدمة Cache للعملاء
 * تُستخدم لتقليل طلبات Stripe API
 */
declare const CUSTOMER_BY_ID_PREFIX = "stripe:customer:id:";
declare const CUSTOMER_TTL: number;
declare class CustomerCacheService {
    /**
     * تخزين بيانات العميل
     */
    static set(customer: CustomerCacheData, ttl?: number): void;
    /**
     * تخزين مع انتظار النتيجة
     */
    static setAsync(customer: CustomerCacheData, ttl?: number): Promise<void>;
    /**
     * الحصول على عميل بواسطة ID
     */
    static getById(customerId: string): Promise<CustomerCacheData | null>;
    /**
     * الحصول على عميل بواسطة Email
     */
    static getByEmail(email: string): Promise<CustomerCacheData | null>;
    /**
     * حذف عميل من Cache
     */
    static delete(customerId: string): Promise<void>;
    /**
     * الحصول على عميل أو جلبه من Stripe
     */
    static getOrFetch(customerId: string, fetchFn: () => Promise<CustomerCacheData | null>, ttl?: number): Promise<CustomerCacheData | null>;
}
export default CustomerCacheService;
export { CustomerCacheService, CustomerCacheData, CUSTOMER_BY_ID_PREFIX, CUSTOMER_TTL };
//# sourceMappingURL=CustomerCache.service.d.ts.map