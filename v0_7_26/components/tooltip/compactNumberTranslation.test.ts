import { afterEach, describe, expect, it } from 'vitest';
import { setGlobalLanguage, setGlobalTranslations } from '../../util/translation';

const NumberFormat = Intl.NumberFormat;

afterEach(() => {
  setGlobalLanguage('en');
  setGlobalTranslations({});
});

describe('compact numbers in tooltip translations', () => {
  it('refreshes cached values and parsing when the game language changes', async () => {
    const { formatNumber, formatCompactNumber, parseFormattedNumber } =
      await import('../../util/formatNumber');
    for (const language of ['en', 'de', 'ja', 'en']) {
      setGlobalLanguage(language);
      const compact = new NumberFormat(language, {
        notation: 'compact',
        maximumFractionDigits: 2,
      }).format(1_500_000);
      expect(formatNumber(1_500_000)).toBe(compact);
      expect(parseFormattedNumber(compact)).toBe(1_500_000);
      expect(formatNumber(1_500_000, { notation: 'standard' })).toBe(
        new NumberFormat(language).format(1_500_000),
      );
      expect(formatNumber(1.5)).toBe(new NumberFormat(language).format(1.5));
      expect(formatCompactNumber(1.5)).toBe(new NumberFormat(language).format(1.5));
    }
    expect(formatNumber(1_000_000_000)).toBe('1B');
  });

  it('formats Simplified Chinese large units and preserves them in tooltip placeholders', async () => {
    const { formatNumber, parseFormattedNumber } = await import('../../util/formatNumber');
    const { extractNumericPlaceholders } = await import('./tooltipUtils');
    setGlobalLanguage('zh-CN');

    const samples: [number, string][] = [
      [1e8, '1亿'],
      [1e12, '1兆'],
      [5.3247e14, '532.47兆'],
      [1e16, '1京'],
      [-1.25e16, '-1.25京'],
      [1e19, '1,000京'],
    ];
    for (const [value, expected] of samples) {
      const formatted = formatNumber(value);
      expect(formatted).toBe(expected);
      expect(parseFormattedNumber(formatted)).toBe(value);
      expect(extractNumericPlaceholders(`Heal ${formatted} health`)).toEqual({
        template: 'Heal {0} health',
        values: [expected],
      });
    }

    setGlobalLanguage('zh-TW');
    expect(formatNumber(1e8)).toBe('1億');
    expect(formatNumber(1e12)).toBe('1兆');
  });

  it.each(['en-US', 'fr-FR', 'de-DE', 'ja-JP', 'ko-KR', 'ru-RU'])(
    'preserves translation keys and rendered values in %s',
    async (locale) => {
      setGlobalLanguage(locale);
      const { formatNumber, parseFormattedNumber } = await import('../../util/formatNumber');
      const { extractNumericPlaceholders, finalizeTooltip, applyMainTooltipDiff } =
        await import('./tooltipUtils');
      const { t, insertNumericPlaceholders } = await import('../../util/translation');
      setGlobalTranslations({ 'Heal for <num>{0}</num>': 'Restore <num>{0}</num>' });
      for (const value of [0.3, -1.5, 1500, 1_500_000, -2_500_000]) {
        expect(parseFormattedNumber(formatNumber(value))).toBeCloseTo(value);
      }
      const span = (value: number): string =>
        `<span class="tooltip-num">${formatNumber(value)}</span>`;
      expect(applyMainTooltipDiff(span(1_500_000), span(500_000))).toContain(
        `<good>(+${formatNumber(1_000_000)})</good>`,
      );
      for (const value of [1500, 1_500_000, 9_916_183_512, 3.7e12, -2_500_000]) {
        const formatted = formatNumber(value);
        const compact = new NumberFormat(locale, {
          notation: 'compact',
          compactDisplay: 'short',
          maximumFractionDigits: 2,
        }).format(value);
        const grouped = new NumberFormat(locale).format(value);
        expect(formatted).toBe(compact.length <= grouped.length + 2 ? compact : grouped);
        const { template, values } = extractNumericPlaceholders(`Heal for <num>${formatted}</num>`);
        expect(template).toBe('Heal for <num>{0}</num>');
        expect(values).toEqual([formatted]);
        expect(finalizeTooltip(insertNumericPlaceholders(t(template), values))).toBe(
          `Restore <span class="tooltip-num">${formatted}</span>.`,
        );
        expect(extractNumericPlaceholders(`Heal ${formatted} health in 2 rounds`)).toEqual({
          template: 'Heal {0} health in {1} rounds',
          values: [formatted, '2'],
        });
      }
      setGlobalTranslations({});
    },
  );
});
