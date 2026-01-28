import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { config } from '../config';
import { withErrorHandling } from '../utils/error-handler';
import { WEBHOOK_EVENTS } from '../config/stripe.config';
import {
  WebhookEventType,
  FormattedWebhookEvent,
  WebhookVerificationResult,
  WebhookEventHandler,
  WebhookHandlerRegistry,
} from '../types';
import { WebhookCacheService } from '../../../cache/redis';

/**
 * خدمة إدارة Webhooks في Stripe
 * تتيح التحقق من الأحداث ومعالجتها
 * تستخدم Redis للتحقق من معالجة الأحداث (Idempotent Webhooks)
 */
class WebhookService {
  private handlers: WebhookHandlerRegistry = {};
  private useRedisCache: boolean = true; // استخدام Redis Cache

  constructor() {
    // لا حاجة للتنظيف اليدوي - Redis يتولى TTL تلقائياً
  }

  /**
   * التحقق من توقيع Webhook
   */
  verifyWebhookSignature(
    payload: string | Buffer,
    signature: string,
    webhookSecret?: string
  ): WebhookVerificationResult {
    try {
      const secret = webhookSecret || config.stripe.webhookSecret;

      if (!secret) {
        return {
          valid: false,
          error: 'Webhook secret is not configured',
        };
      }

      const event = stripe.webhooks.constructEvent(payload, signature, secret);

      return {
        valid: true,
        event,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown verification error';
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
  async verifyAndProcessEvent(
    payload: string | Buffer,
    signature: string,
    webhookSecret?: string
  ): Promise<{
    success: boolean;
    eventId?: string;
    eventType?: string;
    error?: string;
  }> {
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
  registerHandler(eventType: WebhookEventType | string, handler: WebhookEventHandler): void {
    if (!this.handlers[eventType]) {
      this.handlers[eventType] = [];
    }

    this.handlers[eventType].push(handler);
    console.log(`📝 Registered webhook handler for: ${eventType}`);
  }

  /**
   * إزالة معالج لنوع حدث معين
   */
  removeHandler(eventType: WebhookEventType | string, handler: WebhookEventHandler): void {
    if (this.handlers[eventType]) {
      this.handlers[eventType] = this.handlers[eventType].filter((h) => h !== handler);
    }
  }

  /**
   * إزالة جميع المعالجات لنوع حدث معين
   */
  removeAllHandlers(eventType: WebhookEventType | string): void {
    delete this.handlers[eventType];
  }

  /**
   * معالجة حدث Webhook
   */
  async processEvent(event: Stripe.Event): Promise<void> {
    return withErrorHandling(async () => {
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
        } catch (error) {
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
  async getEvent(eventId: string): Promise<FormattedWebhookEvent> {
    return withErrorHandling(async () => {
      if (!eventId) {
        throw new Error('Event ID is required');
      }

      const event = await stripe.events.retrieve(eventId);
      return this.formatEvent(event);
    });
  }

  /**
   * الحصول على قائمة الأحداث
   */
  async listEvents(options: {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    type?: string;
    created?: {
      gt?: number;
      gte?: number;
      lt?: number;
      lte?: number;
    };
    deliverySuccess?: boolean;
  } = {}): Promise<{
    events: FormattedWebhookEvent[];
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.EventListParams = {
        limit: options.limit || 20,
      };

      if (options.startingAfter) params.starting_after = options.startingAfter;
      if (options.endingBefore) params.ending_before = options.endingBefore;
      if (options.type) params.type = options.type;
      if (options.created) params.created = options.created;
      if (options.deliverySuccess !== undefined)
        params.delivery_success = options.deliverySuccess;

      const events = await stripe.events.list(params);

      return {
        events: events.data.map((e) => this.formatEvent(e)),
        hasMore: events.has_more,
      };
    });
  }

  /**
   * الحصول على أحداث فاشلة التسليم
   */
  async getFailedEvents(limit: number = 20): Promise<FormattedWebhookEvent[]> {
    const result = await this.listEvents({
      deliverySuccess: false,
      limit,
    });
    return result.events;
  }

  /**
   * التحقق من معالجة الحدث مسبقاً (باستخدام Redis)
   */
  async isEventProcessed(eventId: string): Promise<boolean> {
    if (this.useRedisCache) {
      return WebhookCacheService.isProcessed(eventId);
    }
    return false;
  }

  /**
   * تسجيل الحدث كمعالج (في Redis)
   */
  async markEventAsProcessed(eventId: string, eventType: string): Promise<void> {
    if (this.useRedisCache) {
      await WebhookCacheService.markAsProcessedAsync(eventId, eventType, true);
    }
  }

  /**
   * تسجيل حدث فاشل
   */
  async markEventAsFailed(eventId: string, eventType: string, errorMessage: string): Promise<void> {
    if (this.useRedisCache) {
      await WebhookCacheService.markAsProcessedAsync(eventId, eventType, false, errorMessage);
    }
  }

  /**
   * الحصول على المعالجات المسجلة
   */
  getRegisteredHandlers(): { [eventType: string]: number } {
    const result: { [eventType: string]: number } = {};

    for (const [eventType, handlers] of Object.entries(this.handlers)) {
      result[eventType] = handlers.length;
    }

    return result;
  }

  /**
   * إنشاء Webhook Endpoint جديد
   */
  async createWebhookEndpoint(data: {
    url: string;
    enabledEvents: WebhookEventType[];
    description?: string;
    metadata?: Record<string, string>;
  }): Promise<{
    id: string;
    url: string;
    secret: string;
    status: string;
    enabledEvents: string[];
  }> {
    return withErrorHandling(async () => {
      const endpoint = await stripe.webhookEndpoints.create({
        url: data.url,
        enabled_events: data.enabledEvents as Stripe.WebhookEndpointCreateParams.EnabledEvent[],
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
  async listWebhookEndpoints(limit: number = 20): Promise<
    Array<{
      id: string;
      url: string;
      status: string;
      enabledEvents: string[];
    }>
  > {
    return withErrorHandling(async () => {
      const endpoints = await stripe.webhookEndpoints.list({ limit });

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
  async updateWebhookEndpoint(
    endpointId: string,
    data: {
      url?: string;
      enabledEvents?: WebhookEventType[];
      description?: string;
      disabled?: boolean;
    }
  ): Promise<{
    id: string;
    url: string;
    status: string;
    enabledEvents: string[];
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.WebhookEndpointUpdateParams = {};

      if (data.url) params.url = data.url;
      if (data.enabledEvents)
        params.enabled_events =
          data.enabledEvents as Stripe.WebhookEndpointUpdateParams.EnabledEvent[];
      if (data.description) params.description = data.description;
      if (data.disabled !== undefined) params.disabled = data.disabled;

      const endpoint = await stripe.webhookEndpoints.update(endpointId, params);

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
  async deleteWebhookEndpoint(endpointId: string): Promise<{ id: string; deleted: boolean }> {
    return withErrorHandling(async () => {
      const deleted = await stripe.webhookEndpoints.del(endpointId);

      return {
        id: deleted.id,
        deleted: deleted.deleted,
      };
    });
  }

  /**
   * إعادة إرسال حدث Webhook
   */
  async resendEvent(eventId: string): Promise<void> {
    // Stripe لا يدعم إعادة إرسال الأحداث مباشرة عبر API
    // لكن يمكن جلب الحدث ومعالجته يدوياً
    const event = await stripe.events.retrieve(eventId);
    await this.processEvent(event);
  }

  /**
   * تنسيق حدث Webhook
   */
  private formatEvent(event: Stripe.Event): FormattedWebhookEvent {
    return {
      id: event.id,
      type: event.type as WebhookEventType,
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
  registerDefaultHandlers(): void {
    // Payment Intent Events
    this.registerHandler(WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED, async (event) => {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(`💰 Payment succeeded: ${paymentIntent.id}, Amount: ${paymentIntent.amount}`);
    });

    this.registerHandler(WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED, async (event) => {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      console.log(
        `❌ Payment failed: ${paymentIntent.id}, Error: ${paymentIntent.last_payment_error?.message}`
      );
    });

    // Subscription Events
    this.registerHandler(WEBHOOK_EVENTS.SUBSCRIPTION_CREATED, async (event) => {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(`📋 Subscription created: ${subscription.id}, Status: ${subscription.status}`);
    });

    this.registerHandler(WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED, async (event) => {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(`📝 Subscription updated: ${subscription.id}, Status: ${subscription.status}`);
    });

    this.registerHandler(WEBHOOK_EVENTS.SUBSCRIPTION_DELETED, async (event) => {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(`🗑️ Subscription deleted: ${subscription.id}`);
    });

    // Invoice Events
    this.registerHandler(WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED, async (event) => {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(`🧾 Invoice paid: ${invoice.id}, Amount: ${invoice.amount_paid}`);
    });

    this.registerHandler(WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED, async (event) => {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        `❌ Invoice payment failed: ${invoice.id}, Attempt: ${invoice.attempt_count}`
      );
    });

    // Customer Events
    this.registerHandler(WEBHOOK_EVENTS.CUSTOMER_CREATED, async (event) => {
      const customer = event.data.object as Stripe.Customer;
      console.log(`👤 Customer created: ${customer.id}, Email: ${customer.email}`);
    });

    console.log('✅ Default webhook handlers registered');
  }
}

// تصدير instance واحد (Singleton)
export const webhookService = new WebhookService();

// تصدير الـ class للاختبارات
export { WebhookService };

export default webhookService;
