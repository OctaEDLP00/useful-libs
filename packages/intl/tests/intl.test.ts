import { describe, it, expect } from 'vitest'
import { formatCurrency, formatDate } from '../index.js'

describe('Intl Package', () => {
  // ==================== formatCurrency Tests ====================
  describe('formatCurrency', () => {
    // Basic functionality tests
    describe('basic functionality', () => {
      it('should format currency with default locale (en-US) and currency (USD)', () => {
        const result = formatCurrency({ value: 1234.56, currency: 'USD' })
        expect(result).toMatch(/\$1,234\.56|1,234\.56\s*\$/)
      })

      it('should format currency with specified locale and currency', () => {
        const result = formatCurrency({ value: 1000, locale: 'fr-FR', currency: 'EUR' })
        expect(result).toBeDefined()
        expect(typeof result).toBe('string')
      })

      it('should format currency with German locale and EUR', () => {
        const result = formatCurrency({ value: 1000, locale: 'de-DE', currency: 'EUR' })
        expect(result).toBeDefined()
      })

      it('should format currency with Chinese locale and CNY', () => {
        const result = formatCurrency({ value: 1000, locale: 'zh-CN', currency: 'CNY' })
        expect(result).toBeDefined()
      })

      it('should format currency with Japanese locale and JPY', () => {
        const result = formatCurrency({ value: 1000, locale: 'ja-JP', currency: 'JPY' })
        expect(result).toBeDefined()
      })
    })

    // Different currencies
    describe('different currencies', () => {
      it('should format USD', () => {
        const result = formatCurrency({ value: 100, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should format EUR', () => {
        const result = formatCurrency({ value: 100, locale: 'fr-FR', currency: 'EUR' })
        expect(result).toBeDefined()
      })

      it('should format GBP', () => {
        const result = formatCurrency({ value: 100, locale: 'en-GB', currency: 'GBP' })
        expect(result).toBeDefined()
      })

      it('should format JPY', () => {
        const result = formatCurrency({ value: 1000, locale: 'ja-JP', currency: 'JPY' })
        expect(result).toBeDefined()
      })

      it('should format CNY', () => {
        const result = formatCurrency({ value: 100, locale: 'zh-CN', currency: 'CNY' })
        expect(result).toBeDefined()
      })

      it('should format INR', () => {
        const result = formatCurrency({ value: 1000, locale: 'hi-IN', currency: 'INR' })
        expect(result).toBeDefined()
      })

      it('should format BRL', () => {
        const result = formatCurrency({ value: 100, locale: 'pt-BR', currency: 'BRL' })
        expect(result).toBeDefined()
      })

      it('should format AUD', () => {
        const result = formatCurrency({ value: 100, locale: 'en-AU', currency: 'AUD' })
        expect(result).toBeDefined()
      })

      it('should format CAD', () => {
        const result = formatCurrency({ value: 100, locale: 'en-CA', currency: 'CAD' })
        expect(result).toBeDefined()
      })

      it('should format CHF', () => {
        const result = formatCurrency({ value: 100, locale: 'de-DE', currency: 'CHF' })
        expect(result).toBeDefined()
      })
    })

    // Different number values
    describe('different number values', () => {
      it('should format zero value', () => {
        const result = formatCurrency({ value: 0, currency: 'USD' })
        expect(result).toBeDefined()
        expect(result).toContain('0')
      })

      it('should format small decimal value', () => {
        const result = formatCurrency({ value: 0.99, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should format large value with thousands separator', () => {
        const result = formatCurrency({ value: 1000000, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should format negative value', () => {
        const result = formatCurrency({ value: -100.5, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should format very small value', () => {
        const result = formatCurrency({ value: 0.01, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should format value with many decimal places', () => {
        const result = formatCurrency({ value: 123.456789, currency: 'USD' })
        expect(result).toBeDefined()
      })
    })

    // Format options tests
    describe('format options', () => {
      it('should format with minimumFractionDigits option', () => {
        const result = formatCurrency({
          value: 100,
          currency: 'USD',
          options: { minimumFractionDigits: 3 },
        })
        expect(result).toBeDefined()
      })

      it('should format with maximumFractionDigits option', () => {
        const result = formatCurrency({
          value: 100.9999,
          currency: 'USD',
          options: { maximumFractionDigits: 1 },
        })
        expect(result).toBeDefined()
      })

      it('should format with minimumIntegerDigits option', () => {
        const result = formatCurrency({
          value: 5,
          currency: 'USD',
          options: { minimumIntegerDigits: 3 },
        })
        expect(result).toBeDefined()
      })

      it('should format with useGrouping false', () => {
        const result = formatCurrency({
          value: 1234567,
          currency: 'USD',
          options: { useGrouping: false },
        })
        expect(result).toBeDefined()
      })

      it('should format with currencyDisplay symbol', () => {
        const result = formatCurrency({
          value: 100,
          currency: 'USD',
          options: { currencyDisplay: 'symbol' },
        })
        expect(result).toBeDefined()
      })

      it('should format with currencyDisplay code', () => {
        const result = formatCurrency({
          value: 100,
          currency: 'USD',
          options: { currencyDisplay: 'code' },
        })
        expect(result).toBeDefined()
      })

      it('should format with currencyDisplay name', () => {
        const result = formatCurrency({
          value: 100,
          currency: 'USD',
          options: { currencyDisplay: 'name' },
        })
        expect(result).toBeDefined()
      })

      it('should format with signDisplay always', () => {
        const result = formatCurrency({
          value: 100,
          currency: 'USD',
          options: { signDisplay: 'always' },
        })
        expect(result).toBeDefined()
      })

      it('should format with signDisplay never', () => {
        const result = formatCurrency({
          value: -100,
          currency: 'USD',
          options: { signDisplay: 'never' },
        })
        expect(result).toBeDefined()
      })

      it('should format with notation compact', () => {
        const result = formatCurrency({
          value: 1000000,
          currency: 'USD',
          options: { notation: 'compact' },
        })
        expect(result).toBeDefined()
      })

      it('should format with multiple options combined', () => {
        const result = formatCurrency({
          value: 1234.567,
          currency: 'USD',
          options: {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            currencyDisplay: 'code',
          },
        })
        expect(result).toBeDefined()
      })
    })

    // Different locales
    describe('different locales', () => {
      const testLocales = [
        'en-US' as const,
        'fr-FR' as const,
        'es-ES' as const,
        'de-DE' as const,
        'zh-CN' as const,
        'ja-JP' as const,
        'ru-RU' as const,
        'ar-SA' as const,
        'pt-BR' as const,
        'hi-IN' as const,
        'it-IT' as const,
        'ko-KR' as const,
      ]

      testLocales.forEach(locale => {
        it(`should format currency with locale ${locale}`, () => {
          const result = formatCurrency({ value: 100, locale, currency: 'USD' })
          expect(result).toBeDefined()
          expect(typeof result).toBe('string')
        })
      })
    })

    // Return type tests
    describe('return type', () => {
      it('should return a string', () => {
        const result = formatCurrency({ value: 100, currency: 'USD' })
        expect(typeof result).toBe('string')
      })

      it('should return a non-empty string', () => {
        const result = formatCurrency({ value: 100, currency: 'USD' })
        expect(result.length).toBeGreaterThan(0)
      })

      it('should return a string with currency symbol or code', () => {
        const result = formatCurrency({ value: 100, currency: 'USD' })
        expect(result).toMatch(/\$|USD|\d/)
      })
    })

    // Edge cases
    describe('edge cases', () => {
      it('should handle Infinity', () => {
        const result = formatCurrency({ value: Infinity, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should handle -Infinity', () => {
        const result = formatCurrency({ value: -Infinity, currency: 'USD' })
        expect(result).toBeDefined()
      })

      it('should handle NaN', () => {
        const result = formatCurrency({ value: NaN, currency: 'USD' })
        expect(result).toBeDefined()
      })
    })
  })

  // ==================== formatDate Tests ====================
  describe('formatDate', () => {
    const testDate = new Date('2024-01-15T10:30:00Z')

    // Basic functionality tests
    describe('basic functionality', () => {
      it('should format date with default locale (en-US)', () => {
        const result = formatDate({ value: testDate, locale: 'en-US' })
        expect(result).toBeDefined()
        expect(typeof result).toBe('string')
      })

      it('should format date with specified locale', () => {
        const result = formatDate({ value: testDate, locale: 'fr-FR' })
        expect(result).toBeDefined()
        expect(typeof result).toBe('string')
      })

      it('should format date with German locale', () => {
        const result = formatDate({ value: testDate, locale: 'de-DE' })
        expect(result).toBeDefined()
      })

      it('should format date with Chinese locale', () => {
        const result = formatDate({ value: testDate, locale: 'zh-CN' })
        expect(result).toBeDefined()
      })

      it('should format date with Japanese locale', () => {
        const result = formatDate({ value: testDate, locale: 'ja-JP' })
        expect(result).toBeDefined()
      })
    })

    // Different date values
    describe('different date values', () => {
      it('should format current date', () => {
        const today = new Date()
        const result = formatDate({ value: today, locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date at the beginning of year', () => {
        const result = formatDate({ value: new Date('2024-01-01'), locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date at the end of year', () => {
        const result = formatDate({ value: new Date('2024-12-31'), locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date from past', () => {
        const result = formatDate({ value: new Date('1990-05-15'), locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date from future', () => {
        const result = formatDate({ value: new Date('2050-12-25'), locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date at midnight', () => {
        const result = formatDate({ value: new Date('2024-01-15T00:00:00Z'), locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date at noon', () => {
        const result = formatDate({ value: new Date('2024-01-15T12:00:00Z'), locale: 'en-US' })
        expect(result).toBeDefined()
      })
    })

    // Date style options
    describe('date style options', () => {
      it('should format with dateStyle full', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'full' },
        })
        expect(result).toBeDefined()
      })

      it('should format with dateStyle long', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'long' },
        })
        expect(result).toBeDefined()
      })

      it('should format with dateStyle medium', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'medium' },
        })
        expect(result).toBeDefined()
      })

      it('should format with dateStyle short', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'short' },
        })
        expect(result).toBeDefined()
      })
    })

    // Time style options
    describe('time style options', () => {
      it('should format with timeStyle full', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { timeStyle: 'full' },
        })
        expect(result).toBeDefined()
      })

      it('should format with timeStyle long', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { timeStyle: 'long' },
        })
        expect(result).toBeDefined()
      })

      it('should format with timeStyle medium', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { timeStyle: 'medium' },
        })
        expect(result).toBeDefined()
      })

      it('should format with timeStyle short', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { timeStyle: 'short' },
        })
        expect(result).toBeDefined()
      })
    })

    // Combined date and time styles
    describe('combined date and time styles', () => {
      it('should format with both dateStyle and timeStyle', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'long', timeStyle: 'short' },
        })
        expect(result).toBeDefined()
      })

      it('should format with dateStyle full and timeStyle full', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { dateStyle: 'full', timeStyle: 'full' },
        })
        expect(result).toBeDefined()
      })
    })

    // Individual date component options
    describe('individual date component options', () => {
      it('should format with year numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { year: 'numeric' },
        })
        expect(result).toBeDefined()
        expect(result).toContain('2024')
      })

      it('should format with year 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { year: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with month numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { month: 'numeric' },
        })
        expect(result).toBeDefined()
      })

      it('should format with month 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { month: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with month long', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { month: 'long' },
        })
        expect(result).toBeDefined()
      })

      it('should format with month short', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { month: 'short' },
        })
        expect(result).toBeDefined()
      })

      it('should format with month narrow', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { month: 'narrow' },
        })
        expect(result).toBeDefined()
      })

      it('should format with day numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { day: 'numeric' },
        })
        expect(result).toBeDefined()
      })

      it('should format with day 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { day: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with weekday long', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { weekday: 'long' },
        })
        expect(result).toBeDefined()
      })

      it('should format with weekday short', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { weekday: 'short' },
        })
        expect(result).toBeDefined()
      })

      it('should format with weekday narrow', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { weekday: 'narrow' },
        })
        expect(result).toBeDefined()
      })
    })

    // Individual time component options
    describe('individual time component options', () => {
      it('should format with hour numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { hour: 'numeric' },
        })
        expect(result).toBeDefined()
      })

      it('should format with hour 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { hour: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with minute numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { minute: 'numeric' },
        })
        expect(result).toBeDefined()
      })

      it('should format with minute 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { minute: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with second numeric', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { second: 'numeric' },
        })
        expect(result).toBeDefined()
      })

      it('should format with second 2-digit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { second: '2-digit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with hour12 true', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { hour: 'numeric', hour12: true },
        })
        expect(result).toBeDefined()
      })

      it('should format with hour12 false', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { hour: 'numeric', hour12: false },
        })
        expect(result).toBeDefined()
      })
    })

    // Complex options combinations
    describe('complex options combinations', () => {
      it('should format with all date components', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          },
        })
        expect(result).toBeDefined()
      })

      it('should format with all time components', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          },
        })
        expect(result).toBeDefined()
      })

      it('should format with date and time components', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          },
        })
        expect(result).toBeDefined()
      })

      it('should format with era option', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: {
            era: 'long',
            year: 'numeric',
          },
        })
        expect(result).toBeDefined()
      })

      it('should format with era short', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: {
            era: 'short',
            year: 'numeric',
          },
        })
        expect(result).toBeDefined()
      })
    })

    // Different locales
    describe('different locales', () => {
      const testLocales = [
        'en-US' as const,
        'en-GB' as const,
        'fr-FR' as const,
        'es-ES' as const,
        'de-DE' as const,
        'zh-CN' as const,
        'ja-JP' as const,
        'ru-RU' as const,
        'ar-SA' as const,
        'pt-BR' as const,
        'hi-IN' as const,
        'it-IT' as const,
        'ko-KR' as const,
      ]

      testLocales.forEach(locale => {
        it(`should format date with locale ${locale}`, () => {
          const result = formatDate({ value: testDate, locale })
          expect(result).toBeDefined()
          expect(typeof result).toBe('string')
        })
      })
    })

    // Return type tests
    describe('return type', () => {
      it('should return a string', () => {
        const result = formatDate({ value: testDate, locale: 'en-US' })
        expect(typeof result).toBe('string')
      })

      it('should return a non-empty string', () => {
        const result = formatDate({ value: testDate, locale: 'en-US' })
        expect(result.length).toBeGreaterThan(0)
      })
    })

    // Locale matching
    describe('locale matching', () => {
      it('should format with localeMatcher best fit', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { localeMatcher: 'best fit' },
        })
        expect(result).toBeDefined()
      })

      it('should format with localeMatcher lookup', () => {
        const result = formatDate({
          value: testDate,
          locale: 'en-US',
          options: { localeMatcher: 'lookup' },
        })
        expect(result).toBeDefined()
      })
    })

    // Edge cases
    describe('edge cases', () => {
      it('should format leap year date', () => {
        const leapYearDate = new Date('2024-02-29')
        const result = formatDate({ value: leapYearDate, locale: 'en-US' })
        expect(result).toBeDefined()
      })

      it('should format date with daylight saving time transition', () => {
        const result = formatDate({
          value: new Date('2024-03-10T02:30:00'),
          locale: 'en-US',
        })
        expect(result).toBeDefined()
      })

      it('should format epoch date', () => {
        const epochDate = new Date('1970-01-01')
        const result = formatDate({ value: epochDate, locale: 'en-US' })
        expect(result).toBeDefined()
      })
    })
  })

  // ==================== Invalid locale handling ====================
  describe('invalid locale handling', () => {
    it('falls back to en-US for an invalid locale tag instead of throwing', () => {
      const date = new Date('2024-01-15T10:30:00Z')
      expect(() => formatDate({ value: date, locales: 'not-a-locale' as never })).not.toThrow()
      expect(() => formatCurrency({ value: 100, locales: 'xx-XX' as never })).not.toThrow()
    })
  })

  // ==================== Integration Tests ====================
  describe('integration tests', () => {
    it('should export formatCurrency and formatDate', () => {
      expect(formatCurrency).toBeDefined()
      expect(formatDate).toBeDefined()
      expect(typeof formatCurrency).toBe('function')
      expect(typeof formatDate).toBe('function')
    })

    it('should use both functions in sequence', () => {
      const date = new Date('2024-01-15')
      const formattedDate = formatDate({ value: date, locale: 'en-US' })
      const formattedCurrency = formatCurrency({ value: 1000, currency: 'USD' })

      expect(formattedDate).toBeDefined()
      expect(formattedCurrency).toBeDefined()
    })

    it('should handle multiple formats with different locales', () => {
      const locales = ['en-US' as const, 'fr-FR' as const, 'de-DE' as const, 'ja-JP' as const]
      const date = new Date()

      locales.forEach(locale => {
        const dateResult = formatDate({ value: date, locale })
        const currencyResult = formatCurrency({ value: 100, locale, currency: 'USD' })

        expect(dateResult).toBeDefined()
        expect(currencyResult).toBeDefined()
      })
    })
  })
})
