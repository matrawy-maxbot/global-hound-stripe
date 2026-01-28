import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { subscriptionService, stripe } from '..';
import { validateBody, validateParams, createSubscriptionSchema, updateSubscriptionSchema, subscriptionIdParamSchema } from '../middleware/validation.middleware';
import { requireCustomer, validateSubscriptionOwnership } from '../middleware/auth.middleware';
import { recordSubscription } from '../middleware/metrics.middleware';

const router = Router();

/**
 * POST /api/subscriptions
 * إنشاء اشتراك جديد
 */
router.post(
  '/',
  requireCustomer(),
  validateBody(createSubscriptionSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.customerId!;
      const {
        priceId,
        quantity,
        trialPeriodDays,
        metadata,
        paymentBehavior,
        defaultPaymentMethod,
        couponId,
      } = req.body;

      const subscription = await subscriptionService.createSubscription({
        customerId,
        priceId,
        quantity,
        trialPeriodDays,
        metadata,
        paymentBehavior,
        defaultPaymentMethod,
        couponId,
      });

      // استخراج client_secret من latest_invoice
      let clientSecret: string | null = null;
      if (subscription.latestInvoiceId) {
        const invoice = await stripe.invoices.retrieve(subscription.latestInvoiceId, {
          expand: ['payment_intent'],
        });
        const paymentIntent = invoice.payment_intent as Stripe.PaymentIntent;
        clientSecret = paymentIntent?.client_secret || null;
      }

      // تسجيل Metrics
      recordSubscription('created', subscription.status);

      console.log(`✅ Subscription created: ${subscription.id}`);
      res.status(201).json({
        subscription,
        clientSecret,
      });
    } catch (error) {
      console.error('❌ Error creating subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/subscriptions
 * الحصول على قائمة الاشتراكات للعميل الحالي
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];

    console.log(`📥 Listing subscriptions for customer: ${customerId}`);

    if (!customerId) {
      res.json({ subscriptions: [], hasMore: false });
      return;
    }

    const status = req.query.status as string | undefined;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await subscriptionService.listSubscriptions({
      customerId,
      status: status as any,
      limit,
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Error listing subscriptions:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/subscriptions/:subscriptionId
 * الحصول على تفاصيل اشتراك محدد
 */
router.get(
  '/:subscriptionId',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      // الاشتراك محمل من middleware
      const subscriptionId = req.params.subscriptionId as string;
      const subscription = req.subscription || await subscriptionService.getSubscription(subscriptionId);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error fetching subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * PUT /api/subscriptions/:subscriptionId
 * تحديث اشتراك
 */
router.put(
  '/:subscriptionId',
  validateSubscriptionOwnership(),
  validateBody(updateSubscriptionSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;
      const {
        priceId,
        quantity,
        metadata,
        prorationBehavior,
        defaultPaymentMethod,
        couponId,
      } = req.body;

      const subscription = await subscriptionService.updateSubscription(subscriptionId, {
        priceId,
        quantity,
        metadata,
        prorationBehavior,
        defaultPaymentMethod,
        couponId,
      });

      recordSubscription('updated', subscription.status);
      console.log(`✅ Subscription updated: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error updating subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * DELETE /api/subscriptions/:subscriptionId
 * إلغاء اشتراك فوراً
 */
router.delete(
  '/:subscriptionId',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;

      const subscription = await subscriptionService.cancelSubscription(subscriptionId);

      recordSubscription('canceled', subscription.status);
      console.log(`✅ Subscription canceled: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error canceling subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/:subscriptionId/cancel-at-period-end
 * إلغاء اشتراك في نهاية الفترة
 */
router.post(
  '/:subscriptionId/cancel-at-period-end',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;

      const subscription = await subscriptionService.cancelSubscriptionAtPeriodEnd(subscriptionId);

      console.log(`✅ Subscription set to cancel at period end: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error setting cancel at period end:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/:subscriptionId/reactivate
 * إعادة تفعيل اشتراك ملغي
 */
router.post(
  '/:subscriptionId/reactivate',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;

      const subscription = await subscriptionService.reactivateSubscription(subscriptionId);

      recordSubscription('reactivated', subscription.status);
      console.log(`✅ Subscription reactivated: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error reactivating subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/:subscriptionId/pause
 * إيقاف اشتراك مؤقتاً
 */
router.post(
  '/:subscriptionId/pause',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;
      const { resumesAt } = req.body;

      const resumeDate = resumesAt ? new Date(resumesAt) : undefined;
      const subscription = await subscriptionService.pauseSubscription(subscriptionId, resumeDate);

      recordSubscription('paused', subscription.status);
      console.log(`✅ Subscription paused: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error pausing subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/:subscriptionId/resume
 * استئناف اشتراك متوقف
 */
router.post(
  '/:subscriptionId/resume',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const subscriptionId = req.params.subscriptionId as string;

      const subscription = await subscriptionService.resumeSubscription(subscriptionId);

      recordSubscription('resumed', subscription.status);
      console.log(`✅ Subscription resumed: ${subscription.id}`);
      res.json({ subscription });
    } catch (error) {
      console.error('❌ Error resuming subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/subscriptions/:subscriptionId/invoice-preview
 * معاينة الفاتورة القادمة للاشتراك
 */
router.get(
  '/:subscriptionId/invoice-preview',
  validateSubscriptionOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.customerId!;
      const subscriptionId = req.params.subscriptionId as string;
      const newPriceId = req.query.newPriceId as string;

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      const invoiceParams: Stripe.InvoiceRetrieveUpcomingParams = {
        customer: customerId,
        subscription: subscriptionId,
      };

      // إذا تم تحديد سعر جديد، أضفه للمعاينة
      if (newPriceId) {
        invoiceParams.subscription_items = [
          {
            id: subscription.items.data[0].id,
            price: newPriceId,
          },
        ];
      }

      const invoice = await stripe.invoices.retrieveUpcoming(invoiceParams);

      res.json({ invoice });
    } catch (error) {
      console.error('❌ Error fetching invoice preview:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/subscriptions/invoice-preview
 * معاينة الفاتورة (مواءمة مع server.js)
 */
router.get(
  '/invoice-preview',
  requireCustomer(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('📤 Processing /invoice-preview request');
      const customerId = req.customerId!;
      const subscriptionId = req.query.subscriptionId as string;
      const newPriceLookupKey = req.query.newPriceLookupKey as string;
      
      // محاولة الحصول على priceId من المتغيرات البيئية إذا تم توفير lookup key
      let priceId = newPriceLookupKey ? process.env[newPriceLookupKey.toUpperCase()] : (req.query.priceId as string);

      if (!subscriptionId) {
        res.status(400).json({ error: { message: 'Subscription ID is required' } });
        return;
      }

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);

      const subscriptionItem = subscription.items.data[0];
      const items = subscriptionItem ? [{
          id: subscriptionItem.id,
          price: priceId,
      }] : undefined;

      const invoice = await stripe.invoices.retrieveUpcoming({
        customer: customerId,
        subscription: subscriptionId,
        subscription_items: items,
      });

      console.log('📤 Sending /invoice-preview response');
      res.json({ invoice });
    } catch (error) {
      console.error('❌ Error in /invoice-preview:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/cancel
 * إلغاء اشتراك (مواءمة مع server.js)
 */
router.post(
  '/cancel',
  requireCustomer(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('📤 Processing /cancel-subscription request');
      const { subscriptionId } = req.body;

      if (!subscriptionId) {
          res.status(400).json({ error: { message: 'Subscription ID is required' } });
          return;
      }

      // التحقق من ملكية الاشتراك
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      if (subscription.customer !== req.customerId) {
        res.status(403).json({ error: { message: 'Access denied: You do not own this subscription' } });
        return;
      }

      const deletedSubscription = await stripe.subscriptions.cancel(subscriptionId);

      recordSubscription('canceled', deletedSubscription.status);
      console.log('📤 Sending /cancel-subscription response');
      res.json({ subscription: deletedSubscription });
    } catch (error) {
      console.error('❌ Error in /cancel-subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/subscriptions/update
 * تحديث اشتراك (مواءمة مع server.js)
 */
router.post(
  '/update',
  requireCustomer(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('📤 Processing /update-subscription request');
      const { subscriptionId, newPriceLookupKey } = req.body;

      // استخراج السعر من المتغيرات البيئية
      const priceId = newPriceLookupKey ? process.env[newPriceLookupKey.toUpperCase()] : undefined;

      if (!subscriptionId) {
          res.status(400).json({ error: { message: 'Subscription ID is required' } });
          return;
      }

      // التحقق من ملكية الاشتراك
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      if (subscription.customer !== req.customerId) {
        res.status(403).json({ error: { message: 'Access denied: You do not own this subscription' } });
        return;
      }
      
      const updatedSubscription = await stripe.subscriptions.update(
        subscriptionId, {
          items: [{
            id: subscription.items.data[0].id,
            price: priceId,
          }],
        }
      );

      recordSubscription('updated', updatedSubscription.status);
      console.log('📤 Sending /update-subscription response');
      res.json({ subscription: updatedSubscription });
    } catch (error) {
      console.error('❌ Error in /update-subscription:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
  }
});

export default router;
