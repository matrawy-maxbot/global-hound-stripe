import { Router, Request, Response } from 'express';
import { balanceService } from '..';
import { SupportedCurrency } from '../config/stripe.config';

const router = Router();

/**
 * GET /api/balance
 * الحصول على الرصيد الحالي
 */
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const balance = await balanceService.getBalance();

    res.json({ balance });
  } catch (error) {
    console.error('❌ Error fetching balance:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/balance/summary
 * الحصول على ملخص الرصيد حسب العملة
 */
router.get('/summary', async (req: Request, res: Response): Promise<void> => {
  try {
    const currency = (req.query.currency as SupportedCurrency) || 'usd';

    const summary = await balanceService.getBalanceSummary(currency);

    res.json({ summary });
  } catch (error) {
    console.error('❌ Error fetching balance summary:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/balance/transactions
 * الحصول على قائمة معاملات الرصيد
 */
router.get('/transactions', async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const startingAfter = req.query.starting_after as string;
    const type = req.query.type as string;
    const payoutId = req.query.payout as string;

    const result = await balanceService.listBalanceTransactions({
      limit,
      startingAfter,
      type,
      payoutId,
    });

    res.json(result);
  } catch (error) {
    console.error('❌ Error listing balance transactions:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/balance/transactions/:transactionId
 * الحصول على تفاصيل معاملة رصيد محددة
 */
router.get('/transactions/:transactionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const transactionId = req.params.transactionId as string;

    const transaction = await balanceService.getBalanceTransaction(transactionId);

    res.json({ transaction });
  } catch (error) {
    console.error('❌ Error fetching balance transaction:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

/**
 * GET /api/balance/stats
 * الحصول على إحصائيات المعاملات
 */
router.get('/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.start_date
      ? new Date(req.query.start_date as string)
      : undefined;
    const endDate = req.query.end_date
      ? new Date(req.query.end_date as string)
      : undefined;
    const maxRecords = parseInt(req.query.max_records as string) || 1000;

    const stats = await balanceService.getTransactionStats(startDate, endDate, maxRecords);

    res.json({ stats });
  } catch (error) {
    console.error('❌ Error fetching transaction stats:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(400).json({ error: { message } });
  }
});

export default router;
