import type { Request, Response, NextFunction } from 'express';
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
export declare class PaymentElementHandler {
    /**
     * إنشاء Payment Intent للـ Payment Element
     */
    createPaymentElement(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * تحديث Payment Intent
     */
    updatePaymentElement(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * الحصول على حالة Payment Intent
     */
    getPaymentElementStatus(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * إلغاء Payment Intent
     */
    cancelPaymentElement(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const paymentElementHandler: PaymentElementHandler;
//# sourceMappingURL=payment-element.handler.d.ts.map