"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentElementHandler = exports.PaymentElementHandler = void 0;
const payment_intent_service_1 = require("../services/payment-intent.service");
const customer_service_1 = require("../services/customer.service");
/**
 * معالج Payment Element
 * يتولى إنشاء وإدارة Payment Elements لواجهة المستخدم
 */
class PaymentElementHandler {
    /**
     * إنشاء Payment Intent للـ Payment Element
     */
    async createPaymentElement(req, res, next) {
        try {
            const { amount, currency, customerId, customerEmail, metadata } = req.body;
            if (!amount || amount <= 0) {
                res.status(400).json({ error: 'Valid amount is required' });
                return;
            }
            if (!currency) {
                res.status(400).json({ error: 'Currency is required' });
                return;
            }
            // إنشاء أو الحصول على العميل
            let finalCustomerId = customerId;
            if (!finalCustomerId && customerEmail) {
                const customer = await customer_service_1.customerService.createCustomer({
                    email: customerEmail,
                });
                finalCustomerId = customer.id;
            }
            // إنشاء Payment Intent
            const paymentIntent = await payment_intent_service_1.paymentIntentService.createPaymentIntent({
                amount,
                currency,
                customerId: finalCustomerId,
                metadata,
            });
            const response = {
                clientSecret: paymentIntent.clientSecret,
                paymentIntentId: paymentIntent.id,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                customerId: finalCustomerId,
            };
            res.status(200).json(response);
        }
        catch (error) {
            console.error('❌ Create payment element error:', error);
            next(error);
        }
    }
    /**
     * تحديث Payment Intent
     */
    async updatePaymentElement(req, res, next) {
        try {
            const paymentIntentId = req.params.paymentIntentId;
            const { amount, currency, metadata } = req.body;
            if (!paymentIntentId) {
                res.status(400).json({ error: 'Payment Intent ID is required' });
                return;
            }
            const paymentIntent = await payment_intent_service_1.paymentIntentService.updatePaymentIntent(paymentIntentId, { amount, currency, metadata });
            res.status(200).json({
                clientSecret: paymentIntent.clientSecret,
                paymentIntentId: paymentIntent.id,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
            });
        }
        catch (error) {
            console.error('❌ Update payment element error:', error);
            next(error);
        }
    }
    /**
     * الحصول على حالة Payment Intent
     */
    async getPaymentElementStatus(req, res, next) {
        try {
            const paymentIntentId = req.params.paymentIntentId;
            if (!paymentIntentId) {
                res.status(400).json({ error: 'Payment Intent ID is required' });
                return;
            }
            const paymentIntent = await payment_intent_service_1.paymentIntentService.getPaymentIntent(paymentIntentId);
            res.status(200).json({
                paymentIntentId: paymentIntent.id,
                status: paymentIntent.status,
                amount: paymentIntent.amount,
                amountFormatted: paymentIntent.amountFormatted,
                currency: paymentIntent.currency,
            });
        }
        catch (error) {
            console.error('❌ Get payment element status error:', error);
            next(error);
        }
    }
    /**
     * إلغاء Payment Intent
     */
    async cancelPaymentElement(req, res, next) {
        try {
            const paymentIntentId = req.params.paymentIntentId;
            const { cancellationReason } = req.body;
            if (!paymentIntentId) {
                res.status(400).json({ error: 'Payment Intent ID is required' });
                return;
            }
            const paymentIntent = await payment_intent_service_1.paymentIntentService.cancelPaymentIntent(paymentIntentId, cancellationReason);
            res.status(200).json({
                paymentIntentId: paymentIntent.id,
                status: paymentIntent.status,
                canceledAt: paymentIntent.canceledAt,
                cancellationReason: paymentIntent.cancellationReason,
            });
        }
        catch (error) {
            console.error('❌ Cancel payment element error:', error);
            next(error);
        }
    }
}
exports.PaymentElementHandler = PaymentElementHandler;
// تصدير instance واحد
exports.paymentElementHandler = new PaymentElementHandler();
//# sourceMappingURL=payment-element.handler.js.map