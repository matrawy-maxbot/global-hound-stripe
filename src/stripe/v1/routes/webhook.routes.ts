import { Router, Request, Response } from 'express';
import express from 'express';
import Stripe from 'stripe';
import { webhookService, stripe, config } from '..';

const router = Router();

/**
 * POST /api/webhooks
 * معالجة أحداث Stripe Webhook
 * ملاحظة: هذا المسار يحتاج raw body للتحقق من التوقيع
 */
router.post(
  '/',
  express.raw({ type: 'application/json' }),
  async (req: Request, res: Response): Promise<void> => {
    const signature = req.headers['stripe-signature'] as string;

    if (!signature) {
      console.error('❌ Missing stripe-signature header');
      res.status(400).json({ error: 'Missing stripe-signature header' });
      return;
    }

    try {
      // التحقق من التوقيع ومعالجة الحدث
      const result = await webhookService.verifyAndProcessEvent(req.body, signature);

      if (!result.success) {
        console.error('❌ Webhook verification failed:', result.error);
        res.status(400).json({ error: result.error });
        return;
      }

      console.log(`✅ Webhook processed: ${result.eventType} (${result.eventId})`);
      res.status(200).json({
        received: true,
        eventId: result.eventId,
        eventType: result.eventType,
      });
    } catch (error) {
      console.error('❌ Webhook error:', error);
      res.status(400).json({
        error: error instanceof Error ? error.message : 'Webhook processing failed',
      });
    }
  }
);

/**
 * POST /api/webhooks/legacy
 * معالجة Webhook بالطريقة القديمة (للتوافق مع الكود الحالي)
 */
router.post(
  '/legacy',
  express.raw({ type: 'application/json' }),
  async (req: Request, res: Response): Promise<void> => {
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        req.header('Stripe-Signature')!,
        config.stripe.webhookSecret
      );
    } catch (err) {
      console.error('⚠️ Webhook signature verification failed:', err);
      res.sendStatus(400);
      return;
    }

    const dataObject = event.data.object as Stripe.Invoice | Stripe.Subscription;

    // معالجة الأحداث
    switch (event.type) {
      case 'invoice.payment_succeeded': {
        const invoice = dataObject as Stripe.Invoice;
        if (invoice.billing_reason === 'subscription_create') {
          const subscriptionId = invoice.subscription as string;
          const paymentIntentId = invoice.payment_intent as string;

          try {
            const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
            await stripe.subscriptions.update(subscriptionId, {
              default_payment_method: paymentIntent.payment_method as string,
            });
            console.log(`✅ Default payment method set for subscription: ${paymentIntent.payment_method}`);
          } catch (err) {
            console.error(`❌ Failed to update default payment method for subscription: ${subscriptionId}`, err);
          }
        }
        break;
      }

      case 'invoice.payment_failed':
        console.log('📧 Invoice payment failed - notify customer');
        break;

      case 'invoice.finalized':
        console.log('📄 Invoice finalized');
        break;

      case 'customer.subscription.deleted':
        if (event.request != null) {
          console.log('🗑️ Subscription cancelled by request');
        } else {
          console.log('🗑️ Subscription cancelled automatically');
        }
        break;

      case 'customer.subscription.trial_will_end':
        console.log('⏰ Trial will end soon - notify customer');
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.sendStatus(200);
  }
);

export default router;
