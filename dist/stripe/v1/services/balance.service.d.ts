import { SupportedCurrency } from '../config/stripe.config';
import { FormattedBalance, BalanceTransaction, ListTransactionsOptions } from '../types';
/**
 * خدمة إدارة الرصيد في Stripe
 * تتيح الاطلاع على الرصيد المتاح والمعلق والمعاملات
 */
declare class BalanceService {
    /**
     * الحصول على الرصيد الحالي للحساب
     */
    getBalance(): Promise<FormattedBalance>;
    /**
     * الحصول على معاملة رصيد محددة
     */
    getBalanceTransaction(transactionId: string): Promise<BalanceTransaction>;
    /**
     * الحصول على قائمة معاملات الرصيد
     */
    listBalanceTransactions(options?: ListTransactionsOptions): Promise<{
        transactions: BalanceTransaction[];
        hasMore: boolean;
        totalCount?: number;
    }>;
    /**
     * الحصول على ملخص الرصيد حسب العملة
     */
    getBalanceSummary(currency?: SupportedCurrency): Promise<{
        available: number;
        pending: number;
        total: number;
        currency: string;
        formatted: {
            available: string;
            pending: string;
            total: string;
        };
    }>;
    /**
     * الحصول على إحصائيات المعاملات
     * @param startDate تاريخ البداية (اختياري)
     * @param endDate تاريخ النهاية (اختياري)
     * @param maxRecords الحد الأقصى للسجلات (افتراضي: 1000، أقصى: 10000)
     */
    getTransactionStats(startDate?: Date, endDate?: Date, maxRecords?: number): Promise<{
        totalTransactions: number;
        totalAmount: number;
        totalFees: number;
        netAmount: number;
        byType: Record<string, {
            count: number;
            amount: number;
        }>;
        isComplete: boolean;
    }>;
    /**
     * البحث في معاملات الرصيد
     */
    searchTransactions(query: {
        type?: string;
        minAmount?: number;
        maxAmount?: number;
        currency?: string;
        startDate?: Date;
        endDate?: Date;
        limit?: number;
    }): Promise<BalanceTransaction[]>;
    /**
     * تنسيق بيانات الرصيد
     */
    private formatBalance;
    /**
     * تنسيق معاملة الرصيد
     */
    private formatBalanceTransaction;
}
export declare const balanceService: BalanceService;
export { BalanceService };
export default balanceService;
//# sourceMappingURL=balance.service.d.ts.map