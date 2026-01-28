import { RefundReason, RefundStatus, CreateRefundData, UpdateRefundData, FormattedRefund, ListRefundsOptions } from '../types';
/**
 * خدمة إدارة الاستردادات في Stripe
 * تتيح إنشاء وإدارة استردادات المدفوعات
 */
declare class RefundService {
    /**
     * إنشاء استرداد جديد
     */
    createRefund(data: CreateRefundData): Promise<FormattedRefund>;
    /**
     * استرداد كامل المبلغ لـ Payment Intent
     */
    refundPaymentIntent(paymentIntentId: string, reason?: RefundReason, metadata?: Record<string, string>): Promise<FormattedRefund>;
    /**
     * استرداد جزئي لـ Payment Intent
     */
    partialRefund(paymentIntentId: string, amount: number, reason?: RefundReason, metadata?: Record<string, string>): Promise<FormattedRefund>;
    /**
     * الحصول على استرداد بواسطة المعرف
     */
    getRefund(refundId: string): Promise<FormattedRefund>;
    /**
     * تحديث الاسترداد
     */
    updateRefund(refundId: string, data: UpdateRefundData): Promise<FormattedRefund>;
    /**
     * إلغاء استرداد (فقط للاستردادات المعلقة)
     */
    cancelRefund(refundId: string): Promise<FormattedRefund>;
    /**
     * الحصول على قائمة الاستردادات
     */
    listRefunds(options?: ListRefundsOptions): Promise<{
        refunds: FormattedRefund[];
        hasMore: boolean;
    }>;
    /**
     * الحصول على استردادات Payment Intent معين
     */
    getRefundsForPaymentIntent(paymentIntentId: string): Promise<FormattedRefund[]>;
    /**
     * الحصول على استردادات Charge معين
     */
    getRefundsForCharge(chargeId: string): Promise<FormattedRefund[]>;
    /**
     * حساب المبلغ المتبقي القابل للاسترداد
     */
    getRefundableAmount(paymentIntentId: string): Promise<{
        originalAmount: number;
        refundedAmount: number;
        refundableAmount: number;
        currency: string;
        formatted: {
            original: string;
            refunded: string;
            refundable: string;
        };
    }>;
    /**
     * التحقق من إمكانية الاسترداد
     */
    canRefund(paymentIntentId: string, amount?: number): Promise<{
        canRefund: boolean;
        reason?: string;
        maxRefundableAmount: number;
    }>;
    /**
     * إحصائيات الاستردادات
     */
    getRefundStats(startDate?: Date, endDate?: Date): Promise<{
        totalRefunds: number;
        totalAmount: number;
        byStatus: Record<RefundStatus, number>;
        byReason: Record<string, number>;
    }>;
    /**
     * تنسيق بيانات الاسترداد
     */
    private formatRefund;
}
export declare const refundService: RefundService;
export { RefundService };
export default refundService;
//# sourceMappingURL=refund.service.d.ts.map