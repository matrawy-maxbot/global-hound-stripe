import type { Request, Response, NextFunction } from 'express';
import { paymentIntentService } from '../services/payment-intent.service';
import { customerService } from '../services/customer.service';
import { SupportedCurrency } from '../config/stripe.config';

/**
 * بيانات إنشاء Payment Element
 */
export interface CreatePaymentElementData {
  amount: number;
  currency: SupportedCurrency;
  customerId?: string;
  customerEmail?: string;
  metadata?: Record<string, string>;
}

/**
 * استجابة Payment Element
 */
export interface PaymentElementResponse {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  currency: string;
  customerId?: string;
}

/**
 * معالج Payment Element
 * يتولى إنشاء وإدارة Payment Elements لواجهة المستخدم
 */
export class PaymentElementHandler {
  /**
   * إنشاء Payment Intent للـ Payment Element
   */
  async createPaymentElement(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { amount, currency, customerId, customerEmail, metadata } =
        req.body as CreatePaymentElementData;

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
        const customer = await customerService.createCustomer({
          email: customerEmail,
        });
        finalCustomerId = customer.id;
      }

      // إنشاء Payment Intent
      const paymentIntent = await paymentIntentService.createPaymentIntent({
        amount,
        currency,
        customerId: finalCustomerId,
        metadata,
      });

      const response: PaymentElementResponse = {
        clientSecret: paymentIntent.clientSecret!,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        customerId: finalCustomerId,
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('❌ Create payment element error:', error);
      next(error);
    }
  }

  /**
   * تحديث Payment Intent
   */
  async updatePaymentElement(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { amount, currency, metadata } = req.body;

      if (!paymentIntentId) {
        res.status(400).json({ error: 'Payment Intent ID is required' });
        return;
      }

      const paymentIntent = await paymentIntentService.updatePaymentIntent(
        paymentIntentId,
        { amount, currency, metadata }
      );

      res.status(200).json({
        clientSecret: paymentIntent.clientSecret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      });
    } catch (error) {
      console.error('❌ Update payment element error:', error);
      next(error);
    }
  }

  /**
   * الحصول على حالة Payment Intent
   */
  async getPaymentElementStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;

      if (!paymentIntentId) {
        res.status(400).json({ error: 'Payment Intent ID is required' });
        return;
      }

      const paymentIntent = await paymentIntentService.getPaymentIntent(paymentIntentId);

      res.status(200).json({
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        amountFormatted: paymentIntent.amountFormatted,
        currency: paymentIntent.currency,
      });
    } catch (error) {
      console.error('❌ Get payment element status error:', error);
      next(error);
    }
  }

  /**
   * إلغاء Payment Intent
   */
  async cancelPaymentElement(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const paymentIntentId = req.params.paymentIntentId as string;
      const { cancellationReason } = req.body;

      if (!paymentIntentId) {
        res.status(400).json({ error: 'Payment Intent ID is required' });
        return;
      }

      const paymentIntent = await paymentIntentService.cancelPaymentIntent(
        paymentIntentId,
        cancellationReason
      );

      res.status(200).json({
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        canceledAt: paymentIntent.canceledAt,
        cancellationReason: paymentIntent.cancellationReason,
      });
    } catch (error) {
      console.error('❌ Cancel payment element error:', error);
      next(error);
    }
  }
}

// تصدير instance واحد
export const paymentElementHandler = new PaymentElementHandler();
