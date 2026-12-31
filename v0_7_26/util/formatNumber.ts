import { getGlobalLanguage } from './translation';

// Module-level toggle consulted by formatNumber when callers don't pin a notation
// themselves. The settings UI flips this so existing call sites pick up the mode
// without threading props through every layer.
let useScientificNotation = false;
export const getUseScientificNotation = (): boolean => useScientificNotation;
export const setUseScientificNotation = (value: boolean): void => {
  useScientificNotation = value;
};

// Reuse a single Intl.NumberFormat instance instead of calling Number.toLocaleString()
// per value. toLocaleString constructs (or at best re-resolves) a formatter on every
// call, which dominates formatNumber's cost when the combat sim formats thousands of
// damage/heal log values per round in higher realms. Formatters use the selected
// game language and are invalidated along with cached values when it changes.
// Lazily created so it is never built during module init.
let groupingFormat: Intl.NumberFormat | undefined;
let scientificFormat: Intl.NumberFormat | undefined;
const fractionalFormatters = new Map<string, Intl.NumberFormat>();
let formattingLanguage: string | undefined;

// Even a cached formatter costs around a microsecond per call, and a heavy combat
// round formats thousands of damage / heal / barrier values into log lines. Those
// values repeat heavily (the same technique hitting the same target), so results are
// memoised by value. Capped and cleared wholesale on overflow: the map only ever
// holds integers already floored by the caller, so a fight's working set is small
// and a rare full clear costs one repopulation rather than per-entry eviction
// bookkeeping.
const localeCache = new Map<number, string>();
const MAX_LOCALE_CACHE = 8192;

const toLocale = (val: number): string => {
  const cached = localeCache.get(val);
  if (cached !== undefined) return cached;

  if (!groupingFormat) {
    groupingFormat = new Intl.NumberFormat(getGlobalLanguage());
  }
  const formatted = groupingFormat.format(val);
  if (localeCache.size >= MAX_LOCALE_CACHE) localeCache.clear();
  localeCache.set(val, formatted);
  return formatted;
};

const toLocaleWithMaximumFractionDigits = (
  val: number,
  maximumFractionDigits: number,
  notation: 'standard' | 'compact' | 'scientific' = 'standard',
): string => {
  const key = `${notation}:${maximumFractionDigits}`;
  let formatter = fractionalFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(getGlobalLanguage(), {
      maximumFractionDigits,
      notation,
      ...(notation === 'compact' ? { compactDisplay: 'short' } : {}),
    });
    fractionalFormatters.set(key, formatter);
  }
  return formatter.format(val);
};

// Locale-aware compact number formatting for tight horizontal slots (chart
// axes, inline stat labels). The canonical grouping in `formatNumber` is
// already locale-aware, so this helper follows the same conventions
// instead of hardcoding English "K/M/B/T". Those abbreviations are not
// valid in every locale: German readers expect "Tsd./Mio./Mrd.",
// Japanese readers expect "万/億/兆", and so on.
//
// We delegate to Intl.NumberFormat with `notation: 'compact'` and
// `compactDisplay: 'short'` so each locale renders the abbreviated form
// it considers idiomatic. We then sanity-check the result against the
// raw locale-grouped output: if the compact tier somehow expands past
// the grouped form (rare locale collisions with very long abbreviations),
// we surface the grouped form to keep the axis label predictable.
//
// Examples (en-US, ja-JP):
//   0          -> "0"
//   42         -> "42"
//   1234       -> "1.23K"    / "1,234"
//   1_500_000  -> "1.5M"     / "150万"
//   3.7e12     -> "3.7T"     / "3.7兆"
//   -2_500_000 -> "-2.5M"    / "-250万"
let compactFormat: Intl.NumberFormat | undefined;
let compactCoefficientFormat: Intl.NumberFormat | undefined;
const simplifiedChineseCompactUnits = { 兆: 1e12, 京: 1e16 };
const compactCache = new Map<number, string>();

const formatCompactLocale = (val: number, formatter: Intl.NumberFormat): string => {
  if (formattingLanguage !== 'zh-CN') return formatter.format(val);
  if (val < simplifiedChineseCompactUnits.京) return formatter.format(val).replace(/万亿$/, '兆');

  compactCoefficientFormat ??= new Intl.NumberFormat(formattingLanguage, {
    maximumFractionDigits: 2,
  });
  return `${compactCoefficientFormat.format(val / simplifiedChineseCompactUnits.京)}京`;
};

const toCompactLocale = (val: number): string => {
  const cached = compactCache.get(val);
  if (cached !== undefined) return cached;
  if (!compactFormat) {
    compactFormat = new Intl.NumberFormat(getGlobalLanguage(), {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 2,
    });
  }
  const formatted = formatCompactLocale(val, compactFormat);
  if (compactCache.size >= MAX_LOCALE_CACHE) compactCache.clear();
  compactCache.set(val, formatted);
  return formatted;
};

