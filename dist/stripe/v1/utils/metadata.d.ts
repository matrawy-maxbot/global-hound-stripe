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
export declare function createBaseMetadata(source?: string): BaseMetadata;
/**
 * دمج metadata
 */
export declare function mergeMetadata<T extends BaseMetadata>(base: T, additional?: Partial<T>): T;
/**
 * إنشاء metadata للعميل
 */
export declare function createCustomerMetadata(userId: string, additionalData?: Partial<CustomerMetadata>): CustomerMetadata;
/**
 * إنشاء metadata للاشتراك
 */
export declare function createSubscriptionMetadata(planName: string, additionalData?: Partial<SubscriptionMetadata>): SubscriptionMetadata;
/**
 * إنشاء metadata للدفع
 */
export declare function createPaymentIntentMetadata(orderId: string, additionalData?: Partial<PaymentIntentMetadata>): PaymentIntentMetadata;
/**
 * تنظيف metadata (إزالة القيم الفارغة)
 */
export declare function cleanMetadata<T extends Record<string, any>>(metadata: T): Partial<T>;
/**
 * التحقق من metadata (Stripe يحدد 50 مفتاح و 500 حرف لكل قيمة)
 */
export declare function validateMetadata(metadata: Record<string, any>): void;
/**
 * تحويل metadata إلى نص JSON
 */
export declare function serializeMetadata(metadata: Record<string, any>): string;
/**
 * تحويل نص JSON إلى metadata
 */
export declare function deserializeMetadata<T = Record<string, any>>(jsonString: string): T;
/**
 * تحديث metadata موجود
 */
export declare function updateMetadata<T extends Record<string, any>>(existing: T, updates: Partial<T>): T;
/**
 * استخراج قيمة محددة من metadata
 */
export declare function getMetadataValue<T = string>(metadata: Record<string, any>, key: string, defaultValue?: T): T | undefined;
/**
 * إضافة tags إلى metadata
 */
export declare function addTags(metadata: Record<string, any>, tags: string[]): Record<string, any>;
/**
 * استخراج tags من metadata
 */
export declare function extractTags(metadata: Record<string, any>): string[];
/**
 * إنشاء metadata مع التحقق
 */
export declare function createValidatedMetadata<T extends Record<string, any>>(metadata: T): T;
declare const _default: {
    createBaseMetadata: typeof createBaseMetadata;
    mergeMetadata: typeof mergeMetadata;
    createCustomerMetadata: typeof createCustomerMetadata;
    createSubscriptionMetadata: typeof createSubscriptionMetadata;
    createPaymentIntentMetadata: typeof createPaymentIntentMetadata;
    cleanMetadata: typeof cleanMetadata;
    validateMetadata: typeof validateMetadata;
    serializeMetadata: typeof serializeMetadata;
    deserializeMetadata: typeof deserializeMetadata;
    updateMetadata: typeof updateMetadata;
    getMetadataValue: typeof getMetadataValue;
    addTags: typeof addTags;
    extractTags: typeof extractTags;
    createValidatedMetadata: typeof createValidatedMetadata;
};
export default _default;
//# sourceMappingURL=metadata.d.ts.map