"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidCurrency = isValidCurrency;
exports.toSmallestUnit = toSmallestUnit;
exports.fromSmallestUnit = fromSmallestUnit;
exports.formatAmount = formatAmount;
exports.getCurrencySymbol = getCurrencySymbol;
exports.validateAmount = validateAmount;
exports.convertCurrency = convertCurrency;
const stripe_config_1 = require("../config/stripe.config");
/**
 * التحقق من صحة العملة
 */
function isValidCurrency(currency) {
    return stripe_config_1.SUPPORTED_CURRENCIES.includes(currency);
}
/**
 * تحويل المبلغ إلى أصغر وحدة للعملة (cents, pence, etc.)
 * Stripe يتطلب المبالغ بالـ cents
 */
function toSmallestUnit(amount, currency) {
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
function fromSmallestUnit(amount, currency) {
    const zeroDecimalCurrencies = ['jpy', 'krw'];
    if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
        return amount;
    }
    return amount / 100;
}
/**
 * تنسيق المبلغ للعرض
 */
function formatAmount(amount, currency, locale = 'en-US') {
    const formattedAmount = fromSmallestUnit(amount, currency);
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency.toUpperCase(),
    }).format(formattedAmount);
}
/**
 * الحصول على رمز العملة
 */
function getCurrencySymbol(currency) {
    const symbols = {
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
function validateAmount(amount, currency) {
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
            throw new Error(`Amount must be at least ${formatAmount(minAmount, currency)}`);
        }
    }
}
/**
 * مفتاح API الخاص بـ ExchangeRate-API (من متغيرات البيئة)
 */
const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY || '';
const EXCHANGE_RATE_API_URL = 'https://v6.exchangerate-api.com/v6';
/**
 * كاش لتخزين أسعار الصرف لتقليل عدد الطلبات
 */
const exchangeRateCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000; // ساعة واحدة
/**
 * الحصول على أسعار الصرف من API
 */
async function getExchangeRates(baseCurrency) {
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
        const data = await response.json();
        if (data.result !== 'success') {
            throw new Error('Failed to get exchange rates from API');
        }
        // حفظ في الكاش
        exchangeRateCache.set(cacheKey, {
            rates: data.conversion_rates,
            timestamp: Date.now(),
        });
        return data.conversion_rates;
    }
    catch (error) {
        throw new Error(`Error fetching exchange rates: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
/**
 * تحويل بين العملات باستخدام API حقيقي
 */
async function convertCurrency(amount, from, to) {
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
    }
    catch (error) {
        throw new Error(`Currency conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
exports.default = {
    isValidCurrency,
    toSmallestUnit,
    fromSmallestUnit,
    formatAmount,
    getCurrencySymbol,
    validateAmount,
    convertCurrency,
};
//# sourceMappingURL=currency.js.map