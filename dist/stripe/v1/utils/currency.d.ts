import { SupportedCurrency } from '../config/stripe.config';
/**
 * التحقق من صحة العملة
 */
export declare function isValidCurrency(currency: string): currency is SupportedCurrency;
/**
 * تحويل المبلغ إلى أصغر وحدة للعملة (cents, pence, etc.)
 * Stripe يتطلب المبالغ بالـ cents
 */
export declare function toSmallestUnit(amount: number, currency: SupportedCurrency): number;
/**
 * تحويل المبلغ من أصغر وحدة إلى الوحدة الأساسية
 */
export declare function fromSmallestUnit(amount: number, currency: SupportedCurrency): number;
/**
 * تنسيق المبلغ للعرض
 */
export declare function formatAmount(amount: number, currency: SupportedCurrency, locale?: string): string;
/**
 * الحصول على رمز العملة
 */
export declare function getCurrencySymbol(currency: SupportedCurrency): string;
/**
 * التحقق من المبلغ (يجب أن يكون موجب وصحيح)
 */
export declare function validateAmount(amount: number, currency: SupportedCurrency): void;
/**
 * تحويل بين العملات باستخدام API حقيقي
 */
export declare function convertCurrency(amount: number, from: SupportedCurrency, to: SupportedCurrency): Promise<number>;
declare const _default: {
    isValidCurrency: typeof isValidCurrency;
    toSmallestUnit: typeof toSmallestUnit;
    fromSmallestUnit: typeof fromSmallestUnit;
    formatAmount: typeof formatAmount;
    getCurrencySymbol: typeof getCurrencySymbol;
    validateAmount: typeof validateAmount;
    convertCurrency: typeof convertCurrency;
};
export default _default;
//# sourceMappingURL=currency.d.ts.map