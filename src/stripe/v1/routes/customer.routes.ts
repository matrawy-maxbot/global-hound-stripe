import { Router, Request, Response } from 'express';
import { customerService, config } from '..';
import { validateBody, createCustomerSchema, updateCustomerSchema } from '../middleware/validation.middleware';
import { validateOwnership, requireAdmin } from '../middleware/auth.middleware';

const router = Router();

/**
 * POST /api/customers
 * إنشاء عميل جديد
 */
router.post(
  '/',
  validateBody(createCustomerSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, name, phone, description, address, metadata } = req.body;

      const customer = await customerService.createCustomer({
        email,
        name,
        phone,
        description,
        address,
        metadata: { ...metadata, source: 'web' },
      });

      // حفظ معرف العميل في Cookie
      res.cookie('customer', customer.id, {
        httpOnly: config.cookie.httpOnly,
        secure: config.cookie.secure,
        sameSite: config.cookie.sameSite,
        path: '/',
        maxAge: config.cookie.maxAge,
      });

      console.log(`✅ Customer created: ${customer.id}`);
      res.status(201).json({ customer });
    } catch (error) {
      console.error('❌ Error creating customer:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/customers/:customerId
 * الحصول على بيانات عميل محدد
 */
router.get(
  '/:customerId',
  validateOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.params.customerId as string;

      const customer = await customerService.getCustomer(customerId);

      res.json({ customer });
    } catch (error) {
      console.error('❌ Error fetching customer:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/customers
 * الحصول على قائمة العملاء (للأدمن فقط)
 */
router.get(
  '/',
  requireAdmin(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const startingAfter = req.query.starting_after as string;
      const email = req.query.email as string;

      const result = await customerService.listCustomers({
        limit,
        startingAfter,
        email,
      });

      res.json(result);
    } catch (error) {
      console.error('❌ Error listing customers:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * PUT /api/customers/:customerId
 * تحديث بيانات عميل
 */
router.put(
  '/:customerId',
  validateOwnership(),
  validateBody(updateCustomerSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.params.customerId as string;
      const { email, name, phone, description, address, metadata } = req.body;

      const customer = await customerService.updateCustomer(customerId, {
        email,
        name,
        phone,
        description,
        address,
        metadata,
      });

      console.log(`✅ Customer updated: ${customer.id}`);
      res.json({ customer });
    } catch (error) {
      console.error('❌ Error updating customer:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * DELETE /api/customers/:customerId
 * حذف عميل
 */
router.delete(
  '/:customerId',
  validateOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.params.customerId as string;

      const result = await customerService.deleteCustomer(customerId);

      console.log(`✅ Customer deleted: ${customerId}`);
      res.json(result);
    } catch (error) {
      console.error('❌ Error deleting customer:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/customers/:customerId/payment-methods
 * الحصول على طرق الدفع للعميل
 */
router.get(
  '/:customerId/payment-methods',
  validateOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.params.customerId as string;
      const type = (req.query.type as string) || 'card';

      const paymentMethods = await customerService.listPaymentMethods(customerId, type as any);

      res.json({ paymentMethods });
    } catch (error) {
      console.error('❌ Error fetching payment methods:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * POST /api/customers/:customerId/payment-methods
 * ربط طريقة دفع بعميل
 */
router.post(
  '/:customerId/payment-methods',
  validateOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const customerId = req.params.customerId as string;
      const { paymentMethodId, setAsDefault } = req.body;

      if (!paymentMethodId) {
        res.status(400).json({ error: { message: 'Payment method ID is required' } });
        return;
      }

      const paymentMethod = await customerService.attachPaymentMethod(
        customerId,
        paymentMethodId,
        setAsDefault
      );

      console.log(`✅ Payment method attached: ${paymentMethod.id}`);
      res.json({ paymentMethod });
    } catch (error) {
      console.error('❌ Error attaching payment method:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * DELETE /api/customers/:customerId/payment-methods/:paymentMethodId
 * فصل طريقة دفع عن عميل
 */
router.delete(
  '/:customerId/payment-methods/:paymentMethodId',
  validateOwnership(),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const paymentMethodId = req.params.paymentMethodId as string;

      const paymentMethod = await customerService.detachPaymentMethod(paymentMethodId);

      console.log(`✅ Payment method detached: ${paymentMethod.id}`);
      res.json({ paymentMethod });
    } catch (error) {
      console.error('❌ Error detaching payment method:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: { message } });
    }
  }
);

/**
 * GET /api/customers/me
 * الحصول على بيانات العميل الحالي من Cookie
 */
router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const customerId = req.cookies?.['customer'];

    if (!customerId) {
      res.status(401).json({ error: { message: 'Not authenticated' } });
      return;
    }

    const customer = await customerService.getCustomer(customerId);

    res.json({ customer });
  } catch (error) {
    console.error('❌ Error fetching current customer:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
