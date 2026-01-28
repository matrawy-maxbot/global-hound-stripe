import { Router, Request, Response } from 'express';
import { paymentIntentService } from '..';
import { SupportedCurrency } from '../config/stripe.config';
import { requireCustomer, validatePaymentIntentOwnership } from '../middleware/auth.middleware';
import { validateBody, createPaymentIntentSchema, updatePaymentIntentSchema } from '../middleware/validation.middleware';
import { recordPayment } from '../middleware/metrics.middleware';

const router = Router();

/**
 * POST /api/payments/intents
 * إنشاء Payment Intent جديد
 */
router.post(
  '/intents',
  requireCustomer(),
  validateBody(createPaymentIntentSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.customerId!;
      const {
        amount,
        currency,
        paymentMethodTypes,
        description,
        metadata,
        receiptEmail,
        captureMethod,
        setupFutureUsage,
      } = req.body;

      const paymentIntent = await paymentIntentService.createPaymentIntent({
        amount,
        currency: currency as SupportedCurrency,
        customerId,
        paymentMethodTypes,
        description,
        metadata,
        receiptEmail,
        captureMethod,
        setupFutureUsage,
      });

      recordPayment('created', paymentIntent.status);
      console.log(`✅ Payment Intent created: ${paymentIntent.id}`);
      res.status(201).json({
        paymentIntent,
        clientSecret: paymentIntent.clientSecret,
      });
    } catch (error) {
      console.error('❌ Error creating payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/payments/intents/:paymentIntentId
 * الحصول على تفاصيل Payment Intent
 */
router.get(
  '/intents/:paymentIntentId',
  validatePaymentIntentOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const paymentIntent = req.paymentIntent || await paymentIntentService.getPaymentIntent(paymentIntentId);
      res.json({ paymentIntent });
    } catch (error) {
      console.error('❌ Error fetching payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * PUT /api/payments/intents/:paymentIntentId
 * تحديث Payment Intent
 */
router.put(
  '/intents/:paymentIntentId',
  validatePaymentIntentOwnership(),
  validateBody(updatePaymentIntentSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { amount, currency, description, metadata, receiptEmail } = req.body;

      const paymentIntent = await paymentIntentService.updatePaymentIntent(paymentIntentId, {
        amount,
        currency,
        description,
        metadata,
        receiptEmail,
      });

      recordPayment('updated', paymentIntent.status);
      console.log(`✅ Payment Intent updated: ${paymentIntent.id}`);
      res.json({ paymentIntent });
    } catch (error) {
      console.error('❌ Error updating payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/payments/intents/:paymentIntentId/confirm
 * تأكيد Payment Intent
 */
router.post(
  '/intents/:paymentIntentId/confirm',
  validatePaymentIntentOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { paymentMethodId, returnUrl, receiptEmail, setupFutureUsage } = req.body;

      const paymentIntent = await paymentIntentService.confirmPaymentIntent(paymentIntentId, {
        paymentMethodId,
        returnUrl,
        receiptEmail,
        setupFutureUsage,
      });

      recordPayment('confirmed', paymentIntent.status);
      console.log(`✅ Payment Intent confirmed: ${paymentIntent.id}`);
      res.json({ paymentIntent });
    } catch (error) {
      console.error('❌ Error confirming payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/payments/intents/:paymentIntentId/capture
 * التقاط Payment Intent (للـ Manual Capture)
 */
router.post(
  '/intents/:paymentIntentId/capture',
  validatePaymentIntentOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { amountToCapture } = req.body;

      const paymentIntent = await paymentIntentService.capturePaymentIntent(
        paymentIntentId,
        amountToCapture
      );

      recordPayment('captured', paymentIntent.status);
      console.log(`✅ Payment Intent captured: ${paymentIntent.id}`);
      res.json({ paymentIntent });
    } catch (error) {
      console.error('❌ Error capturing payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/payments/intents/:paymentIntentId/cancel
 * إلغاء Payment Intent
 */
router.post(
  '/intents/:paymentIntentId/cancel',
  validatePaymentIntentOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { cancellationReason } = req.body;

      const paymentIntent = await paymentIntentService.cancelPaymentIntent(
        paymentIntentId,
        cancellationReason
      );

      recordPayment('canceled', paymentIntent.status);
      console.log(`✅ Payment Intent canceled: ${paymentIntent.id}`);
      res.json({ paymentIntent });
    } catch (error) {
      console.error('❌ Error canceling payment intent:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/payments/intents
 * الحصول على قائمة Payment Intents
 */
router.get('/intents', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];
    const limit = parseInt(req.query.limit as string) || 20;
    const startingAfter = req.query.starting_after as string;

    const result = await paymentIntentService.listPaymentIntents({
      customerId,
      limit,
      startingAfter,
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Error listing payment intents:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * POST /api/payments/simple
 * إنشاء Payment Intent بسيط (للاستخدام السريع)
 */
router.post('/simple', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];
    const { amount, currency } = req.body;

    if (!amount || amount <= 0) {
      res.status(400).json({ error: { message: 'Valid amount is required' } });
      return;
    }

    const paymentIntent = await paymentIntentService.createSimplePaymentIntent(
      amount,
      currency || 'usd',
      customerId
    );

    res.status(201).json({
      paymentIntent,
      clientSecret: paymentIntent.clientSecret,
    });
  } catch (error) {
    console.error('❌ Error creating simple payment:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
