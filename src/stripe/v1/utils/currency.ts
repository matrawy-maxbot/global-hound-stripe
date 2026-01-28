import { SUPPORTED_CURRENCIES, SupportedCurrency } from '../config/stripe.config';

/**
 * التحقق من صحة العملة
 */
export function isValidCurrency(currency: string): currency is SupportedCurrency {
  return SUPPORTED_CURRENCIES.includes(currency as SupportedCurrency);
}

/**
 * تحويل المبلغ إلى أصغر وحدة للعملة (cents, pence, etc.)
 * Stripe يتطلب المبالغ بالـ cents
 */
export function toSmallestUnit(amount: number, currency: SupportedCurrency): number {
  // العملات التي لا تحتوي على كسور (مثل JPY)
  const zeroDecimalCurrencies = ['jpy', 'krw'];

  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return Math.round(amount);
  }

  // العملات العادية (تحويل إلى cents)
  return Math.round(amount * 100);
}

/**
 * تحويل المبلغ من أصغر وحدة إلى الوحدة الأساسية
 */
export function fromSmallestUnit(amount: number, currency: SupportedCurrency): number {
  const zeroDecimalCurrencies = ['jpy', 'krw'];

  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return amount;
  }

  return amount / 100;
}

/**
 * تنسيق المبلغ للعرض
 */
export function formatAmount(
  amount: number,
  currency: SupportedCurrency,
  locale: string = 'en-US'
): string {
  const formattedAmount = fromSmallestUnit(amount, currency);

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(formattedAmount);
}

/**
 * الحصول على رمز العملة
 */
export function getCurrencySymbol(currency: SupportedCurrency): string {
  const symbols: Record<SupportedCurrency, string> = {
    usd: '$',
    eur: '€',
    gbp: '£',
    jpy: '¥',
    cad: 'CA$',
    aud: 'A$',
    chf: 'CHF',
    sek: 'kr',
    nok: 'kr',
    dkk: 'kr',
  };

  return symbols[currency] || currency.toUpperCase();
}

/**
 * التحقق من المبلغ (يجب أن يكون موجب وصحيح)
 */
export function validateAmount(amount: number, currency: SupportedCurrency): void {
  if (!Number.isFinite(amount)) {
    throw new Error('Amount must be a finite number');
  }

  if (amount <= 0) {
    throw new Error('Amount must be greater than zero');
  }

  // التحقق من الحد الأدنى لـ Stripe (عادة 0.50 للعملات العادية)
  const minAmount = toSmallestUnit(0.5, currency);
  const amountInSmallestUnit = toSmallestUnit(amount, currency);

  const zeroDecimalCurrencies = ['jpy', 'krw'];
  if (!zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    if (amountInSmallestUnit < minAmount) {
      throw new Error(
        `Amount must be at least ${formatAmount(minAmount, currency)}`
      );
    }
  }
}

/**
 * واجهة استجابة API
 */
interface ExchangeRateResponse {
  result: string;
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base_code: string;
  conversion_rates: Record<string, number>;
}

/**
 * مفتاح API الخاص بـ ExchangeRate-API (من متغيرات البيئة)
 */
const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY || '';
const EXCHANGE_RATE_API_URL = 'https://v6.exchangerate-api.com/v6';

/**
 * كاش لتخزين أسعار الصرف لتقليل عدد الطلبات
 */
const exchangeRateCache = new Map<string, { rates: Record<string, number>; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // ساعة واحدة

/**
 * الحصول على أسعار الصرف من API
 */
async function getExchangeRates(baseCurrency: string): Promise<Record<string, number>> {
  const upperBase = baseCurrency.toUpperCase();
  const cacheKey = upperBase;
  
  // التحقق من الكاش
  const cached = exchangeRateCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.rates;
  }

  try {
    const url = `${EXCHANGE_RATE_API_URL}/${EXCHANGE_RATE_API_KEY}/latest/${upperBase}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch exchange rates: ${response.statusText}`);
    }

    const data = await response.json() as ExchangeRateResponse;

    if (data.result !== 'success') {
      throw new Error('Failed to get exchange rates from API');
    }

    // حفظ في الكاش
    exchangeRateCache.set(cacheKey, {
      rates: data.conversion_rates,
      timestamp: Date.now(),
    });

    return data.conversion_rates;
  } catch (error) {
    throw new Error(
      `Error fetching exchange rates: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * تحويل بين العملات باستخدام API حقيقي
 */
export async function convertCurrency(
  amount: number,
  from: SupportedCurrency,
  to: SupportedCurrency
): Promise<number> {
  if (from === to) {
    return amount;
  }

  try {
    // الحصول على أسعار الصرف من العملة الأساسية
    const rates = await getExchangeRates(from);
    
    // الحصول على سعر الصرف للعملة المستهدفة
    const toUpper = to.toUpperCase();
    const rate = rates[toUpper];

    if (!rate) {
      throw new Error(`Conversion rate for ${from.toUpperCase()} to ${toUpper} not available`);
    }

    return amount * rate;
  } catch (error) {
    throw new Error(
      `Currency conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export default {
  isValidCurrency,
  toSmallestUnit,
  fromSmallestUnit,
  formatAmount,
  getCurrencySymbol,
  validateAmount,
  convertCurrency,
};