let formattedNumberPattern: string | undefined;
const compactNumberMatchers: { pattern: RegExp; multiplier: number }[] = [];
let smallNumberFormat: Intl.NumberFormat | undefined;

const syncFormattingLanguage = (): void => {
  const language = getGlobalLanguage();
  if (language === formattingLanguage) return;
  formattingLanguage = language;
  groupingFormat = undefined;
  compactFormat = undefined;
  compactCoefficientFormat = undefined;
  scientificFormat = undefined;
  fractionalFormatters.clear();
  smallNumberFormat = undefined;
  formattedNumberPattern = undefined;
  localeCache.clear();
  compactCache.clear();
  compactNumberMatchers.length = 0;
};

const getSmallNumberFormat = (): Intl.NumberFormat => {
  smallNumberFormat ??= new Intl.NumberFormat(getGlobalLanguage(), {
    useGrouping: false,
    maximumSignificantDigits: 2,
  });
  return smallNumberFormat;
};

const parseLocaleDigits = (value: string): number => {
  const formatter = getSmallNumberFormat();
  let normalized = value;
  for (let digit = 0; digit <= 9; digit++) {
    normalized = normalized.replaceAll(formatter.format(digit), String(digit));
  }
  return Number(normalized);
};

// Include locale-specific compact units so translation placeholders consume the whole number.
export const getFormattedNumberRegex = (): RegExp => {
  syncFormattingLanguage();
  if (!formattedNumberPattern) {
    const number = String.raw`\p{Nd}(?:[\p{Nd},.\u066B\u066C\u00A0\u202F\u2007\u2009 ]*\p{Nd})?`;
    const formatter = new Intl.NumberFormat(getGlobalLanguage(), {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 2,
    });
    const patterns = new Set<string>();
    if (formattingLanguage === 'zh-CN') {
      for (const [unit, multiplier] of Object.entries(simplifiedChineseCompactUnits)) {
        patterns.add(`${number}${unit}`);
        compactNumberMatchers.push({
          pattern: new RegExp(`^(${number})${unit}$`, 'u'),
          multiplier,
        });
      }
    }
    const escape = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (let exponent = 3; exponent <= 18; exponent++) {
      for (const coefficient of [1, 2, 3, 4, 5, 11, 21, 1.5]) {
        const parts = formatter.formatToParts(coefficient * 10 ** exponent);
        if (!parts.some((part) => part.type === 'compact')) continue;
        const first = parts.findIndex((part) => part.type === 'integer');
        let last = first;
        parts.forEach((part, index) => {
          if (part.type === 'integer' || part.type === 'fraction') last = index;
        });
        const prefix = parts
          .slice(0, first)
          .map((part) => escape(part.value))
          .join('');
        const suffix = parts
          .slice(last + 1)
          .map((part) => escape(part.value))
          .join('');
        patterns.add(`${prefix}${number}${suffix}`);
        const integer = parts
          .filter((part) => part.type === 'integer')
          .map((part) => part.value)
          .join('');
        const fraction = parts.find((part) => part.type === 'fraction')?.value ?? '0';
        compactNumberMatchers.push({
          pattern: new RegExp(`^${prefix}(${number})${suffix}$`, 'u'),
          multiplier: Math.round(
            (coefficient * 10 ** exponent) / parseLocaleDigits(`${integer}.${fraction}`),
          ),
        });
      }
    }

    // Scientific values are rendered as one <num> token too. If the exponent
    // marker is left outside the match, tooltip translation sees a different
    // template (for example, `1,012E3` becomes `{0}E{1}`) and falls back to
    // English. Derive the locale's exponent separator and sign from Intl.
    const scientificFormatter = new Intl.NumberFormat(getGlobalLanguage(), {
      notation: 'scientific',
      maximumFractionDigits: 3,
    });
    for (const sample of [1.234e3, 1.234e-3]) {
      const parts = scientificFormatter.formatToParts(sample);
      const exponentSeparatorIndex = parts.findIndex((part) => part.type === 'exponentSeparator');
      const exponentIntegerIndex = parts.findIndex((part) => part.type === 'exponentInteger');
      if (exponentSeparatorIndex === -1 || exponentIntegerIndex === -1) continue;

      const exponentPrefix = parts
        .slice(exponentSeparatorIndex, exponentIntegerIndex)
        .map((part) => escape(part.value))
        .join('');
      patterns.add(`${number}${exponentPrefix}\\p{Nd}+`);
    }
    formattedNumberPattern = `[+-]?(?:${[...patterns].sort((a, b) => b.length - a.length).join('|')}|${number})%?`;
  }
  return new RegExp(formattedNumberPattern, 'gu');
};

