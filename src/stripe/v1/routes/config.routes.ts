import { Router, Request, Response } from 'express';
import { stripe, config } from '..';

const router = Router();

/**
 * GET /api/config
 * إرجاع المفتاح العام والأسعار المتاحة
 */
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    console.log('📤 Processing /config request');

    const prices = await stripe.prices.list({
      limit: 10,
      active: true,
      expand: ['data.product'],
    });

    res.json({
      publishableKey: config.stripe.publishableKey,
      prices: prices.data,
    });
  } catch (error) {
    console.error('❌ Error in /config:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/config/prices
 * إرجاع قائمة الأسعار فقط
 */
router.get('/prices', async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const active = req.query.active !== 'false';

    const prices = await stripe.prices.list({
      limit,
      active,
      expand: ['data.product'],
    });

    res.json({
      prices: prices.data,
      hasMore: prices.has_more,
    });
  } catch (error) {
    console.error('❌ Error fetching prices:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/config/products
 * إرجاع قائمة المنتجات
 */
router.get('/products', async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const active = req.query.active !== 'false';

    const products = await stripe.products.list({
      limit,
      active,
    });

    res.json({
      products: products.data,
      hasMore: products.has_more,
    });
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
