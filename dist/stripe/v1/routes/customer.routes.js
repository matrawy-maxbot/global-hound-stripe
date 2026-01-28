"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const validation_middleware_1 = require("../middleware/validation.middleware");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
/**
 * POST /api/customers
 * إنشاء عميل جديد
 */
router.post('/', (0, validation_middleware_1.validateBody)(validation_middleware_1.createCustomerSchema), async (req, res) => {
    try {
        const { email, name, phone, description, address, metadata } = req.body;
        const customer = await __1.customerService.createCustomer({
            email,
            name,
            phone,
            description,
            address,
            metadata: { ...metadata, source: 'web' },
        });
        // حفظ معرف العميل في Cookie
        res.cookie('customer', customer.id, {
            httpOnly: __1.config.cookie.httpOnly,
            secure: __1.config.cookie.secure,
            sameSite: __1.config.cookie.sameSite,
            path: '/',
            maxAge: __1.config.cookie.maxAge,
        });
        console.log(`✅ Customer created: ${customer.id}`);
        res.status(201).json({ customer });
    }
    catch (error) {
        console.error('❌ Error creating customer:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/customers/:customerId
 * الحصول على بيانات عميل محدد
 */
router.get('/:customerId', (0, auth_middleware_1.validateOwnership)(), async (req, res) => {
    try {
        const customerId = req.params.customerId;
        const customer = await __1.customerService.getCustomer(customerId);
        res.json({ customer });
    }
    catch (error) {
        console.error('❌ Error fetching customer:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/customers
 * الحصول على قائمة العملاء (للأدمن فقط)
 */
router.get('/', (0, auth_middleware_1.requireAdmin)(), async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const startingAfter = req.query.starting_after;
        const email = req.query.email;
        const result = await __1.customerService.listCustomers({
            limit,
            startingAfter,
            email,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing customers:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * PUT /api/customers/:customerId
 * تحديث بيانات عميل
 */
router.put('/:customerId', (0, auth_middleware_1.validateOwnership)(), (0, validation_middleware_1.validateBody)(validation_middleware_1.updateCustomerSchema), async (req, res) => {
    try {
        const customerId = req.params.customerId;
        const { email, name, phone, description, address, metadata } = req.body;
        const customer = await __1.customerService.updateCustomer(customerId, {
            email,
            name,
            phone,
            description,
            address,
            metadata,
        });
        console.log(`✅ Customer updated: ${customer.id}`);
        res.json({ customer });
    }
    catch (error) {
        console.error('❌ Error updating customer:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * DELETE /api/customers/:customerId
 * حذف عميل
 */
router.delete('/:customerId', (0, auth_middleware_1.validateOwnership)(), async (req, res) => {
    try {
        const customerId = req.params.customerId;
        const result = await __1.customerService.deleteCustomer(customerId);
        console.log(`✅ Customer deleted: ${customerId}`);
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error deleting customer:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/customers/:customerId/payment-methods
 * الحصول على طرق الدفع للعميل
 */
router.get('/:customerId/payment-methods', (0, auth_middleware_1.validateOwnership)(), async (req, res) => {
    try {
        const customerId = req.params.customerId;
        const type = req.query.type || 'card';
        const paymentMethods = await __1.customerService.listPaymentMethods(customerId, type);
        res.json({ paymentMethods });
    }
    catch (error) {
        console.error('❌ Error fetching payment methods:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * POST /api/customers/:customerId/payment-methods
 * ربط طريقة دفع بعميل
 */
router.post('/:customerId/payment-methods', (0, auth_middleware_1.validateOwnership)(), async (req, res) => {
    try {
        const customerId = req.params.customerId;
        const { paymentMethodId, setAsDefault } = req.body;
        if (!paymentMethodId) {
            res.status(400).json({ error: { message: 'Payment method ID is required' } });
            return;
        }
        const paymentMethod = await __1.customerService.attachPaymentMethod(customerId, paymentMethodId, setAsDefault);
        console.log(`✅ Payment method attached: ${paymentMethod.id}`);
        res.json({ paymentMethod });
    }
    catch (error) {
        console.error('❌ Error attaching payment method:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * DELETE /api/customers/:customerId/payment-methods/:paymentMethodId
 * فصل طريقة دفع عن عميل
 */
router.delete('/:customerId/payment-methods/:paymentMethodId', (0, auth_middleware_1.validateOwnership)(), async (req, res) => {
    try {
        const paymentMethodId = req.params.paymentMethodId;
        const paymentMethod = await __1.customerService.detachPaymentMethod(paymentMethodId);
        console.log(`✅ Payment method detached: ${paymentMethod.id}`);
        res.json({ paymentMethod });
    }
    catch (error) {
        console.error('❌ Error detaching payment method:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/customers/me
 * الحصول على بيانات العميل الحالي من Cookie
 */
router.get('/me', async (req, res) => {
    try {
        const customerId = req.cookies?.['customer'];
        if (!customerId) {
            res.status(401).json({ error: { message: 'Not authenticated' } });
            return;
        }
        const customer = await __1.customerService.getCustomer(customerId);
        res.json({ customer });
    }
    catch (error) {
        console.error('❌ Error fetching current customer:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=customer.routes.js.map