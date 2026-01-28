import {
  isValidCurrency,
  toSmallestUnit,
  fromSmallestUnit,
  formatAmount,
  getCurrencySymbol,
  validateAmount,
} from '../utils/currency';

describe('Currency Utils', () => {
  describe('isValidCurrency', () => {
    it('should return true for supported currencies', () => {
      expect(isValidCurrency('usd')).toBe(true);
      expect(isValidCurrency('eur')).toBe(true);
      expect(isValidCurrency('gbp')).toBe(true);
      expect(isValidCurrency('jpy')).toBe(true);
    });

    it('should return false for unsupported currencies', () => {
      expect(isValidCurrency('xyz')).toBe(false);
      expect(isValidCurrency('abc')).toBe(false);
      expect(isValidCurrency('')).toBe(false);
    });
  });

  describe('toSmallestUnit', () => {
    it('should convert USD to cents', () => {
      expect(toSmallestUnit(10, 'usd')).toBe(1000);
      expect(toSmallestUnit(99.99, 'usd')).toBe(9999);
      expect(toSmallestUnit(0.5, 'usd')).toBe(50);
    });

    it('should convert EUR to cents', () => {
      expect(toSmallestUnit(10, 'eur')).toBe(1000);
      expect(toSmallestUnit(50.50, 'eur')).toBe(5050);
    });

    it('should handle zero decimal currencies (JPY)', () => {
      expect(toSmallestUnit(1000, 'jpy')).toBe(1000);
      expect(toSmallestUnit(500, 'jpy')).toBe(500);
    });

    it('should round to nearest integer', () => {
      expect(toSmallestUnit(10.555, 'usd')).toBe(1056);
      expect(toSmallestUnit(10.554, 'usd')).toBe(1055);
    });
  });

  describe('fromSmallestUnit', () => {
    it('should convert cents to USD', () => {
      expect(fromSmallestUnit(1000, 'usd')).toBe(10);
      expect(fromSmallestUnit(9999, 'usd')).toBe(99.99);
      expect(fromSmallestUnit(50, 'usd')).toBe(0.5);
    });

    it('should convert cents to EUR', () => {
      expect(fromSmallestUnit(1000, 'eur')).toBe(10);
      expect(fromSmallestUnit(5050, 'eur')).toBe(50.5);
    });

    it('should handle zero decimal currencies (JPY)', () => {
      expect(fromSmallestUnit(1000, 'jpy')).toBe(1000);
      expect(fromSmallestUnit(500, 'jpy')).toBe(500);
    });
  });

  describe('formatAmount', () => {
    it('should format USD amounts', () => {
      const formatted = formatAmount(1000, 'usd', 'en-US');
      expect(formatted).toMatch(/\$10\.00/);
    });

    it('should format EUR amounts', () => {
      const formatted = formatAmount(1000, 'eur', 'en-US');
      expect(formatted).toMatch(/€10\.00|EUR/);
    });

    it('should format JPY amounts (no decimals)', () => {
      const formatted = formatAmount(1000, 'jpy', 'en-US');
      expect(formatted).toMatch(/¥1,000|JPY/);
    });

    it('should use default locale', () => {
      const formatted = formatAmount(1000, 'usd');
      expect(formatted).toBeDefined();
    });
  });

  describe('getCurrencySymbol', () => {
    it('should return correct symbols', () => {
      expect(getCurrencySymbol('usd')).toBe('$');
      expect(getCurrencySymbol('eur')).toBe('€');
      expect(getCurrencySymbol('gbp')).toBe('£');
      expect(getCurrencySymbol('jpy')).toBe('¥');
      expect(getCurrencySymbol('cad')).toBe('CA$');
      expect(getCurrencySymbol('aud')).toBe('A$');
      expect(getCurrencySymbol('chf')).toBe('CHF');
    });
  });

  describe('validateAmount', () => {
    it('should accept valid amounts', () => {
      expect(() => validateAmount(10, 'usd')).not.toThrow();
      expect(() => validateAmount(0.50, 'usd')).not.toThrow();
      expect(() => validateAmount(1000, 'usd')).not.toThrow();
    });

    it('should throw for zero amount', () => {
      expect(() => validateAmount(0, 'usd')).toThrow(
        'Amount must be greater than zero'
      );
    });

    it('should throw for negative amount', () => {
      expect(() => validateAmount(-10, 'usd')).toThrow(
        'Amount must be greater than zero'
      );
    });

    it('should throw for non-finite amount', () => {
      expect(() => validateAmount(Infinity, 'usd')).toThrow(
        'Amount must be a finite number'
      );
      expect(() => validateAmount(NaN, 'usd')).toThrow(
        'Amount must be a finite number'
      );
    });

    it('should throw for amount below minimum', () => {
      expect(() => validateAmount(0.10, 'usd')).toThrow();
    });
  });
});