// Comparisons which only have rendered tooltip text must retain the compact unit.
export const parseFormattedNumber = (value: string): number => {
  getFormattedNumberRegex();
  let body = value.trim().replace(/%$/, '');
  const sign = body.startsWith('-') ? -1 : 1;
  body = body.replace(/^[+-]/, '');
  const match = compactNumberMatchers.find((entry) => entry.pattern.test(body));
  const numeric = match?.pattern.exec(body)?.[1] ?? body;
  const separators = new Intl.NumberFormat(getGlobalLanguage()).formatToParts(12345.6);
  const decimal = separators.find((part) => part.type === 'decimal')?.value ?? '.';
  const group = separators.find((part) => part.type === 'group')?.value;
  let normalized = numeric;
  if (group) normalized = normalized.replaceAll(group, '');
  normalized = normalized.replaceAll(decimal, '.').replace(/\s/g, '');
  return sign * parseLocaleDigits(normalized) * (match?.multiplier ?? 1);
};

export const formatCompactNumber = (val: number): string => {
  syncFormattingLanguage();
  if (!Number.isFinite(val) || val === 0) {
    return '0';
  }

  const absVal = Math.abs(val);
  const sign = val < 0 ? '-' : '';

  // Sub-thousand values are tight enough to render with raw digits and
  // no forced decimals. Mirror formatNumber's `parseFloat` trick so
  // 0.3 renders as "0.3" rather than toPrecision(2)'s "0.30".
  if (absVal < 1000) {
    const rendered =
      Math.floor(absVal) === absVal ? absVal.toString() : getSmallNumberFormat().format(absVal);
    return `${sign}${rendered}`;
  }

  const formatted = toCompactLocale(absVal);

  // Some locales (German, etc.) emit fairly long compact abbreviations
  // such as "12,3 Mio." or "1,23 Mrd.". If a compact label is materially
  // longer than the locale's own grouped form, we surface the grouped
  // form so an axis tick never balloons past the canonical tooltip it
  // labels.
  const grouped = toLocale(absVal);
  if (formatted.length <= grouped.length + 2) {
    return `${sign}${formatted}`;
  }

  return `${sign}${grouped}`;
};

// Scientific notation uses Intl.NumberFormat with `notation: 'scientific'`,
// matching the locale of the other tiers.
let scientificCache = new Map<number, string>();
const toScientificLocale = (val: number): string => {
  const cached = scientificCache.get(val);
  if (cached !== undefined) return cached;
  if (!scientificFormat) {
    scientificFormat = new Intl.NumberFormat(getGlobalLanguage(), {
      notation: 'scientific',
      maximumFractionDigits: 3,
    });
  }
  const formatted = scientificFormat.format(val);
  if (scientificCache.size >= MAX_LOCALE_CACHE) scientificCache.clear();
  scientificCache.set(val, formatted);
  return formatted;
};

export const formatScientificNumber = (val: number): string => {
  syncFormattingLanguage();
  if (!Number.isFinite(val) || val === 0) {
    return '0';
  }
  const absVal = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (absVal < 1000) {
    const rendered =
      Math.floor(absVal) === absVal ? absVal.toString() : getSmallNumberFormat().format(absVal);
    return `${sign}${rendered}`;
  }
  return `${sign}${toScientificLocale(absVal)}`;
};

export const formatNumber = (
  val: number | string | undefined,
  options: {
    notation?: 'standard' | 'compact' | 'scientific';
    maximumFractionDigits?: number;
  } = {},
): string => {
  syncFormattingLanguage();
  if (val === undefined) {
    return '';
  }

  if (typeof val === 'string') {
    return val;
  }

  if (options.maximumFractionDigits !== undefined) {
    const notation =
      Math.abs(Math.floor(val)) < 1000
        ? 'standard'
        : (options.notation ?? (useScientificNotation ? 'scientific' : 'compact'));
    return toLocaleWithMaximumFractionDigits(val, options.maximumFractionDigits, notation);
  }

  // For values with a single digit left of the decimal (i.e. |val| < 10, non-zero non-integer),
  // show the decimal so e.g. 0.3 -> "0.3", 5.7 -> "5.7", not "0" or "5"
  if (val !== 0 && Math.abs(val) < 10 && val !== Math.floor(val)) {
    return getSmallNumberFormat().format(val);
  }

  // Floor to remove floating-point precision artifacts
  // (e.g. 42300.7000002 -> 42300)
  const floored = Math.floor(val);

  const notation = options.notation ?? (useScientificNotation ? 'scientific' : undefined);
  if (notation !== 'standard' && Math.abs(floored) >= 1000) {
    if (notation === 'scientific') {
      return formatScientificNumber(floored);
    }
    return formatCompactNumber(floored);
  }

  if (
    (floored > 0 && (floored < 999 || floored > 9999)) ||
    (floored < 0 && (floored > -999 || floored < -9999))
  ) {
    return toLocale(floored);
  }

  return '' + floored;
};
