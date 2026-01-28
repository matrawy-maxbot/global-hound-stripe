import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { handleStripeError, withErrorHandling } from '../utils/error-handler';
import { generateIdempotencyKey } from '../utils/idempotency';
import { fromSmallestUnit, formatAmount } from '../utils/currency';
import { SupportedCurrency } from '../config/stripe.config';
import {
  RefundReason,
  RefundStatus,
  CreateRefundData,
  UpdateRefundData,
  FormattedRefund,
  ListRefundsOptions,
} from '../types';

/**
 * خدمة إدارة الاستردادات في Stripe
 * تتيح إنشاء وإدارة استردادات المدفوعات
 */
class RefundService {
  /**
   * إنشاء استرداد جديد
   */
  async createRefund(data: CreateRefundData): Promise<FormattedRefund> {
    return withErrorHandling(async () => {
      if (!data.paymentIntentId && !data.chargeId) {
        throw new Error('Either paymentIntentId or chargeId is required');
      }

      const params: Stripe.RefundCreateParams = {
        metadata: data.metadata,
      };

      if (data.paymentIntentId) {
        params.payment_intent = data.paymentIntentId;
      }

      if (data.chargeId) {
        params.charge = data.chargeId;
      }

      if (data.amount !== undefined) {
        params.amount = data.amount;
      }

      if (data.reason) {
        params.reason = data.reason;
      }

      if (data.refundApplicationFee !== undefined) {
        params.refund_application_fee = data.refundApplicationFee;
      }

      if (data.reverseTransfer !== undefined) {
        params.reverse_transfer = data.reverseTransfer;
      }

      if (data.instructionsEmail) {
        params.instructions_email = data.instructionsEmail;
      }

      const refund = await stripe.refunds.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Refund created: ${refund.id}`);
      return this.formatRefund(refund);
    });
  }

  /**
   * استرداد كامل المبلغ لـ Payment Intent
   */
  async refundPaymentIntent(
    paymentIntentId: string,
    reason?: RefundReason,
    metadata?: Record<string, string>
  ): Promise<FormattedRefund> {
    return this.createRefund({
      paymentIntentId,
      reason,
      metadata,
    });
  }

  /**
   * استرداد جزئي لـ Payment Intent
   */
  async partialRefund(
    paymentIntentId: string,
    amount: number,
    reason?: RefundReason,
    metadata?: Record<string, string>
  ): Promise<FormattedRefund> {
    return withErrorHandling(async () => {
      if (amount <= 0) {
        throw new Error('Refund amount must be greater than zero');
      }

      return this.createRefund({
        paymentIntentId,
        amount,
        reason,
        metadata,
      });
    });
  }

  /**
   * الحصول على استرداد بواسطة المعرف
   */
  async getRefund(refundId: string): Promise<FormattedRefund> {
    return withErrorHandling(async () => {
      if (!refundId) {
        throw new Error('Refund ID is required');
      }

      const refund = await stripe.refunds.retrieve(refundId);
      return this.formatRefund(refund);
    });
  }

  /**
   * تحديث الاسترداد
   */
  async updateRefund(
    refundId: string,
    data: UpdateRefundData
  ): Promise<FormattedRefund> {
    return withErrorHandling(async () => {
      if (!refundId) {
        throw new Error('Refund ID is required');
      }

      const params: Stripe.RefundUpdateParams = {};

      if (data.metadata) {
        params.metadata = data.metadata;
      }

      const refund = await stripe.refunds.update(refundId, params);

      console.log(`✅ Refund updated: ${refund.id}`);
      return this.formatRefund(refund);
    });
  }

  /**
   * إلغاء استرداد (فقط للاستردادات المعلقة)
   */
  async cancelRefund(refundId: string): Promise<FormattedRefund> {
    return withErrorHandling(async () => {
      if (!refundId) {
        throw new Error('Refund ID is required');
      }

      const refund = await stripe.refunds.cancel(refundId);

      console.log(`✅ Refund canceled: ${refund.id}`);
      return this.formatRefund(refund);
    });
  }

  /**
   * الحصول على قائمة الاستردادات
   */
  async listRefunds(
    options: ListRefundsOptions = {}
  ): Promise<{
    refunds: FormattedRefund[];
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.RefundListParams = {
        limit: options.limit || 20,
      };

      if (options.startingAfter) params.starting_after = options.startingAfter;
      if (options.endingBefore) params.ending_before = options.endingBefore;
      if (options.chargeId) params.charge = options.chargeId;
      if (options.paymentIntentId) params.payment_intent = options.paymentIntentId;
      if (options.created) params.created = options.created;

      const refunds = await stripe.refunds.list(params);

      return {
        refunds: refunds.data.map((r) => this.formatRefund(r)),
        hasMore: refunds.has_more,
      };
    });
  }

  /**
   * الحصول على استردادات Payment Intent معين
   */
  async getRefundsForPaymentIntent(
    paymentIntentId: string
  ): Promise<FormattedRefund[]> {
    return withErrorHandling(async () => {
      if (!paymentIntentId) {
        throw new Error('Payment Intent ID is required');
      }

      const result = await this.listRefunds({
        paymentIntentId,
        limit: 100,
      });

      return result.refunds;
    });
  }

  /**
   * الحصول على استردادات Charge معين
   */
  async getRefundsForCharge(chargeId: string): Promise<FormattedRefund[]> {
    return withErrorHandling(async () => {
      if (!chargeId) {
        throw new Error('Charge ID is required');
      }

      const result = await this.listRefunds({
        chargeId,
        limit: 100,
      });

      return result.refunds;
    });
  }

  /**
   * حساب المبلغ المتبقي القابل للاسترداد
   */
  async getRefundableAmount(paymentIntentId: string): Promise<{
    originalAmount: number;
    refundedAmount: number;
    refundableAmount: number;
    currency: string;
    formatted: {
      original: string;
      refunded: string;
      refundable: string;
    };
  }> {
    return withErrorHandling(async () => {
      if (!paymentIntentId) {
        throw new Error('Payment Intent ID is required');
      }

      // الحصول على Payment Intent
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      const currency = paymentIntent.currency as SupportedCurrency;

      // الحصول على جميع الاستردادات
      const refunds = await this.getRefundsForPaymentIntent(paymentIntentId);

      // حساب المبلغ المسترد
      const refundedAmount = refunds
        .filter((r) => r.status === RefundStatus.SUCCEEDED)
        .reduce((sum, r) => sum + r.amount, 0);

      const originalAmount = paymentIntent.amount;
      const refundableAmount = originalAmount - refundedAmount;

      return {
        originalAmount,
        refundedAmount,
        refundableAmount,
        currency: currency.toUpperCase(),
        formatted: {
          original: formatAmount(originalAmount, currency),
          refunded: formatAmount(refundedAmount, currency),
          refundable: formatAmount(refundableAmount, currency),
        },
      };
    });
  }

  /**
   * التحقق من إمكانية الاسترداد
   */
  async canRefund(
    paymentIntentId: string,
    amount?: number
  ): Promise<{
    canRefund: boolean;
    reason?: string;
    maxRefundableAmount: number;
  }> {
    return withErrorHandling(async () => {
      if (!paymentIntentId) {
        throw new Error('Payment Intent ID is required');
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      // التحقق من حالة الدفع
      if (paymentIntent.status !== 'succeeded') {
        return {
          canRefund: false,
          reason: `Payment Intent status is ${paymentIntent.status}. Only succeeded payments can be refunded.`,
          maxRefundableAmount: 0,
        };
      }

      // الحصول على المبلغ القابل للاسترداد
      const refundable = await this.getRefundableAmount(paymentIntentId);

      if (refundable.refundableAmount <= 0) {
        return {
          canRefund: false,
          reason: 'Payment has already been fully refunded.',
          maxRefundableAmount: 0,
        };
      }

      if (amount !== undefined && amount > refundable.refundableAmount) {
        return {
          canRefund: false,
          reason: `Requested amount (${amount}) exceeds refundable amount (${refundable.refundableAmount}).`,
          maxRefundableAmount: refundable.refundableAmount,
        };
      }

      return {
        canRefund: true,
        maxRefundableAmount: refundable.refundableAmount,
      };
    });
  }

  /**
   * إحصائيات الاستردادات
   */
  async getRefundStats(
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    totalRefunds: number;
    totalAmount: number;
    byStatus: Record<RefundStatus, number>;
    byReason: Record<string, number>;
  }> {
    return withErrorHandling(async () => {
      const created: Stripe.RefundListParams['created'] = {};

      if (startDate) {
        created.gte = Math.floor(startDate.getTime() / 1000);
      }
      if (endDate) {
        created.lte = Math.floor(endDate.getTime() / 1000);
      }

      // جلب جميع الاستردادات
      const allRefunds: Stripe.Refund[] = [];
      let hasMore = true;
      let startingAfter: string | undefined;

      while (hasMore && allRefunds.length < 1000) {
        const params: Stripe.RefundListParams = {
          limit: 100,
          ...(Object.keys(created).length > 0 && { created }),
          ...(startingAfter && { starting_after: startingAfter }),
        };

        const batch = await stripe.refunds.list(params);
        allRefunds.push(...batch.data);
        hasMore = batch.has_more;

        if (batch.data.length > 0) {
          startingAfter = batch.data[batch.data.length - 1].id;
        }
      }

      // حساب الإحصائيات
      const stats = {
        totalRefunds: allRefunds.length,
        totalAmount: 0,
        byStatus: {} as Record<RefundStatus, number>,
        byReason: {} as Record<string, number>,
      };

      for (const refund of allRefunds) {
        stats.totalAmount += refund.amount;

        const status = refund.status as RefundStatus;
        stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;

        const reason = refund.reason || 'not_specified';
        stats.byReason[reason] = (stats.byReason[reason] || 0) + 1;
      }

      return stats;
    });
  }

  /**
   * تنسيق بيانات الاسترداد
   */
  private formatRefund(refund: Stripe.Refund): FormattedRefund {
    const currency = refund.currency as SupportedCurrency;

    return {
      id: refund.id,
      amount: refund.amount,
      amountFormatted: formatAmount(refund.amount, currency),
      currency: currency.toUpperCase(),
      chargeId: typeof refund.charge === 'string' ? refund.charge : refund.charge?.id || null,
      paymentIntentId:
        typeof refund.payment_intent === 'string'
          ? refund.payment_intent
          : refund.payment_intent?.id || null,
      reason: refund.reason,
      status: refund.status as RefundStatus,
      failureReason: refund.failure_reason || null,
      metadata: (refund.metadata as Record<string, string>) || {},
      created: new Date(refund.created * 1000),
      receiptNumber: refund.receipt_number,
      sourceTransferReversal:
        typeof refund.source_transfer_reversal === 'string'
          ? refund.source_transfer_reversal
          : refund.source_transfer_reversal?.id || null,
      transferReversal:
        typeof refund.transfer_reversal === 'string'
          ? refund.transfer_reversal
          : refund.transfer_reversal?.id || null,
    };
  }
}

// تصدير instance واحد (Singleton)
export const refundService = new RefundService();

// تصدير الـ class للاختبارات
export { RefundService };

export default refundService;
