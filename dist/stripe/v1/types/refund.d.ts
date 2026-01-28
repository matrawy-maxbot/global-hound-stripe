/**
 * أسباب الاسترداد
 */
export declare enum RefundReason {
    DUPLICATE = "duplicate",
    FRAUDULENT = "fraudulent",
    REQUESTED_BY_CUSTOMER = "requested_by_customer"
}
/**
 * حالات الاسترداد
 */
export declare enum RefundStatus {
    PENDING = "pending",
    REQUIRES_ACTION = "requires_action",
    SUCCEEDED = "succeeded",
    FAILED = "failed",
    CANCELED = "canceled"
}
/**
 * واجهة إنشاء استرداد
 */
export interface CreateRefundData {
    paymentIntentId?: string;
    chargeId?: string;
    amount?: number;
    reason?: RefundReason;
    metadata?: Record<string, string>;
    refundApplicationFee?: boolean;
    reverseTransfer?: boolean;
    instructionsEmail?: string;
}
/**
 * واجهة تحديث الاسترداد
 */
export interface UpdateRefundData {
    metadata?: Record<string, string>;
}
/**
 * واجهة الاسترداد المُنسق
 */
export interface FormattedRefund {
    id: string;
    amount: number;
    amountFormatted: string;
    currency: string;
    chargeId: string | null;
    paymentIntentId: string | null;
    reason: string | null;
    status: RefundStatus;
    failureReason: string | null;
    metadata: Record<string, string>;
    created: Date;
    receiptNumber: string | null;
    sourceTransferReversal: string | null;
    transferReversal: string | null;
}
/**
 * خيارات قائمة الاستردادات
 */
export interface ListRefundsOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    chargeId?: string;
    paymentIntentId?: string;
    created?: {
        gt?: number;
        gte?: number;
        lt?: number;
        lte?: number;
    };
}
//# sourceMappingURL=refund.d.ts.map