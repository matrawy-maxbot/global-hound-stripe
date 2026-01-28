import { Router, Request, Response } from 'express';
import { refundService } from '..';
import { RefundReason } from '../types';
import { requireCustomer } from '../middleware/auth.middleware';
import { validateBody, createRefundSchema, partialRefundSchema } from '../middleware/validation.middleware';

const router = Router();

/**
 * POST /api/refunds
 * إنشاء استرداد جديد
 */
router.post(
  '/',
  requireCustomer(),
  validateBody(createRefundSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { paymentIntentId, chargeId, amount, reason, metadata } = req.body;

      const refund = await refundService.createRefund({
        paymentIntentId,
        chargeId,
        amount,
        reason: reason as RefundReason,
        metadata,
      });

      console.log(`✅ Refund created: ${refund.id}`);
      res.status(201).json({ refund });
    } catch (error) {
      console.error('❌ Error creating refund:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/refunds/full
 * استرداد كامل المبلغ لـ Payment Intent
 */
router.post(
  '/full',
  requireCustomer(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { paymentIntentId, reason, metadata } = req.body;

      if (!paymentIntentId) {
        res.status(400).json({ error: { message: 'Payment Intent ID is required' } });
        return;
      }

      const refund = await refundService.refundPaymentIntent(
        paymentIntentId,
        reason as RefundReason,
        metadata
      );

      console.log(`✅ Full refund created: ${refund.id}`);
      res.status(201).json({ refund });
    } catch (error) {
      console.error('❌ Error creating full refund:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/refunds/partial
 * استرداد جزئي لـ Payment Intent
 */
router.post(
  '/partial',
  requireCustomer(),
  validateBody(partialRefundSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { paymentIntentId, amount, reason, metadata } = req.body;

      const refund = await refundService.partialRefund(
        paymentIntentId,
        amount,
        reason as RefundReason,
        metadata
      );

      console.log(`✅ Partial refund created: ${refund.id}`);
      res.status(201).json({ refund });
    } catch (error) {
      console.error('❌ Error creating partial refund:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/refunds/:refundId
 * الحصول على تفاصيل استرداد
 */
router.get('/:refundId', async (req: Request, res: Response): Promise<void> => {
  try {
    const refundId = req.params.refundId as string;

    const refund = await refundService.getRefund(refundId);

    res.json({ refund });
  } catch (error) {
    console.error('❌ Error fetching refund:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * PUT /api/refunds/:refundId
 * تحديث metadata الاسترداد
 */
router.put('/:refundId', async (req: Request, res: Response): Promise<void> => {
  try {
    const refundId = req.params.refundId as string;
    const { metadata } = req.body;

    const refund = await refundService.updateRefund(refundId, { metadata });

    console.log(`✅ Refund updated: ${refund.id}`);
    res.json({ refund });
  } catch (error) {
    console.error('❌ Error updating refund:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * POST /api/refunds/:refundId/cancel
 * إلغاء استرداد معلق
 */
router.post('/:refundId/cancel', async (req: Request, res: Response): Promise<void> => {
  try {
    const refundId = req.params.refundId as string;

    const refund = await refundService.cancelRefund(refundId);

    console.log(`✅ Refund canceled: ${refund.id}`);
    res.json({ refund });
  } catch (error) {
    console.error('❌ Error canceling refund:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/refunds
 * الحصول على قائمة الاستردادات
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const startingAfter = req.query.starting_after as string;
    const paymentIntentId = req.query.payment_intent as string;
    const chargeId = req.query.charge as string;

    const result = await refundService.listRefunds({
      limit,
      startingAfter,
      paymentIntentId,
      chargeId,
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Error listing refunds:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/refunds/payment-intent/:paymentIntentId
 * الحصول على استردادات Payment Intent معين
 */
router.get('/payment-intent/:paymentIntentId', async (req: Request, res: Response): Promise<void> => {
  try {
    const paymentIntentId = req.params.paymentIntentId as string;

    const refunds = await refundService.getRefundsForPaymentIntent(paymentIntentId);

    res.json({ refunds });
  } catch (error) {
    console.error('❌ Error fetching refunds for payment intent:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
