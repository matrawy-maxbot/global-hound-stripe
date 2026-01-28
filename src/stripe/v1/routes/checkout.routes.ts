import { Router, Request, Response } from 'express';
import { checkoutService, config } from '..';

const router = Router();

/**
 * POST /api/checkout/subscription
 * إنشاء Checkout Session للاشتراك
 */
router.post('/subscription', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];
    const { priceId, quantity, trialPeriodDays, metadata, allowPromotionCodes } = req.body;

    if (!customerId) {
      res.status(400).json({
        error: { message: 'Customer not found. Please register first.' },
      });
      return;
    }

    if (!priceId) {
      res.status(400).json({ error: { message: 'Price ID is required' } });
      return;
    }

    // تحديد URLs للنجاح والإلغاء
    const baseUrl = req.headers.origin || 'http://localhost:3000';
    const successUrl = `${baseUrl}/account?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/prices`;

    const session = await checkoutService.createSubscriptionCheckout({
      customerId,
      priceId,
      quantity,
      trialPeriodDays,
      metadata,
      allowPromotionCodes,
      successUrl,
      cancelUrl,
    });

    console.log(`✅ Checkout Session created: ${session.id}`);
    res.status(201).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('❌ Error creating checkout session:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * POST /api/checkout/payment
 * إنشاء Checkout Session للدفع لمرة واحدة
 */
router.post('/payment', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];
    const { lineItems, customerEmail, metadata } = req.body;

    if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
      res.status(400).json({ error: { message: 'Line items are required' } });
      return;
    }

    // تحديد URLs للنجاح والإلغاء
    const baseUrl = req.headers.origin || 'http://localhost:3000';
    const successUrl = `${baseUrl}/account?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/prices`;

    const session = await checkoutService.createPaymentCheckout({
      customerId,
      customerEmail,
      lineItems,
      metadata,
      successUrl,
      cancelUrl,
    });

    console.log(`✅ Payment Checkout Session created: ${session.id}`);
    res.status(201).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('❌ Error creating payment checkout session:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/checkout/:sessionId
 * الحصول على تفاصيل Checkout Session
 */
router.get('/:sessionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const sessionId = req.params.sessionId as string;

    const session = await checkoutService.getCheckoutSession(sessionId);

    res.json({ session });
  } catch (error) {
    console.error('❌ Error fetching checkout session:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * POST /api/checkout/:sessionId/expire
 * إلغاء Checkout Session
 */
router.post('/:sessionId/expire', async (req: Request, res: Response): Promise<void> => {
  try {
    const sessionId = req.params.sessionId as string;

    const session = await checkoutService.expireCheckoutSession(sessionId);

    console.log(`✅ Checkout Session expired: ${session.id}`);
    res.json({ session });
  } catch (error) {
    console.error('❌ Error expiring checkout session:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/checkout
 * الحصول على قائمة Checkout Sessions للعميل الحالي
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];
    const status = req.query.status as 'open' | 'complete' | 'expired' | undefined;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await checkoutService.listCheckoutSessions({
      customerId,
      status,
      limit,
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Error listing checkout sessions:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
