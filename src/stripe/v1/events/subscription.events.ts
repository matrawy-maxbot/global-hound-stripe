import Stripe from 'stripe';
import { webhookService } from '../services/webhook.service';
import { WEBHOOK_EVENTS } from '../config/stripe.config';

/**
 * أنواع معالجات أحداث الاشتراك
 */
export type SubscriptionEventCallback = (
  subscription: Stripe.Subscription,
  event: Stripe.Event
) => Promise<void>;

/**
 * أنواع معالجات أحداث الفاتورة
 */
export type InvoiceEventCallback = (
  invoice: Stripe.Invoice,
  event: Stripe.Event
) => Promise<void>;

/**
 * مدير أحداث الاشتراكات
 * يتولى تسجيل ومعالجة أحداث الاشتراكات والفواتير
 */
class SubscriptionEvents {
  private createdCallbacks: SubscriptionEventCallback[] = [];
  private updatedCallbacks: SubscriptionEventCallback[] = [];
  private deletedCallbacks: SubscriptionEventCallback[] = [];
  private trialEndingCallbacks: SubscriptionEventCallback[] = [];
  private invoiceSuccessCallbacks: InvoiceEventCallback[] = [];
  private invoiceFailedCallbacks: InvoiceEventCallback[] = [];

  constructor() {
    this.registerInternalHandlers();
  }

  /**
   * تسجيل المعالجات الداخلية
   */
  private registerInternalHandlers(): void {
    // معالج إنشاء الاشتراك
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_CREATED,
      async (event) => {
        const subscription = event.data.object as Stripe.Subscription;
        await this.executeSubscriptionCallbacks(this.createdCallbacks, subscription, event);
      }
    );

    // معالج تحديث الاشتراك
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED,
      async (event) => {
        const subscription = event.data.object as Stripe.Subscription;
        await this.executeSubscriptionCallbacks(this.updatedCallbacks, subscription, event);
      }
    );

    // معالج حذف الاشتراك
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_DELETED,
      async (event) => {
        const subscription = event.data.object as Stripe.Subscription;
        await this.executeSubscriptionCallbacks(this.deletedCallbacks, subscription, event);
      }
    );

    // معالج اقتراب انتهاء الفترة التجريبية
    webhookService.registerHandler(
      WEBHOOK_EVENTS.SUBSCRIPTION_TRIAL_WILL_END,
      async (event) => {
        const subscription = event.data.object as Stripe.Subscription;
        await this.executeSubscriptionCallbacks(this.trialEndingCallbacks, subscription, event);
      }
    );

    // معالج نجاح دفع الفاتورة
    webhookService.registerHandler(
      WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED,
      async (event) => {
        const invoice = event.data.object as Stripe.Invoice;
        await this.executeInvoiceCallbacks(this.invoiceSuccessCallbacks, invoice, event);
      }
    );

    // معالج فشل دفع الفاتورة
    webhookService.registerHandler(
      WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED,
      async (event) => {
        const invoice = event.data.object as Stripe.Invoice;
        await this.executeInvoiceCallbacks(this.invoiceFailedCallbacks, invoice, event);
      }
    );
  }

  /**
   * تنفيذ subscription callbacks
   */
  private async executeSubscriptionCallbacks(
    callbacks: SubscriptionEventCallback[],
    subscription: Stripe.Subscription,
    event: Stripe.Event
  ): Promise<void> {
    for (const callback of callbacks) {
      try {
        await callback(subscription, event);
      } catch (error) {
        console.error('❌ Subscription event callback error:', error);
      }
    }
  }

  /**
   * تنفيذ invoice callbacks
   */
  private async executeInvoiceCallbacks(
    callbacks: InvoiceEventCallback[],
    invoice: Stripe.Invoice,
    event: Stripe.Event
  ): Promise<void> {
    for (const callback of callbacks) {
      try {
        await callback(invoice, event);
      } catch (error) {
        console.error('❌ Invoice event callback error:', error);
      }
    }
  }

  /**
   * تسجيل callback عند إنشاء اشتراك
   */
  onCreated(callback: SubscriptionEventCallback): void {
    this.createdCallbacks.push(callback);
    console.log('📝 Registered subscription created callback');
  }

  /**
   * تسجيل callback عند تحديث اشتراك
   */
  onUpdated(callback: SubscriptionEventCallback): void {
    this.updatedCallbacks.push(callback);
    console.log('📝 Registered subscription updated callback');
  }

  /**
   * تسجيل callback عند حذف اشتراك
   */
  onDeleted(callback: SubscriptionEventCallback): void {
    this.deletedCallbacks.push(callback);
    console.log('📝 Registered subscription deleted callback');
  }

  /**
   * تسجيل callback عند اقتراب انتهاء الفترة التجريبية
   */
  onTrialEnding(callback: SubscriptionEventCallback): void {
    this.trialEndingCallbacks.push(callback);
    console.log('📝 Registered subscription trial ending callback');
  }

  /**
   * تسجيل callback عند نجاح دفع الفاتورة
   */
  onInvoicePaid(callback: InvoiceEventCallback): void {
    this.invoiceSuccessCallbacks.push(callback);
    console.log('📝 Registered invoice paid callback');
  }

  /**
   * تسجيل callback عند فشل دفع الفاتورة
   */
  onInvoiceFailed(callback: InvoiceEventCallback): void {
    this.invoiceFailedCallbacks.push(callback);
    console.log('📝 Registered invoice failed callback');
  }

  /**
   * إزالة جميع callbacks
   */
  removeAllCallbacks(): void {
    this.createdCallbacks = [];
    this.updatedCallbacks = [];
    this.deletedCallbacks = [];
    this.trialEndingCallbacks = [];
    this.invoiceSuccessCallbacks = [];
    this.invoiceFailedCallbacks = [];
    console.log('🗑️ All subscription callbacks removed');
  }

  /**
   * معالجة حدث إنشاء الاشتراك
   */
  static handleCreated(subscription: Stripe.Subscription): void {
    console.log('📦 Subscription Created');
    console.log(`   ID: ${subscription.id}`);
    console.log(`   Customer: ${subscription.customer}`);
    console.log(`   Status: ${subscription.status}`);
    console.log(`   Items: ${subscription.items.data.length}`);
  }

  /**
   * معالجة حدث تحديث الاشتراك
   */
  static handleUpdated(subscription: Stripe.Subscription): void {
    console.log('🔄 Subscription Updated');
    console.log(`   ID: ${subscription.id}`);
    console.log(`   Status: ${subscription.status}`);
    console.log(`   Cancel at period end: ${subscription.cancel_at_period_end}`);
  }

  /**
   * معالجة حدث حذف الاشتراك
   */
  static handleDeleted(subscription: Stripe.Subscription): void {
    console.log('🗑️ Subscription Deleted');
    console.log(`   ID: ${subscription.id}`);
    console.log(`   Customer: ${subscription.customer}`);
    console.log(`   Ended at: ${subscription.ended_at}`);
  }

  /**
   * معالجة حدث اقتراب انتهاء الفترة التجريبية
   */
  static handleTrialEnding(subscription: Stripe.Subscription): void {
    console.log('⏰ Trial Ending Soon');
    console.log(`   ID: ${subscription.id}`);
    console.log(`   Customer: ${subscription.customer}`);
    console.log(`   Trial ends: ${subscription.trial_end}`);
  }
}

// تصدير instance واحد
export const subscriptionEvents = new SubscriptionEvents();
