/**
 * واجهة الرصيد المُنسق
 */
export interface FormattedBalance {
    available: BalanceAmount[];
    pending: BalanceAmount[];
    connectReserved?: BalanceAmount[];
    instantAvailable?: BalanceAmount[];
    livemode: boolean;
}
/**
 * واجهة مبلغ الرصيد
 */
export interface BalanceAmount {
    amount: number;
    currency: string;
    formatted: string;
    sourceTypes?: {
        card?: number;
        bank_account?: number;
        fpx?: number;
    };
}
/**
 * واجهة معاملة الرصيد
 */
export interface BalanceTransaction {
    id: string;
    amount: number;
    currency: string;
    description: string | null;
    fee: number;
    net: number;
    type: string;
    status: string;
    created: Date;
    availableOn: Date;
    source: string | null;
    reportingCategory: string;
}
/**
 * خيارات قائمة المعاملات
 */
export interface ListTransactionsOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    type?: string;
    payoutId?: string;
    source?: string;
    created?: {
        gt?: number;
        gte?: number;
        lt?: number;
        lte?: number;
    };
}
//# sourceMappingURL=balance.d.ts.map