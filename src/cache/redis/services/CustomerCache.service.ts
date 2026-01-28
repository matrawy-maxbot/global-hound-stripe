import BaseIDCache from '../repositories/baseID.repository';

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
const CUSTOMER_BY_ID_PREFIX = 'stripe:customer:id:';
const CUSTOMER_BY_EMAIL_PREFIX = 'stripe:customer:email:';
const CUSTOMER_TTL = 15 * 60; // 15 دقيقة

const customerByIdCache = new BaseIDCache<CustomerCacheData>(CUSTOMER_BY_ID_PREFIX);
const customerByEmailCache = new BaseIDCache<string>(CUSTOMER_BY_EMAIL_PREFIX);

class CustomerCacheService {
  /**
   * تخزين بيانات العميل
   */
  static set(customer: CustomerCacheData, ttl: number = CUSTOMER_TTL): void {
    const data: CustomerCacheData = {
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
  static async setAsync(customer: CustomerCacheData, ttl: number = CUSTOMER_TTL): Promise<void> {
    const data: CustomerCacheData = {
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
  static async getById(customerId: string): Promise<CustomerCacheData | null> {
    return customerByIdCache.get(customerId);
  }

  /**
   * الحصول على عميل بواسطة Email
   */
  static async getByEmail(email: string): Promise<CustomerCacheData | null> {
    const customerId = await customerByEmailCache.get(email);
    
    if (!customerId) {
      return null;
    }

    return this.getById(customerId);
  }

  /**
   * حذف عميل من Cache
   */
  static async delete(customerId: string): Promise<void> {
    const customer = await this.getById(customerId);
    
    customerByIdCache.delete(customerId);

    if (customer?.email) {
      customerByEmailCache.delete(customer.email);
    }
  }

  /**
   * الحصول على عميل أو جلبه من Stripe
   */
  static async getOrFetch(
    customerId: string,
    fetchFn: () => Promise<CustomerCacheData | null>,
    ttl: number = CUSTOMER_TTL
  ): Promise<CustomerCacheData | null> {
    return customerByIdCache.getOrSet(customerId, fetchFn, ttl);
  }
}

export default CustomerCacheService;
export { CustomerCacheService, CustomerCacheData, CUSTOMER_BY_ID_PREFIX, CUSTOMER_TTL };
