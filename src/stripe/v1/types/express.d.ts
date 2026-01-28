import Stripe from 'stripe';

declare global {
  namespace Express {
    interface Request {
      /**
       * معرف العميل من Cookie أو Auth
       */
      customerId?: string;
      
      /**
       * معلومات العميل المُحملة
       */
      customer?: Stripe.Customer;
      
      /**
       * معلومات الاشتراك المُحملة (للـ ownership validation)
       */
      subscription?: Stripe.Subscription;
      
      /**
       * معلومات الـ Payment Intent المُحملة
       */
      paymentIntent?: Stripe.PaymentIntent;
      
      /**
       * هل المستخدم admin
       */
      isAdmin?: boolean;
      
      /**
       * معرف الـ Idempotency
       */
      idempotencyKey?: string;
    }
  }
}

export {};
