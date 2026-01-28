"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBaseMetadata = createBaseMetadata;
exports.mergeMetadata = mergeMetadata;
exports.createCustomerMetadata = createCustomerMetadata;
exports.createSubscriptionMetadata = createSubscriptionMetadata;
exports.createPaymentIntentMetadata = createPaymentIntentMetadata;
exports.cleanMetadata = cleanMetadata;
exports.validateMetadata = validateMetadata;
exports.serializeMetadata = serializeMetadata;
exports.deserializeMetadata = deserializeMetadata;
exports.updateMetadata = updateMetadata;
exports.getMetadataValue = getMetadataValue;
exports.addTags = addTags;
exports.extractTags = extractTags;
exports.createValidatedMetadata = createValidatedMetadata;
/**
 * إنشاء metadata أساسي
 */
function createBaseMetadata(source = 'web') {
    return {
        source,
        environment: process.env.NODE_ENV || 'development',
        created_at: new Date().toISOString(),
    };
}
/**
 * دمج metadata
 */
function mergeMetadata(base, additional) {
    return {
        ...base,
        ...additional,
        updated_at: new Date().toISOString(),
    };
}
/**
 * إنشاء metadata للعميل
 */
function createCustomerMetadata(userId, additionalData) {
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
function createSubscriptionMetadata(planName, additionalData) {
    return {
        ...createBaseMetadata(),
        plan_name: planName,
        ...additionalData,
    };
}
/**
 * إنشاء metadata للدفع
 */
function createPaymentIntentMetadata(orderId, additionalData) {
    return {
        ...createBaseMetadata(),
        order_id: orderId,
        ...additionalData,
    };
}
/**
 * تنظيف metadata (إزالة القيم الفارغة)
 */
function cleanMetadata(metadata) {
    const cleaned = {};
    for (const [key, value] of Object.entries(metadata)) {
        if (value !== null && value !== undefined && value !== '') {
            cleaned[key] = value;
        }
    }
    return cleaned;
}
/**
 * التحقق من metadata (Stripe يحدد 50 مفتاح و 500 حرف لكل قيمة)
 */
function validateMetadata(metadata) {
    const keys = Object.keys(metadata);
    // التحقق من عدد المفاتيح
    if (keys.length > 50) {
        throw new Error('Metadata cannot have more than 50 keys');
    }
    // التحقق من طول القيم
    for (const [key, value] of Object.entries(metadata)) {
        if (typeof value === 'string' && value.length > 500) {
            throw new Error(`Metadata value for key "${key}" exceeds 500 characters limit`);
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
function serializeMetadata(metadata) {
    return JSON.stringify(cleanMetadata(metadata));
}
/**
 * تحويل نص JSON إلى metadata
 */
function deserializeMetadata(jsonString) {
    try {
        return JSON.parse(jsonString);
    }
    catch (error) {
        console.error('Failed to deserialize metadata:', error);
        return {};
    }
}
/**
 * تحديث metadata موجود
 */
function updateMetadata(existing, updates) {
    const merged = {
        ...existing,
        ...updates,
        updated_at: new Date().toISOString(),
    };
    return cleanMetadata(merged);
}
/**
 * استخراج قيمة محددة من metadata
 */
function getMetadataValue(metadata, key, defaultValue) {
    return metadata[key] ?? defaultValue;
}
/**
 * إضافة tags إلى metadata
 */
function addTags(metadata, tags) {
    return {
        ...metadata,
        tags: tags.join(','),
    };
}
/**
 * استخراج tags من metadata
 */
function extractTags(metadata) {
    const tagsString = metadata.tags;
    if (!tagsString || typeof tagsString !== 'string') {
        return [];
    }
    return tagsString.split(',').filter(Boolean);
}
/**
 * إنشاء metadata مع التحقق
 */
function createValidatedMetadata(metadata) {
    const cleaned = cleanMetadata(metadata);
    validateMetadata(cleaned);
    return cleaned;
}
exports.default = {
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
//# sourceMappingURL=metadata.js.map