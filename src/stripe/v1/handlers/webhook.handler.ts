import type { Request, Response, NextFunction } from 'express';
import Stripe from 'stripe';
import { webhookService } from '../services/webhook.service';
import { WEBHOOK_EVENTS } from '../config/stripe.config';

/**
 * معالج Webhook الرئيسي
 * يتولى استقبال ومعالجة أحداث Stripe Webhook
 */
export class WebhookHandler {
  /**
   * معالجة طلب Webhook
   */
  async handleWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = req.headers['stripe-signature'] as string;

      if (!signature) {
        res.status(400).json({ error: 'Missing stripe-signature header' });
        return;
      }

      const result = await webhookService.verifyAndProcessEvent(
        req.body,
        signature
      );

      if (!result.success) {
        console.error('❌ Webhook processing failed:', result.error);
        res.status(400).json({ error: result.error });
        return;
      }

      console.log(`✅ Webhook processed: ${result.eventType} (${result.eventId})`);
      res.status(200).json({ received: true, eventId: result.eventId });
    } catch (error) {
      console.error('❌ Webhook handler error:', error);
      next(error);
    }
  }

  /**
   * معالج حدث نجاح الدفع
   */
  handlePaymentIntentSucceeded(event: Stripe.Event): void {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    console.log(`💰 Payment succeeded: ${paymentIntent.id}`);
    console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
    console.log(`   Customer: ${paymentIntent.customer}`);
  }

  /**
   * معالج حدث فشل الدفع
   */
  handlePaymentIntentFailed(event: Stripe.Event): void {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    console.log(`❌ Payment failed: ${paymentIntent.id}`);
    console.log(`   Error: ${paymentIntent.last_payment_error?.message}`);
  }

  /**
   * معالج إنشاء الاشتراك
   */
  handleSubscriptionCreated(event: Stripe.Event): void {
    const subscription = event.data.object as Stripe.Subscription;
    console.log(`📦 Subscription created: ${subscription.id}`);
    console.log(`   Customer: ${subscription.customer}`);
    console.log(`   Status: ${subscription.status}`);
  }

  /**
   * معالج تحديث الاشتراك
   */
  handleSubscriptionUpdated(event: Stripe.Event): void {
    const subscription = event.data.object as Stripe.Subscription;
    console.log(`🔄 Subscription updated: ${subscription.id}`);
    console.log(`   Status: ${subscription.status}`);
  }

  /**
   * معالج إلغاء الاشتراك
   */
  handleSubscriptionDeleted(event: Stripe.Event): void {
    const subscription = event.data.object as Stripe.Subscription;
    console.log(`🗑️ Subscription deleted: ${subscription.id}`);
    console.log(`   Customer: ${subscription.customer}`);
  }

  /**
   * معالج نجاح دفع الفاتورة
   */
  handleInvoicePaymentSucceeded(event: Stripe.Event): void {
    const invoice = event.data.object as Stripe.Invoice;
    console.log(`📄 Invoice payment succeeded: ${invoice.id}`);
    console.log(`   Amount Paid: ${invoice.amount_paid}`);
    console.log(`   Customer: ${invoice.customer}`);
  }

  /**
   * معالج فشل دفع الفاتورة
   */
  handleInvoicePaymentFailed(event: Stripe.Event): void {
    const invoice = event.data.object as Stripe.Invoice;
    console.log(`❌ Invoice payment failed: ${invoice.id}`);
    console.log(`   Customer: ${invoice.customer}`);
  }

  /**
   * تسجيل جميع المعالجات الافتراضية
   */
  registerDefaultHandlers(): void {
    // Payment Intent events
    webhookService.registerHandler(
      WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED,
      async (event) => this.handlePaymentIntentSucceeded(event)
    );
    webhookService.registerHandler(
      WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED,
      async (event) => this.handlePaymentIntentFailed(event)
    );

    // Subscription events
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_CREATED,
      async (event) => this.handleSubscriptionCreated(event)
    );
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED,
      async (event) => this.handleSubscriptionUpdated(event)
    );
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_DELETED,
      async (event) => this.handleSubscriptionDeleted(event)
    );

    // Invoice events
    webhookService.registerHandler(
      WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED,
      async (event) => this.handleInvoicePaymentSucceeded(event)
    );
    webhookService.registerHandler(
      WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED,
      async (event) => this.handleInvoicePaymentFailed(event)
    );

    console.log('✅ Default webhook handlers registered');
  }
}

// تصدير instance واحد
export const webhookHandler = new WebhookHandler();
