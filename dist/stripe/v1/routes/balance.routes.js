"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const router = (0, express_1.Router)();
/**
 * GET /api/balance
 * الحصول على الرصيد الحالي
 */
router.get('/', async (_req, res) => {
    try {
        const balance = await __1.balanceService.getBalance();
        res.json({ balance });
    }
    catch (error) {
        console.error('❌ Error fetching balance:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/balance/summary
 * الحصول على ملخص الرصيد حسب العملة
 */
router.get('/summary', async (req, res) => {
    try {
        const currency = req.query.currency || 'usd';
        const summary = await __1.balanceService.getBalanceSummary(currency);
        res.json({ summary });
    }
    catch (error) {
        console.error('❌ Error fetching balance summary:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/balance/transactions
 * الحصول على قائمة معاملات الرصيد
 */
router.get('/transactions', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const startingAfter = req.query.starting_after;
        const type = req.query.type;
        const payoutId = req.query.payout;
        const result = await __1.balanceService.listBalanceTransactions({
            limit,
            startingAfter,
            type,
            payoutId,
        });
        res.json(result);
    }
    catch (error) {
        console.error('❌ Error listing balance transactions:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/balance/transactions/:transactionId
 * الحصول على تفاصيل معاملة رصيد محددة
 */
router.get('/transactions/:transactionId', async (req, res) => {
    try {
        const transactionId = req.params.transactionId;
        const transaction = await __1.balanceService.getBalanceTransaction(transactionId);
        res.json({ transaction });
    }
    catch (error) {
        console.error('❌ Error fetching balance transaction:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
/**
 * GET /api/balance/stats
 * الحصول على إحصائيات المعاملات
 */
router.get('/stats', async (req, res) => {
    try {
        const startDate = req.query.start_date
            ? new Date(req.query.start_date)
            : undefined;
        const endDate = req.query.end_date
            ? new Date(req.query.end_date)
            : undefined;
        const maxRecords = parseInt(req.query.max_records) || 1000;
        const stats = await __1.balanceService.getTransactionStats(startDate, endDate, maxRecords);
        res.json({ stats });
    }
    catch (error) {
        console.error('❌ Error fetching transaction stats:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        res.status(400).json({ error: { message } });
    }
});
exports.default = router;
//# sourceMappingURL=balance.routes.js.map