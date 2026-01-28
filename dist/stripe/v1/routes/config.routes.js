"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const router = (0, express_1.Router)();
/**
 * GET /api/config
 * إرجاع المفتاح العام والأسعار المتاحة
 */
router.get('/', async (_req, res) => {
    try {
        console.log('📤 Processing /config request');
        const prices = await __1.stripe.prices.list({
            limit: 10,
            active: true,
            expand: ['data.product'],
        });
        res.json({
            publishableKey: __1.config.stripe.publishableKey,
            prices: prices.data,
        });
    }
    catch (error) {
        console.error('❌ Error in /config:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/config/prices
 * إرجاع قائمة الأسعار فقط
 */
router.get('/prices', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const active = req.query.active !== 'false';
        const prices = await __1.stripe.prices.list({
            limit,
            active,
            expand: ['data.product'],
        });
        res.json({
            prices: prices.data,
            hasMore: prices.has_more,
        });
    }
    catch (error) {
        console.error('❌ Error fetching prices:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/config/products
 * إرجاع قائمة المنتجات
 */
router.get('/products', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const active = req.query.active !== 'false';
        const products = await __1.stripe.products.list({
            limit,
            active,
        });
        res.json({
            products: products.data,
            hasMore: products.has_more,
        });
    }
    catch (error) {
        console.error('❌ Error fetching products:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=config.routes.js.map