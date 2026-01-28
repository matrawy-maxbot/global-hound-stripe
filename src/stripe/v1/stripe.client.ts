import Stripe from 'stripe';
import { config } from './config';

/**
 * Stripe Client Singleton
 * تهيئة واحدة لـ Stripe client تُستخدم في كل التطبيق
 */
class StripeClient {
  private static instance: Stripe | null = null;

  /**
   * الحصول على Stripe instance (Singleton Pattern)
   */
  static getInstance(): Stripe {
    if (!StripeClient.instance) {
      if (!config.stripe.secretKey) {
        throw new Error(
          'STRIPE_SECRET_KEY is not configured. Please check your .env file.'
        );
      }

      StripeClient.instance = new Stripe(config.stripe.secretKey, {
        apiVersion: '2024-09-30.acacia',
        appInfo: {
          name: 'Subscription Use Cases Sample',
          version: '0.0.1',
          url: 'https://mohammed-elkhodari-portfolio.vercel.app',
        },
        typescript: true,
      });

      console.log('✅ Stripe Client initialized successfully');
    }

    return StripeClient.instance;
  }

  /**
   * إعادة تعيين الـ instance (مفيد للاختبارات)
   */
  static reset(): void {
    StripeClient.instance = null;
  }
}

// تصدير الـ instance
export const stripe = StripeClient.getInstance();

// تصدير الـ class للاختبارات
export { StripeClient };
