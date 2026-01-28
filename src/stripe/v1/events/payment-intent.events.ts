import Stripe from 'stripe';
import { webhookService } from '../services/webhook.service';
import { WEBHOOK_EVENTS } from '../config/stripe.config';

/**
 * أنواع معالجات أحداث Payment Intent
 */
export type PaymentIntentEventCallback = (
  paymentIntent: Stripe.PaymentIntent,
  event: Stripe.Event
) => Promise<void>;

/**
 * مدير أحداث Payment Intent
 * يتولى تسجيل ومعالجة أحداث Payment Intent
 */
class PaymentIntentEvents {
  private successCallbacks: PaymentIntentEventCallback[] = [];
  private failedCallbacks: PaymentIntentEventCallback[] = [];
  private createdCallbacks: PaymentIntentEventCallback[] = [];

  constructor() {
    this.registerInternalHandlers();
  }

  /**
   * تسجيل المعالجات الداخلية
   */
  private registerInternalHandlers(): void {
    // معالج نجاح الدفع
    webhookService.registerHandler(
      WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED,
      async (event) => {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await this.executeCallbacks(this.successCallbacks, paymentIntent, event);
      }
    );

    // معالج فشل الدفع
    webhookService.registerHandler(
      WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED,
      async (event) => {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await this.executeCallbacks(this.failedCallbacks, paymentIntent, event);
      }
    );

    // معالج إنشاء Payment Intent
    webhookService.registerHandler(
      WEBHOOK_EVENTS.PAYMENT_INTENT_CREATED,
      async (event) => {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await this.executeCallbacks(this.createdCallbacks, paymentIntent, event);
      }
    );
  }

  /**
   * تنفيذ callbacks
   */
  private async executeCallbacks(
    callbacks: PaymentIntentEventCallback[],
    paymentIntent: Stripe.PaymentIntent,
    event: Stripe.Event
  ): Promise<void> {
    for (const callback of callbacks) {
      try {
        await callback(paymentIntent, event);
      } catch (error) {
        console.error('❌ Payment Intent event callback error:', error);
      }
    }
  }

  /**
   * تسجيل callback عند نجاح الدفع
   */
  onSuccess(callback: PaymentIntentEventCallback): void {
    this.successCallbacks.push(callback);
    console.log('📝 Registered payment intent success callback');
  }

  /**
   * تسجيل callback عند فشل الدفع
   */
  onFailed(callback: PaymentIntentEventCallback): void {
    this.failedCallbacks.push(callback);
    console.log('📝 Registered payment intent failed callback');
  }

  /**
   * تسجيل callback عند إنشاء Payment Intent
   */
  onCreated(callback: PaymentIntentEventCallback): void {
    this.createdCallbacks.push(callback);
    console.log('📝 Registered payment intent created callback');
  }

  /**
   * إزالة جميع callbacks
   */
  removeAllCallbacks(): void {
    this.successCallbacks = [];
    this.failedCallbacks = [];
    this.createdCallbacks = [];
    console.log('🗑️ All payment intent callbacks removed');
  }

  /**
   * معالجة حدث نجاح الدفع
   */
  static handleSucceeded(paymentIntent: Stripe.PaymentIntent): void {
    console.log('💰 Payment Intent Succeeded');
    console.log(`   ID: ${paymentIntent.id}`);
    console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
    console.log(`   Customer: ${paymentIntent.customer || 'Guest'}`);
    console.log(`   Payment Method: ${paymentIntent.payment_method}`);
  }

  /**
   * معالجة حدث فشل الدفع
   */
  static handleFailed(paymentIntent: Stripe.PaymentIntent): void {
    console.log('❌ Payment Intent Failed');
    console.log(`   ID: ${paymentIntent.id}`);
    console.log(`   Amount: ${paymentIntent.amount} ${paymentIntent.currency.toUpperCase()}`);
    console.log(`   Error: ${paymentIntent.last_payment_error?.message || 'Unknown error'}`);
    console.log(`   Error Code: ${paymentIntent.last_payment_error?.code || 'N/A'}`);
  }
}

// تصدير instance واحد
export const paymentIntentEvents = new PaymentIntentEvents();
