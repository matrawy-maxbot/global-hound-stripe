"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentIntentService = exports.paymentIntentService = void 0;
const stripe_client_1 = require("../stripe.client");
const error_handler_1 = require("../utils/error-handler");
const idempotency_1 = require("../utils/idempotency");
const currency_1 = require("../utils/currency");
const stripe_config_1 = require("../config/stripe.config");
const types_1 = require("../types");
/**
 * خدمة إدارة Payment Intents في Stripe
 * تتيح إنشاء وإدارة عمليات الدفع
 */
class PaymentIntentService {
    /**
     * إنشاء Payment Intent جديد
     */
    async createPaymentIntent(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            // التحقق من صحة العملة
            if (!(0, currency_1.isValidCurrency)(data.currency)) {
                throw new Error(`Invalid currency: ${data.currency}. Supported currencies: ${stripe_config_1.SUPPORTED_CURRENCIES.join(', ')}`);
            }
            // التحقق من المبلغ
            (0, currency_1.validateAmount)(data.amount, data.currency);
            const params = {
                amount: (0, currency_1.toSmallestUnit)(data.amount, data.currency),
                currency: data.currency,
                payment_method_types: data.paymentMethodTypes || ['card'],
                metadata: data.metadata,
            };
            if (data.customerId)
                params.customer = data.customerId;
            if (data.paymentMethodId)
                params.payment_method = data.paymentMethodId;
            if (data.description)
                params.description = data.description;
            if (data.receiptEmail)
                params.receipt_email = data.receiptEmail;
            if (data.captureMethod)
                params.capture_method = data.captureMethod;
            if (data.setupFutureUsage)
                params.setup_future_usage = data.setupFutureUsage;
            if (data.confirm !== undefined)
                params.confirm = data.confirm;
            if (data.returnUrl)
                params.return_url = data.returnUrl;
            if (data.statementDescriptor)
                params.statement_descriptor = data.statementDescriptor;
            if (data.statementDescriptorSuffix)
                params.statement_descriptor_suffix = data.statementDescriptorSuffix;
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.create(params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Payment Intent created: ${paymentIntent.id}`);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * إنشاء Payment Intent بسيط (للاستخدام السريع)
     */
    async createSimplePaymentIntent(amount, currency, customerId) {
        return this.createPaymentIntent({
            amount,
            currency,
            customerId,
        });
    }
    /**
     * الحصول على Payment Intent بواسطة المعرف
     */
    async getPaymentIntent(paymentIntentId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.retrieve(paymentIntentId);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * تحديث Payment Intent
     */
    async updatePaymentIntent(paymentIntentId, data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            const params = {};
            if (data.amount !== undefined && data.currency) {
                (0, currency_1.validateAmount)(data.amount, data.currency);
                params.amount = (0, currency_1.toSmallestUnit)(data.amount, data.currency);
                params.currency = data.currency;
            }
            if (data.customerId !== undefined)
                params.customer = data.customerId;
            if (data.paymentMethodId !== undefined)
                params.payment_method = data.paymentMethodId;
            if (data.description !== undefined)
                params.description = data.description;
            if (data.metadata !== undefined)
                params.metadata = data.metadata;
            if (data.receiptEmail !== undefined)
                params.receipt_email = data.receiptEmail;
            if (data.setupFutureUsage !== undefined)
                params.setup_future_usage = data.setupFutureUsage;
            if (data.statementDescriptor !== undefined)
                params.statement_descriptor = data.statementDescriptor;
            if (data.statementDescriptorSuffix !== undefined)
                params.statement_descriptor_suffix = data.statementDescriptorSuffix;
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.update(paymentIntentId, params);
            console.log(`✅ Payment Intent updated: ${paymentIntent.id}`);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * تأكيد Payment Intent
     */
    async confirmPaymentIntent(paymentIntentId, options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            const params = {};
            if (options.paymentMethodId)
                params.payment_method = options.paymentMethodId;
            if (options.returnUrl)
                params.return_url = options.returnUrl;
            if (options.receiptEmail)
                params.receipt_email = options.receiptEmail;
            if (options.setupFutureUsage)
                params.setup_future_usage = options.setupFutureUsage;
            if (options.mandateData)
                params.mandate_data = options.mandateData;
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.confirm(paymentIntentId, params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Payment Intent confirmed: ${paymentIntent.id}`);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * التقاط Payment Intent (للـ Manual Capture)
     */
    async capturePaymentIntent(paymentIntentId, amountToCapture) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            const params = {};
            if (amountToCapture !== undefined) {
                params.amount_to_capture = amountToCapture;
            }
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.capture(paymentIntentId, params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Payment Intent captured: ${paymentIntent.id}`);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * إلغاء Payment Intent
     */
    async cancelPaymentIntent(paymentIntentId, cancellationReason) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            const params = {};
            if (cancellationReason) {
                params.cancellation_reason = cancellationReason;
            }
            const paymentIntent = await stripe_client_1.stripe.paymentIntents.cancel(paymentIntentId, params);
            console.log(`✅ Payment Intent canceled: ${paymentIntent.id}`);
            return this.formatPaymentIntent(paymentIntent);
        });
    }
    /**
     * الحصول على قائمة Payment Intents
     */
    async listPaymentIntents(options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: options.limit || 20,
            };
            if (options.startingAfter)
                params.starting_after = options.startingAfter;
            if (options.endingBefore)
                params.ending_before = options.endingBefore;
            if (options.customerId)
                params.customer = options.customerId;
            if (options.created)
                params.created = options.created;
            const paymentIntents = await stripe_client_1.stripe.paymentIntents.list(params);
            return {
                paymentIntents: paymentIntents.data.map((pi) => this.formatPaymentIntent(pi)),
                hasMore: paymentIntents.has_more,
            };
        });
    }
    /**
     * البحث في Payment Intents
     */
    async searchPaymentIntents(query) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!query) {
                throw new Error('Search query is required');
            }
            const result = await stripe_client_1.stripe.paymentIntents.search({
                query: query,
                limit: 100,
            });
            return result.data.map((pi) => this.formatPaymentIntent(pi));
        });
    }
    /**
     * الحصول على Payment Intents لعميل معين
     */
    async getPaymentIntentsForCustomer(customerId, limit = 20) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const result = await this.listPaymentIntents({
                customerId,
                limit,
            });
            return result.paymentIntents;
        });
    }
    /**
     * إعادة المحاولة لـ Payment Intent فاشل
     */
    async retryPaymentIntent(paymentIntentId, paymentMethodId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentIntentId) {
                throw new Error('Payment Intent ID is required');
            }
            // الحصول على Payment Intent الحالي
            const currentPI = await stripe_client_1.stripe.paymentIntents.retrieve(paymentIntentId);
            // التحقق من إمكانية إعادة المحاولة
            if (currentPI.status !== 'requires_payment_method' &&
                currentPI.status !== 'requires_confirmation') {
                throw new Error(`Cannot retry Payment Intent with status: ${currentPI.status}`);
            }
            // تأكيد مع طريقة دفع جديدة إذا تم توفيرها
            if (paymentMethodId) {
                return this.confirmPaymentIntent(paymentIntentId, { paymentMethodId });
            }
            // إعادة التأكيد بطريقة الدفع الحالية
            return this.confirmPaymentIntent(paymentIntentId);
        });
    }
    /**
     * إنشاء Payment Intent مع Setup Future Usage
     */
    async createPaymentIntentForFutureUse(amount, currency, customerId, setupFutureUsage = 'off_session') {
        return this.createPaymentIntent({
            amount,
            currency,
            customerId,
            setupFutureUsage,
        });
    }
    /**
     * إحصائيات Payment Intents
     * @param startDate تاريخ البداية (اختياري)
     * @param endDate تاريخ النهاية (اختياري)
     * @param maxRecords الحد الأقصى للسجلات (افتراضي: 1000، أقصى: 10000)
     */
    async getPaymentIntentStats(startDate, endDate, maxRecords = 1000) {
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
            // جلب جميع Payment Intents
            const allPaymentIntents = [];
            let hasMore = true;
            let startingAfter;
            while (hasMore && allPaymentIntents.length < effectiveMaxRecords) {
                const params = {
                    limit: 100,
                    ...(Object.keys(created).length > 0 && { created }),
                    ...(startingAfter && { starting_after: startingAfter }),
                };
                const batch = await stripe_client_1.stripe.paymentIntents.list(params);
                allPaymentIntents.push(...batch.data);
                hasMore = batch.has_more;
                if (batch.data.length > 0) {
                    startingAfter = batch.data[batch.data.length - 1].id;
                }
            }
            // حساب الإحصائيات
            const stats = {
                total: allPaymentIntents.length,
                succeeded: 0,
                failed: 0,
                pending: 0,
                totalAmount: 0,
                byStatus: {},
                isComplete: !hasMore,
            };
            for (const pi of allPaymentIntents) {
                const status = pi.status;
                stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
                if (pi.status === 'succeeded') {
                    stats.succeeded++;
                    stats.totalAmount += pi.amount_received;
                }
                else if (pi.status === 'canceled') {
                    stats.failed++;
                }
                else {
                    stats.pending++;
                }
            }
            return stats;
        });
    }
    /**
     * إنشاء Payment Intent مع التقاط يدوي
     */
    async createAuthOnlyPaymentIntent(amount, currency, customerId, paymentMethodId) {
        return this.createPaymentIntent({
            amount,
            currency,
            customerId,
            paymentMethodId,
            captureMethod: types_1.CaptureMethod.MANUAL,
            confirm: paymentMethodId ? true : false,
        });
    }
    /**
     * تنسيق بيانات Payment Intent
     */
    formatPaymentIntent(paymentIntent) {
        const currency = paymentIntent.currency;
        return {
            id: paymentIntent.id,
            amount: paymentIntent.amount,
            amountFormatted: (0, currency_1.formatAmount)(paymentIntent.amount, currency),
            amountReceived: paymentIntent.amount_received,
            currency: currency.toUpperCase(),
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret,
            customerId: typeof paymentIntent.customer === 'string'
                ? paymentIntent.customer
                : paymentIntent.customer?.id || null,
            paymentMethodId: typeof paymentIntent.payment_method === 'string'
                ? paymentIntent.payment_method
                : paymentIntent.payment_method?.id || null,
            description: paymentIntent.description,
            metadata: paymentIntent.metadata || {},
            receiptEmail: paymentIntent.receipt_email,
            captureMethod: paymentIntent.capture_method,
            confirmationMethod: paymentIntent.confirmation_method,
            created: new Date(paymentIntent.created * 1000),
            canceledAt: paymentIntent.canceled_at
                ? new Date(paymentIntent.canceled_at * 1000)
                : null,
            cancellationReason: paymentIntent.cancellation_reason,
            latestChargeId: typeof paymentIntent.latest_charge === 'string'
                ? paymentIntent.latest_charge
                : paymentIntent.latest_charge?.id || null,
            livemode: paymentIntent.livemode,
            setupFutureUsage: paymentIntent.setup_future_usage,
            statementDescriptor: paymentIntent.statement_descriptor,
            statementDescriptorSuffix: paymentIntent.statement_descriptor_suffix,
        };
    }
}
exports.PaymentIntentService = PaymentIntentService;
// تصدير instance واحد (Singleton)
exports.paymentIntentService = new PaymentIntentService();
exports.default = exports.paymentIntentService;
//# sourceMappingURL=payment-intent.service.js.map