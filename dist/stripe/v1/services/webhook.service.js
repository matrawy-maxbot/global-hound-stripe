"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookService = exports.webhookService = void 0;
const stripe_client_1 = require("../stripe.client");
const config_1 = require("../config");
const error_handler_1 = require("../utils/error-handler");
const stripe_config_1 = require("../config/stripe.config");
const redis_1 = require("../../../cache/redis");
/**
 * خدمة إدارة Webhooks في Stripe
 * تتيح التحقق من الأحداث ومعالجتها
 * تستخدم Redis للتحقق من معالجة الأحداث (Idempotent Webhooks)
 */
class WebhookService {
    constructor() {
        this.handlers = {};
        this.useRedisCache = true; // استخدام Redis Cache
        // لا حاجة للتنظيف اليدوي - Redis يتولى TTL تلقائياً
    }
    /**
     * التحقق من توقيع Webhook
     */
    verifyWebhookSignature(payload, signature, webhookSecret) {
        try {
            const secret = webhookSecret || config_1.config.stripe.webhookSecret;
            if (!secret) {
                return {
                    valid: false,
                    error: 'Webhook secret is not configured',
                };
            }
            const event = stripe_client_1.stripe.webhooks.constructEvent(payload, signature, secret);
            return {
                valid: true,
                event,
            };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown verification error';
            console.error('❌ Webhook signature verification failed:', errorMessage);
            return {
                valid: false,
                error: errorMessage,
            };
        }
    }
    /**
     * التحقق من الحدث ومعالجته
     */
    async verifyAndProcessEvent(payload, signature, webhookSecret) {
        const verification = this.verifyWebhookSignature(payload, signature, webhookSecret);
        if (!verification.valid || !verification.event) {
            return {
                success: false,
                error: verification.error,
            };
        }
        const event = verification.event;
        // التحقق من عدم معالجة الحدث مسبقاً (باستخدام Redis)
        if (await this.isEventProcessed(event.id)) {
            console.log(`⏭️ Event already processed: ${event.id}`);
            return {
                success: true,
                eventId: event.id,
                eventType: event.type,
            };
        }
        // معالجة الحدث
        await this.processEvent(event);
        // تسجيل الحدث كمعالج (في Redis)
        await this.markEventAsProcessed(event.id, event.type);
        return {
            success: true,
            eventId: event.id,
            eventType: event.type,
        };
    }
    /**
     * تسجيل معالج لنوع حدث معين
     */
    registerHandler(eventType, handler) {
        if (!this.handlers[eventType]) {
            this.handlers[eventType] = [];
        }
        this.handlers[eventType].push(handler);
        console.log(`📝 Registered webhook handler for: ${eventType}`);
    }
    /**
     * إزالة معالج لنوع حدث معين
     */
    removeHandler(eventType, handler) {
        if (this.handlers[eventType]) {
            this.handlers[eventType] = this.handlers[eventType].filter((h) => h !== handler);
        }
    }
    /**
     * إزالة جميع المعالجات لنوع حدث معين
     */
    removeAllHandlers(eventType) {
        delete this.handlers[eventType];
    }
    /**
     * معالجة حدث Webhook
     */
    async processEvent(event) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            console.log(`🔔 Processing webhook event: ${event.type} (${event.id})`);
            const handlers = this.handlers[event.type] || [];
            if (handlers.length === 0) {
                console.log(`⚠️ No handlers registered for event type: ${event.type}`);
                return;
            }
            // تشغيل جميع المعالجات المسجلة
            for (const handler of handlers) {
                try {
                    await handler(event);
                }
                catch (error) {
                    console.error(`❌ Error in webhook handler for ${event.type}:`, error);
                    // متابعة مع المعالجات الأخرى
                }
            }
            console.log(`✅ Event processed successfully: ${event.id}`);
        });
    }
    /**
     * الحصول على حدث من Stripe بواسطة المعرف
     */
    async getEvent(eventId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!eventId) {
                throw new Error('Event ID is required');
            }
            const event = await stripe_client_1.stripe.events.retrieve(eventId);
            return this.formatEvent(event);
        });
    }
    /**
     * الحصول على قائمة الأحداث
     */
    async listEvents(options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: options.limit || 20,
            };
            if (options.startingAfter)
                params.starting_after = options.startingAfter;
            if (options.endingBefore)
                params.ending_before = options.endingBefore;
            if (options.type)
                params.type = options.type;
            if (options.created)
                params.created = options.created;
            if (options.deliverySuccess !== undefined)
                params.delivery_success = options.deliverySuccess;
            const events = await stripe_client_1.stripe.events.list(params);
            return {
                events: events.data.map((e) => this.formatEvent(e)),
                hasMore: events.has_more,
            };
        });
    }
    /**
     * الحصول على أحداث فاشلة التسليم
     */
    async getFailedEvents(limit = 20) {
        const result = await this.listEvents({
            deliverySuccess: false,
            limit,
        });
        return result.events;
    }
    /**
     * التحقق من معالجة الحدث مسبقاً (باستخدام Redis)
     */
    async isEventProcessed(eventId) {
        if (this.useRedisCache) {
            return redis_1.WebhookCacheService.isProcessed(eventId);
        }
        return false;
    }
    /**
     * تسجيل الحدث كمعالج (في Redis)
     */
    async markEventAsProcessed(eventId, eventType) {
        if (this.useRedisCache) {
            await redis_1.WebhookCacheService.markAsProcessedAsync(eventId, eventType, true);
        }
    }
    /**
     * تسجيل حدث فاشل
     */
    async markEventAsFailed(eventId, eventType, errorMessage) {
        if (this.useRedisCache) {
            await redis_1.WebhookCacheService.markAsProcessedAsync(eventId, eventType, false, errorMessage);
        }
    }
    /**
     * الحصول على المعالجات المسجلة
     */
    getRegisteredHandlers() {
        const result = {};
        for (const [eventType, handlers] of Object.entries(this.handlers)) {
            result[eventType] = handlers.length;
        }
        return result;
    }
    /**
     * إنشاء Webhook Endpoint جديد
     */
    async createWebhookEndpoint(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const endpoint = await stripe_client_1.stripe.webhookEndpoints.create({
                url: data.url,
                enabled_events: data.enabledEvents,
                description: data.description,
                metadata: data.metadata,
            });
            return {
                id: endpoint.id,
                url: endpoint.url,
                secret: endpoint.secret || '',
                status: endpoint.status,
                enabledEvents: endpoint.enabled_events,
            };
        });
    }
    /**
     * الحصول على قائمة Webhook Endpoints
     */
    async listWebhookEndpoints(limit = 20) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const endpoints = await stripe_client_1.stripe.webhookEndpoints.list({ limit });
            return endpoints.data.map((endpoint) => ({
                id: endpoint.id,
                url: endpoint.url,
                status: endpoint.status,
                enabledEvents: endpoint.enabled_events,
            }));
        });
    }
    /**
     * تحديث Webhook Endpoint
     */
    async updateWebhookEndpoint(endpointId, data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {};
            if (data.url)
                params.url = data.url;
            if (data.enabledEvents)
                params.enabled_events =
                    data.enabledEvents;
            if (data.description)
                params.description = data.description;
            if (data.disabled !== undefined)
                params.disabled = data.disabled;
            const endpoint = await stripe_client_1.stripe.webhookEndpoints.update(endpointId, params);
            return {
                id: endpoint.id,
                url: endpoint.url,
                status: endpoint.status,
                enabledEvents: endpoint.enabled_events,
            };
        });
    }
    /**
     * حذف Webhook Endpoint
     */
    async deleteWebhookEndpoint(endpointId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const deleted = await stripe_client_1.stripe.webhookEndpoints.del(endpointId);
            return {
                id: deleted.id,
                deleted: deleted.deleted,
            };
        });
    }
    /**
     * إعادة إرسال حدث Webhook
     */
    async resendEvent(eventId) {
        // Stripe لا يدعم إعادة إرسال الأحداث مباشرة عبر API
        // لكن يمكن جلب الحدث ومعالجته يدوياً
        const event = await stripe_client_1.stripe.events.retrieve(eventId);
        await this.processEvent(event);
    }
    /**
     * تنسيق حدث Webhook
     */
    formatEvent(event) {
        return {
            id: event.id,
            type: event.type,
            created: new Date(event.created * 1000),
            livemode: event.livemode,
            data: {
                object: event.data.object,
                previousAttributes: event.data.previous_attributes,
            },
            request: event.request
                ? {
                    id: event.request.id,
                    idempotencyKey: event.request.idempotency_key,
                }
                : null,
            apiVersion: event.api_version,
            pendingWebhooks: event.pending_webhooks,
        };
    }
    // ============================================
    // معالجات الأحداث الافتراضية
    // ============================================
    /**
     * تسجيل المعالجات الافتراضية
     */
    registerDefaultHandlers() {
        // Payment Intent Events
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED, async (event) => {
            const paymentIntent = event.data.object;
            console.log(`💰 Payment succeeded: ${paymentIntent.id}, Amount: ${paymentIntent.amount}`);
        });
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED, async (event) => {
            const paymentIntent = event.data.object;
            console.log(`❌ Payment failed: ${paymentIntent.id}, Error: ${paymentIntent.last_payment_error?.message}`);
        });
        // Subscription Events
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_CREATED, async (event) => {
            const subscription = event.data.object;
            console.log(`📋 Subscription created: ${subscription.id}, Status: ${subscription.status}`);
        });
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED, async (event) => {
            const subscription = event.data.object;
            console.log(`📝 Subscription updated: ${subscription.id}, Status: ${subscription.status}`);
        });
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.SUBSCRIPTION_DELETED, async (event) => {
            const subscription = event.data.object;
            console.log(`🗑️ Subscription deleted: ${subscription.id}`);
        });
        // Invoice Events
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED, async (event) => {
            const invoice = event.data.object;
            console.log(`🧾 Invoice paid: ${invoice.id}, Amount: ${invoice.amount_paid}`);
        });
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED, async (event) => {
            const invoice = event.data.object;
            console.log(`❌ Invoice payment failed: ${invoice.id}, Attempt: ${invoice.attempt_count}`);
        });
        // Customer Events
        this.registerHandler(stripe_config_1.WEBHOOK_EVENTS.CUSTOMER_CREATED, async (event) => {
            const customer = event.data.object;
            console.log(`👤 Customer created: ${customer.id}, Email: ${customer.email}`);
        });
        console.log('✅ Default webhook handlers registered');
    }
}
exports.WebhookService = WebhookService;
// تصدير instance واحد (Singleton)
exports.webhookService = new WebhookService();
exports.default = exports.webhookService;
//# sourceMappingURL=webhook.service.js.map