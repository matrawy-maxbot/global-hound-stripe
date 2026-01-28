/**
 * أنواع Metadata الشائعة
 */
export interface BaseMetadata {
  source?: string;
  environment?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerMetadata extends BaseMetadata {
  user_id?: string;
  username?: string;
  registration_source?: string;
  account_type?: string;
}

export interface SubscriptionMetadata extends BaseMetadata {
  plan_name?: string;
  promotional_code?: string;
  referral_id?: string;
  upgrade_from?: string;
}

export interface PaymentIntentMetadata extends BaseMetadata {
  order_id?: string;
  product_ids?: string;
  cart_id?: string;
  campaign?: string;
}

/**
 * إنشاء metadata أساسي
 */
export function createBaseMetadata(source: string = 'web'): BaseMetadata {
  return {
    source,
    environment: process.env.NODE_ENV || 'development',
    created_at: new Date().toISOString(),
  };
}

/**
 * دمج metadata
 */
export function mergeMetadata<T extends BaseMetadata>(
  base: T,
  additional?: Partial<T>
): T {
  return {
    ...base,
    ...additional,
    updated_at: new Date().toISOString(),
  };
}

/**
 * إنشاء metadata للعميل
 */
export function createCustomerMetadata(
  userId: string,
  additionalData?: Partial<CustomerMetadata>
): CustomerMetadata {
  return {
    ...createBaseMetadata(),
    user_id: userId,
    registration_source: 'web',
    ...additionalData,
  };
}

/**
 * إنشاء metadata للاشتراك
 */
export function createSubscriptionMetadata(
  planName: string,
  additionalData?: Partial<SubscriptionMetadata>
): SubscriptionMetadata {
  return {
    ...createBaseMetadata(),
    plan_name: planName,
    ...additionalData,
  };
}

/**
 * إنشاء metadata للدفع
 */
export function createPaymentIntentMetadata(
  orderId: string,
  additionalData?: Partial<PaymentIntentMetadata>
): PaymentIntentMetadata {
  return {
    ...createBaseMetadata(),
    order_id: orderId,
    ...additionalData,
  };
}

/**
 * تنظيف metadata (إزالة القيم الفارغة)
 */
export function cleanMetadata<T extends Record<string, any>>(
  metadata: T
): Partial<T> {
  const cleaned: Partial<T> = {};

  for (const [key, value] of Object.entries(metadata)) {
    if (value !== null && value !== undefined && value !== '') {
      cleaned[key as keyof T] = value;
    }
  }

  return cleaned;
}

/**
 * التحقق من metadata (Stripe يحدد 50 مفتاح و 500 حرف لكل قيمة)
 */
export function validateMetadata(metadata: Record<string, any>): void {
  const keys = Object.keys(metadata);

  // التحقق من عدد المفاتيح
  if (keys.length > 50) {
    throw new Error('Metadata cannot have more than 50 keys');
  }

  // التحقق من طول القيم
  for (const [key, value] of Object.entries(metadata)) {
    if (typeof value === 'string' && value.length > 500) {
      throw new Error(
        `Metadata value for key "${key}" exceeds 500 characters limit`
      );
    }

    // التحقق من طول المفتاح
    if (key.length > 40) {
      throw new Error(`Metadata key "${key}" exceeds 40 characters limit`);
    }
  }
}

/**
 * تحويل metadata إلى نص JSON
 */
export function serializeMetadata(metadata: Record<string, any>): string {
  return JSON.stringify(cleanMetadata(metadata));
}

/**
 * تحويل نص JSON إلى metadata
 */
export function deserializeMetadata<T = Record<string, any>>(
  jsonString: string
): T {
  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error('Failed to deserialize metadata:', error);
    return {} as T;
  }
}

/**
 * تحديث metadata موجود
 */
export function updateMetadata<T extends Record<string, any>>(
  existing: T,
  updates: Partial<T>
): T {
  const merged = {
    ...existing,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  return cleanMetadata(merged) as unknown as T;
}

/**
 * استخراج قيمة محددة من metadata
 */
export function getMetadataValue<T = string>(
  metadata: Record<string, any>,
  key: string,
  defaultValue?: T
): T | undefined {
  return (metadata[key] as T) ?? defaultValue;
}

/**
 * إضافة tags إلى metadata
 */
export function addTags(
  metadata: Record<string, any>,
  tags: string[]
): Record<string, any> {
  return {
    ...metadata,
    tags: tags.join(','),
  };
}

/**
 * استخراج tags من metadata
 */
export function extractTags(metadata: Record<string, any>): string[] {
  const tagsString = metadata.tags;
  if (!tagsString || typeof tagsString !== 'string') {
    return [];
  }
  return tagsString.split(',').filter(Boolean);
}

/**
 * إنشاء metadata مع التحقق
 */
export function createValidatedMetadata<T extends Record<string, any>>(
  metadata: T
): T {
  const cleaned = cleanMetadata(metadata) as T;
  validateMetadata(cleaned);
  return cleaned;
}

export default {
  createBaseMetadata,
  mergeMetadata,
  createCustomerMetadata,
  createSubscriptionMetadata,
  createPaymentIntentMetadata,
  cleanMetadata,
  validateMetadata,
  serializeMetadata,
  deserializeMetadata,
  updateMetadata,
  getMetadataValue,
  addTags,
  extractTags,
  createValidatedMetadata,
};