"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BalanceService = exports.balanceService = void 0;
const stripe_client_1 = require("../stripe.client");
const error_handler_1 = require("../utils/error-handler");
const currency_1 = require("../utils/currency");
/**
 * خدمة إدارة الرصيد في Stripe
 * تتيح الاطلاع على الرصيد المتاح والمعلق والمعاملات
 */
class BalanceService {
    /**
     * الحصول على الرصيد الحالي للحساب
     */
    async getBalance() {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const balance = await stripe_client_1.stripe.balance.retrieve();
            return this.formatBalance(balance);
        });
    }
    /**
     * الحصول على معاملة رصيد محددة
     */
    async getBalanceTransaction(transactionId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!transactionId) {
                throw new Error('Transaction ID is required');
            }
            const transaction = await stripe_client_1.stripe.balanceTransactions.retrieve(transactionId);
            return this.formatBalanceTransaction(transaction);
        });
    }
    /**
     * الحصول على قائمة معاملات الرصيد
     */
    async listBalanceTransactions(options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: options.limit || 20,
            };
            if (options.startingAfter)
                params.starting_after = options.startingAfter;
            if (options.endingBefore)
                params.ending_before = options.endingBefore;
            if (options.type)
                params.type = options.type;
            if (options.payoutId)
                params.payout = options.payoutId;
            if (options.source)
                params.source = options.source;
            if (options.created)
                params.created = options.created;
            const transactions = await stripe_client_1.stripe.balanceTransactions.list(params);
            return {
                transactions: transactions.data.map((t) => this.formatBalanceTransaction(t)),
                hasMore: transactions.has_more,
            };
        });
    }
    /**
     * الحصول على ملخص الرصيد حسب العملة
     */
    async getBalanceSummary(currency) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const balance = await stripe_client_1.stripe.balance.retrieve();
            const targetCurrency = currency || 'usd';
            const available = balance.available.find((b) => b.currency.toLowerCase() === targetCurrency.toLowerCase());
            const pending = balance.pending.find((b) => b.currency.toLowerCase() === targetCurrency.toLowerCase());
            const availableAmount = available?.amount || 0;
            const pendingAmount = pending?.amount || 0;
            const totalAmount = availableAmount + pendingAmount;
            return {
                available: (0, currency_1.fromSmallestUnit)(availableAmount, targetCurrency),
                pending: (0, currency_1.fromSmallestUnit)(pendingAmount, targetCurrency),
                total: (0, currency_1.fromSmallestUnit)(totalAmount, targetCurrency),
                currency: targetCurrency.toUpperCase(),
                formatted: {
                    available: (0, currency_1.formatAmount)(availableAmount, targetCurrency),
                    pending: (0, currency_1.formatAmount)(pendingAmount, targetCurrency),
                    total: (0, currency_1.formatAmount)(totalAmount, targetCurrency),
                },
            };
        });
    }
    /**
     * الحصول على إحصائيات المعاملات
     * @param startDate تاريخ البداية (اختياري)
     * @param endDate تاريخ النهاية (اختياري)
     * @param maxRecords الحد الأقصى للسجلات (افتراضي: 1000، أقصى: 10000)
     */
    async getTransactionStats(startDate, endDate, maxRecords = 1000) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const created = {};
            if (startDate) {
                created.gte = Math.floor(startDate.getTime() / 1000);
            }
            if (endDate) {
                created.lte = Math.floor(endDate.getTime() / 1000);
            }
            // تحديد الحد الأقصى (لا يتجاوز 10000)
            const effectiveMaxRecords = Math.min(maxRecords, 10000);
            // جلب جميع المعاملات
            const allTransactions = [];
            let hasMore = true;
            let startingAfter;
            while (hasMore && allTransactions.length < effectiveMaxRecords) {
                const params = {
                    limit: 100,
                    ...(Object.keys(created).length > 0 && { created }),
                    ...(startingAfter && { starting_after: startingAfter }),
                };
                const batch = await stripe_client_1.stripe.balanceTransactions.list(params);
                allTransactions.push(...batch.data);
                hasMore = batch.has_more;
                if (batch.data.length > 0) {
                    startingAfter = batch.data[batch.data.length - 1].id;
                }
            }
            // حساب الإحصائيات
            const stats = {
                totalTransactions: allTransactions.length,
                totalAmount: 0,
                totalFees: 0,
                netAmount: 0,
                byType: {},
                isComplete: !hasMore, // إذا لم يكن هناك المزيد، فقد جلبنا كل شيء
            };
            for (const transaction of allTransactions) {
                stats.totalAmount += transaction.amount;
                stats.totalFees += transaction.fee;
                stats.netAmount += transaction.net;
                if (!stats.byType[transaction.type]) {
                    stats.byType[transaction.type] = { count: 0, amount: 0 };
                }
                stats.byType[transaction.type].count++;
                stats.byType[transaction.type].amount += transaction.amount;
            }
            return stats;
        });
    }
    /**
     * البحث في معاملات الرصيد
     */
    async searchTransactions(query) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: query.limit || 100,
            };
            if (query.type)
                params.type = query.type;
            if (query.currency)
                params.currency = query.currency.toLowerCase();
            if (query.startDate || query.endDate) {
                params.created = {};
                if (query.startDate) {
                    params.created.gte = Math.floor(query.startDate.getTime() / 1000);
                }
                if (query.endDate) {
                    params.created.lte = Math.floor(query.endDate.getTime() / 1000);
                }
            }
            const transactions = await stripe_client_1.stripe.balanceTransactions.list(params);
            // تصفية إضافية حسب المبلغ (Stripe لا يدعم التصفية بالمبلغ مباشرة)
            let filtered = transactions.data;
            if (query.minAmount !== undefined) {
                filtered = filtered.filter((t) => t.amount >= query.minAmount);
            }
            if (query.maxAmount !== undefined) {
                filtered = filtered.filter((t) => t.amount <= query.maxAmount);
            }
            return filtered.map((t) => this.formatBalanceTransaction(t));
        });
    }
    /**
     * تنسيق بيانات الرصيد
     */
    formatBalance(balance) {
        const formatAmounts = (amounts) => {
            return amounts.map((item) => ({
                amount: item.amount,
                currency: item.currency.toUpperCase(),
                formatted: (0, currency_1.formatAmount)(item.amount, item.currency),
                sourceTypes: item.source_types,
            }));
        };
        return {
            available: formatAmounts(balance.available),
            pending: formatAmounts(balance.pending),
            connectReserved: balance.connect_reserved
                ? formatAmounts(balance.connect_reserved)
                : undefined,
            instantAvailable: balance.instant_available
                ? formatAmounts(balance.instant_available)
                : undefined,
            livemode: balance.livemode,
        };
    }
    /**
     * تنسيق معاملة الرصيد
     */
    formatBalanceTransaction(transaction) {
        return {
            id: transaction.id,
            amount: transaction.amount,
            currency: transaction.currency.toUpperCase(),
            description: transaction.description,
            fee: transaction.fee,
            net: transaction.net,
            type: transaction.type,
            status: transaction.status,
            created: new Date(transaction.created * 1000),
            availableOn: new Date(transaction.available_on * 1000),
            source: typeof transaction.source === 'string' ? transaction.source : transaction.source?.id || null,
            reportingCategory: transaction.reporting_category,
        };
    }
}
exports.BalanceService = BalanceService;
// تصدير instance واحد (Singleton)
exports.balanceService = new BalanceService();
exports.default = exports.balanceService;
//# sourceMappingURL=balance.service.js.map