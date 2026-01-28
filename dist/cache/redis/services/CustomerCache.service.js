"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CUSTOMER_TTL = exports.CUSTOMER_BY_ID_PREFIX = exports.CustomerCacheService = void 0;
const baseID_repository_1 = __importDefault(require("../repositories/baseID.repository"));
/**
 * خدمة Cache للعملاء
 * تُستخدم لتقليل طلبات Stripe API
 */
const CUSTOMER_BY_ID_PREFIX = 'stripe:customer:id:';
exports.CUSTOMER_BY_ID_PREFIX = CUSTOMER_BY_ID_PREFIX;
const CUSTOMER_BY_EMAIL_PREFIX = 'stripe:customer:email:';
const CUSTOMER_TTL = 15 * 60; // 15 دقيقة
exports.CUSTOMER_TTL = CUSTOMER_TTL;
const customerByIdCache = new baseID_repository_1.default(CUSTOMER_BY_ID_PREFIX);
const customerByEmailCache = new baseID_repository_1.default(CUSTOMER_BY_EMAIL_PREFIX);
class CustomerCacheService {
    /**
     * تخزين بيانات العميل
     */
    static set(customer, ttl = CUSTOMER_TTL) {
        const data = {
            ...customer,
            cachedAt: Date.now(),
        };
        // تخزين بواسطة ID
        customerByIdCache.set(customer.id, data, ttl);
        // تخزين mapping بين Email و ID
        if (customer.email) {
            customerByEmailCache.set(customer.email, customer.id, ttl);
        }
    }
    /**
     * تخزين مع انتظار النتيجة
     */
    static async setAsync(customer, ttl = CUSTOMER_TTL) {
        const data = {
            ...customer,
            cachedAt: Date.now(),
        };
        await customerByIdCache.setAsync(customer.id, data, ttl);
        if (customer.email) {
            await customerByEmailCache.setAsync(customer.email, customer.id, ttl);
        }
    }
    /**
     * الحصول على عميل بواسطة ID
     */
    static async getById(customerId) {
        return customerByIdCache.get(customerId);
    }
    /**
     * الحصول على عميل بواسطة Email
     */
    static async getByEmail(email) {
        const customerId = await customerByEmailCache.get(email);
        if (!customerId) {
            return null;
        }
        return this.getById(customerId);
    }
    /**
     * حذف عميل من Cache
     */
    static async delete(customerId) {
        const customer = await this.getById(customerId);
        customerByIdCache.delete(customerId);
        if (customer?.email) {
            customerByEmailCache.delete(customer.email);
        }
    }
    /**
     * الحصول على عميل أو جلبه من Stripe
     */
    static async getOrFetch(customerId, fetchFn, ttl = CUSTOMER_TTL) {
        return customerByIdCache.getOrSet(customerId, fetchFn, ttl);
    }
}
exports.CustomerCacheService = CustomerCacheService;
exports.default = CustomerCacheService;
//# sourceMappingURL=CustomerCache.service.js.map