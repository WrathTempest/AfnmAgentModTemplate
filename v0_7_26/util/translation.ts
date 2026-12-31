/**
 * Global translation store for use outside of React components.
 * This is synchronized by the TranslationProvider when the language changes.
 */

import type { Translatable, TranslatablePlural, TranslatableString } from '../types/translatable';
import { formatNumber } from './formatNumber';
import { invalidatePlayerEntityCaches } from './playerEntityCacheRevision';

type Translations = Record<string, string>;

/**
 * Create a deferred translation object. Use this in data files instead of t().
 * The translation is resolved at render time, not module load time.
 *
 * @param key The English text (also serves as the translation key)
 * @param variables Optional variables to substitute when resolved
 * @returns A TranslatableString object to be resolved later
 *
 * @example
 * // In a data file
 * import { tr } from '../util/translation';
 *
 * export const item = {
 *   name: 'Moonstone Crystal',
 *   description: tr('An extraordinary crystal formed in the {location}.', { location: 'depths' })
 * };
 */
export function tr(
  key: string,
  variables?: Record<string, Translatable | number>,
  context?: string,
): TranslatableString {
  return {
    _translatable: true,
    key,
    variables,
    context,
  };
}

/**
 * Build a composite Translatable from ordered parts, concatenated when resolved.
 *
 * Combat-log builders used to concatenate several t() results into one string during
 * the combat sim (e.g. "Consumed N Buff" + " (Removed)"). That ran translation in the
 * hot sim loop. Wrapping the parts here keeps each part's own translation key and
 * defers the lookup to render time, when t() resolves the structural template and each
 * nested part in turn. The structural key is built at runtime so it is never extracted.
 */
/**
 * `{p0}{sep}{p1}...` structural keys, cached by separator and part count.
 *
 * The key depends on nothing but those two, yet it was rebuilt character by
 * character on every call. Combat resolves thousands of log messages a round and
 * most go through here (every trTag does), so the same handful of keys were being
 * concatenated from scratch thousands of times. Separators and part counts both come
 * from a small fixed set of call sites, so this plateaus immediately.
 */
const concatKeys = new Map<string, string[]>();

/** The three-part key every trTag produces. */
const TAG_KEY = '{p0}{p1}{p2}';

const concatKey = (separator: string, count: number): string => {
  let bySeparator = concatKeys.get(separator);
  if (bySeparator === undefined) {
    bySeparator = [];
    concatKeys.set(separator, bySeparator);
  }
  const cached = bySeparator[count];
  if (cached !== undefined) return cached;
  let key = '';
  for (let i = 0; i < count; i++) {
    if (i > 0) key += separator;
    key += `{p${i}}`;
  }
  bySeparator[count] = key;
  return key;
};

/** `p0`, `p1`, ... variable names, so the common cases never build one. */
const partNames: string[] = [];
const partName = (index: number): string => {
  const cached = partNames[index];
  if (cached !== undefined) return cached;
  const name = `p${index}`;
  partNames[index] = name;
  return name;
};

export function trConcat(parts: Translatable[], separator = ''): TranslatableString {
  const variables: Record<string, Translatable> = {};
  for (let i = 0; i < parts.length; i++) {
    variables[partName(i)] = parts[i];
  }
  return { _translatable: true, key: concatKey(separator, parts.length), variables };
}

/**
 * Wrap a Translatable in markup tags, deferring resolution. Replaces the combat-sim
 * pattern `` `<tag>${t(name)}</tag>` `` so the wrapped name's translation key stays
 * intact (the markup is never folded into a translation key) and is resolved at render.
 */
/** Open/close markup per tag name. A handful of tags cover every call site. */
const tagPairs = new Map<string, readonly [string, string]>();
const tagPair = (tag: string): readonly [string, string] => {
  let pair = tagPairs.get(tag);
  if (pair === undefined) {
    pair = [`<${tag}>`, `</${tag}>`];
    tagPairs.set(tag, pair);
  }
  return pair;
};

export function trTag(tag: string, inner: Translatable): TranslatableString {
  // Built directly rather than through trConcat: the shape is always three parts,
  // so the key is the constant below and the two markup strings come from the cache
  // instead of being interpolated. Combat emits these on nearly every log line.
  const [open, close] = tagPair(tag);
  return {
    _translatable: true,
    key: TAG_KEY,
    variables: { p0: open, p1: inner, p2: close },
  };
}

/**
 * Create a deferred plural translation object. Use this in data files for pluralization.
 * The translation is resolved at render time based on the count value.
 *
 * @param countVar The name of the variable that holds the count
 * @param one Translation key for count === 1 (singular)
 * @param other Translation key for count !== 1 (plural), should use {count} placeholder
 * @param variables Additional variables to substitute
 * @returns A TranslatablePlural object to be resolved later
 *
 * @example
 * // In a data file
 * import { trPlural } from '../util/translation';
 *
 * export const item = {
 *   duration: trPlural('days', '1 day remaining', '{days} days remaining', { days: 5 })
 * };
 */
export function trPlural(
  countVar: string,
  one: string,
  other: string,
  variables?: Record<string, Translatable | number>,
): TranslatablePlural {
  return {
    _translatable: true,
    _plural: true,
    countVar,
    one,
    other,
    variables,
  };
}

/**
 * Check if a value is a TranslatableString or TranslatablePlural object.
 */
export function isTranslatable(
  value: Translatable,
): value is TranslatableString | TranslatablePlural {
  return typeof value === 'object' && value !== null && '_translatable' in value;
}

/**
 * Check if a value is a TranslatablePlural object.
 */
export function isTranslatablePlural(value: Translatable): value is TranslatablePlural {
  return isTranslatable(value) && '_plural' in value;
}

/**
 * Get the raw template string(s) from a Translatable for building composite templates.
 * For plurals, returns the 'other' (plural) form as the canonical template.
 * Use getTranslatableTemplates() for extraction when you need ALL forms.
 */
export function getRawTemplate(value: Translatable): string {
  if (isTranslatablePlural(value)) {
    return value.other;
  }
  if (isTranslatable(value)) {
    return value.key;
  }
  return value;
}

/**
 * Resolve a Translatable to its English string with all variables expanded.
 * Unlike t(), this never looks up translations — it only substitutes variables
 * using the English keys recursively.
 *
 * Use this when building composite translation keys where the resolved English
 * name must be embedded (e.g. "Gain 3 stacks of Fire Resonance").
 */
export function resolveEnglish(value: Translatable): string {
  if (typeof value === 'string') return value;
  if (isTranslatablePlural(value)) {
    return value.other;
  }
  if (isTranslatable(value)) {
    let result = value.key;
    if (value.variables) {
      for (const [k, v] of Object.entries(value.variables)) {
        result = result.replaceAll(`{${k}}`, typeof v === 'number' ? String(v) : resolveEnglish(v));
      }
    }
    return result;
  }
  return value;
}

/**
 * Get ALL template strings from a Translatable for extraction purposes.
 * For plurals, returns BOTH singular and plural forms since both need translation.
 * For regular strings/TranslatableString, returns a single-element array.
 */
export function getTranslatableTemplates(value: Translatable): string[] {
  if (isTranslatablePlural(value)) {
    return [value.one, value.other];
  }
  if (isTranslatable(value)) {
    return [value.key];
  }
  return [value];
}

/**
 * Expand a Translatable in English only, substituting all variables into the template.
 * This does NOT perform any translation lookup - it only uses the English template strings.
 * Useful for generating stable identifiers or flags from Translatables.
 */
export function getExpandedTemplate(value: Translatable): string {
  return t(value, undefined, undefined, true);
}

// ── Plural expression evaluation ─────────────────────────────────────────────
// These functions evaluate [[value | condition : word | default]] templates.
// Kept here (not in tooltipTagExpander) so translation.ts can use them without
// creating a circular dependency.

function evaluatePluralCondition(condition: string, value: number): boolean {
  condition = condition.trim();

  const comparisonMatch = condition.match(/^(>=|<=|>|<)(\d+)$/);
  if (comparisonMatch) {
    const operator = comparisonMatch[1];
    const compareValue = parseInt(comparisonMatch[2], 10);
    switch (operator) {
      case '>':
        return value > compareValue;
      case '<':
        return value < compareValue;
      case '>=':
        return value >= compareValue;
      case '<=':
        return value <= compareValue;
    }
  }

  const moduloMatch = condition.match(/^%(\d+)(=|!=)(\d+)(?:-(\d+))?$/);
  if (moduloMatch) {
    const divisor = parseInt(moduloMatch[1], 10);
    const operator = moduloMatch[2];
    const rangeStart = parseInt(moduloMatch[3], 10);
    const rangeEnd = moduloMatch[4] !== undefined ? parseInt(moduloMatch[4], 10) : rangeStart;
    const modValue = value % divisor;
    if (operator === '=') {
      return modValue >= rangeStart && modValue <= rangeEnd;
    } else {
      return modValue < rangeStart || modValue > rangeEnd;
    }
  }

  const rangeMatch = condition.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    return value >= parseInt(rangeMatch[1], 10) && value <= parseInt(rangeMatch[2], 10);
  }

  const exactMatch = condition.match(/^(\d+)$/);
  if (exactMatch) {
    return value === parseInt(exactMatch[1], 10);
  }

  console.warn(`Unknown plural condition format: ${condition}`);
  return false;
}

function evaluatePluralCompound(compound: string, value: number): boolean {
  return compound.split('&').every((cond) => evaluatePluralCondition(cond, value));
}

/**
 * Evaluate a [[value | condition : word | condition : word | default]] plural expression.
 * Exported so tooltipTagExpander.ts can import it instead of duplicating this logic.
 */
export function evaluatePluralExpression(expr: string): string {
  const parts = expr.split('|').map((p) => p.trim());

  if (parts.length < 2) {
    console.warn(`Invalid plural expression (need at least value and default): [[${expr}]]`);
    return expr;
  }

  const value = parseFloat(parts[0]);
  if (isNaN(value)) {
    console.warn(`Invalid value in plural expression: [[${expr}]]`);
    return parts[parts.length - 1];
  }

  for (let i = 1; i < parts.length - 1; i++) {
    const colonIndex = parts[i].indexOf(':');
    if (colonIndex === -1) continue;
    const condition = parts[i].substring(0, colonIndex).trim();
    const word = parts[i].substring(colonIndex + 1).trim();
    if (evaluatePluralCompound(condition, value)) {
      return word;
    }
  }

  const lastPart = parts[parts.length - 1];
  const colonIndex = lastPart.indexOf(':');
  if (colonIndex !== -1) {
    return lastPart.substring(colonIndex + 1).trim();
  }
  return lastPart;
}

let globalTranslations: Translations = {};
let globalLanguage = 'en';

export function getGlobalTranslations(): Readonly<Translations> {
  return globalTranslations;
}

/**
 * Set the global translations. Called by TranslationProvider when translations are loaded.
 */
export function setGlobalTranslations(translations: Translations): void {
  globalTranslations = translations;
  invalidatePlayerEntityCaches();
}

/**
 * Set the global language. Called by TranslationProvider when language changes.
 */
export function setGlobalLanguage(language: string): void {
  if (globalLanguage === language) return;
  globalLanguage = language;
  invalidatePlayerEntityCaches();
}

/**
 * Get the current global language.
 */
export function getGlobalLanguage(): string {
  return globalLanguage;
}

function resolveTranslation(
  english: string,
  variables?: Record<string, Translatable | number>,
  context?: string,
  englishOnly?: boolean,
): string {
  if (!english || !(typeof english === 'string')) {
    return '';
  }

  // Check if wrapped in matching markup tags like <name>...</name>
  // If full string not in translations, try translating inner content
  const tagMatch = english.match(/^(<([a-zA-Z][a-zA-Z0-9]*)[^>]*>)(.*?)(<\/\2>)$/s);
  if (tagMatch && (englishOnly || !(english in globalTranslations))) {
    const [, openTag, , innerContent, closeTag] = tagMatch;
    // Recursively translate the inner content
    const translatedInner = resolveTranslation(innerContent, variables, context, englishOnly);
    return openTag + translatedInner + closeTag;
  }

  let result: string | undefined;

  if (!englishOnly) {
    // If context provided, try contextual key first (e.g., "Manual:speed")
    if (context) {
      const contextualKey = `${english}:${context}`;
      result = globalTranslations[contextualKey];
    }

    // Fall back to non-contextual lookup
    if (result === undefined) {
      result = globalTranslations[english];
    }
  }

  // If still not found (or englishOnly), use the original English
  if (result === undefined) {
    result = english;
  }

  // Enforce that leading/trailing whitespace matches the English key.
  // Strip whitespace from the translation and reapply English whitespace.
  //
  // Fast path: the vast majority of strings have no leading/trailing whitespace
  // on either the english key or the resolved translation. Check the first and
  // last chars cheaply via charCodeAt before falling back to regex.
  const isWs = (c: number): boolean => c === 32 || c === 9 || c === 10 || c === 13 || c === 12;
  const eLen = english.length;
  const rLen = result.length;
  const eHasLeadingWs = eLen > 0 && isWs(english.charCodeAt(0));
  const eHasTrailingWs = eLen > 0 && isWs(english.charCodeAt(eLen - 1));
  const rHasLeadingWs = rLen > 0 && isWs(result.charCodeAt(0));
  const rHasTrailingWs = rLen > 0 && isWs(result.charCodeAt(rLen - 1));
  if (eHasLeadingWs || eHasTrailingWs || rHasLeadingWs || rHasTrailingWs) {
    const englishLeading = eHasLeadingWs ? (english.match(/^\s*/)?.[0] ?? '') : '';
    const englishTrailing = eHasTrailingWs ? (english.match(/\s*$/)?.[0] ?? '') : '';
    const core =
      rHasLeadingWs || rHasTrailingWs ? result.replace(/^\s+/, '').replace(/\s+$/, '') : result;
    result = englishLeading + core + englishTrailing;
  }

  // Substitute variables if provided
  if (variables) {
    for (const [key, value] of Object.entries(variables)) {
      let insertVal = value;
      if (typeof value === 'number') {
        insertVal = formatNumber(value);
      } else {
        insertVal = t(value, undefined, undefined, englishOnly);
      }
      result = result.replaceAll(`{${key}}`, String(insertVal));
    }
  }

  // Auto-evaluate [[...]] plural expressions.
  // If the value part is already a number (from prior substitution), evaluate immediately.
  // If it's still an unresolved placeholder like {0}, try to find a number from variables:
  //   - exactly 1 numeric variable → use it
  //   - multiple → pick by hierarchy (direct key match, then amount/stacks/value/count/...)
  //   - 0 numeric variables, or multiple with no sensible name → leave intact
  //     (translateItemBuffGain relies on this: it fills {0} externally via insertNumericPlaceholders)
  if (result.includes('[[')) {
    const numericVars = variables
      ? Object.entries(variables).filter((e): e is [string, number] => typeof e[1] === 'number')
      : [];
    const PLURAL_HIERARCHY = ['amount', 'stacks', 'value', 'count', 'num', 'quantity'];

    result = result.replace(/\[\[([^\]]+)\]\]/g, (_match, expr: string) => {
      const firstPipe = expr.indexOf('|');
      if (firstPipe === -1) return `[[${expr}]]`;
      const valuePart = expr.substring(0, firstPipe).trim();

      if (/^-?\d+(\.\d+)?$/.test(valuePart)) {
        return evaluatePluralExpression(expr);
      }

      // Value is an unresolved placeholder — find a number from variables
      let resolved: number | undefined;
      if (numericVars.length === 1) {
        resolved = numericVars[0][1];
      } else if (numericVars.length > 1) {
        const directKey = valuePart.replace(/^\{|\}$/g, '');
        const candidates = [directKey, ...PLURAL_HIERARCHY];
        for (const key of candidates) {
          const entry = numericVars.find(([k]) => k === key);
          if (entry) {
            resolved = entry[1];
            break;
          }
        }
      }

      if (resolved === undefined) return `[[${expr}]]`;
      return evaluatePluralExpression(expr.replace(valuePart, String(resolved)));
    });
  }

  return result;
}

export function t(
  value: Translatable,
  variables?: Record<string, Translatable | number>,
  context?: string,
  englishOnly?: boolean,
): string {
  if (isTranslatablePlural(value)) {
    const count = value.variables?.[value.countVar];
    const numCount = typeof count === 'number' ? count : Number(count) || 0;
    const key = numCount === 1 ? value.one : value.other;
    return resolveTranslation(key, variables ?? value.variables, context, englishOnly);
  }
  if (isTranslatable(value)) {
    // Use context from the TranslatableString if not passed directly
    return resolveTranslation(
      value.key,
      {
        ...(value.variables ?? {}),
        ...(variables ?? {}),
      },
      value.context ?? context,
      englishOnly,
    );
  }
  return resolveTranslation(value, variables, context, englishOnly);
}

// ── Item buff gain template helpers ──────────────────────────────────────────
// These build the translation keys used by item tooltips for "Gain N stacks of X".
// Kept here (not in tooltipUtils) so they can be tested without React/DOM deps.

/**
 * Sentinels that wrap an item-effectiveness suffix while it is carried inside a numeric
 * value through the translate-then-reinsert pipeline. They keep the suffix out of the
 * translation key (so lookups still match the stored, suffix-free key) and let
 * insertNumericPlaceholders move the suffix to after the closing </num> once the value
 * has been reinserted. Non-printing chars so they never collide with real content.
 */
export const IE_SUFFIX_OPEN = '\x00IE\x00';
export const IE_SUFFIX_CLOSE = '\x00/IE\x00';

/**
 * Re-inserts numeric values into a template that has numbered placeholders ({0}, {1}, ...).
 */
export const insertNumericPlaceholders = (template: string, values: string[]): string => {
  let result = template;
  for (let i = 0; i < values.length; i++) {
    result = result.replace(new RegExp(`\\{${i}\\}`, 'g'), values[i]);
  }

  // Relocate any item-effectiveness suffix carried inside a value to AFTER the closing
  // </num> tag, so the orange "(+/-N%)" renders outside the number span as intended.
  if (result.includes(IE_SUFFIX_OPEN)) {
    result = result.replace(
      /\x00IE\x00([\s\S]*?)\x00\/IE\x00<\/num>/g,
      (_m, suffix: string) => `</num>${suffix}`,
    );
    // Fallback: if a translation dropped the surrounding <num> tags, inline the suffix
    // in place rather than leaving sentinel characters in the output.
    result = result.replace(/\x00IE\x00([\s\S]*?)\x00\/IE\x00/g, (_m, suffix: string) => suffix);
  }

  return result;
};

/**
 * Extract the raw English key and variables from a Translatable.
 * For TranslatableString, returns { key, variables }.
 * For plain strings, returns { key: value, variables: undefined }.
 */
export function extractKeyAndVariables(value: Translatable): {
  key: string;
  variables: Record<string, Translatable | number> | undefined;
} {
  if (isTranslatable(value)) {
    return { key: getRawTemplate(value), variables: value.variables };
  }
  return { key: typeof value === 'string' ? value : String(value), variables: undefined };
}

/**
 * Build the translation key for "Gain N stacks of BuffName" and resolve it.
 *
 * Accepts a Translatable so that TranslatableString variables (e.g. {element})
 * are kept as placeholders in the key for translators, then substituted after
 * translation lookup.
 *
 * For tr("{element} Boost", { element: tr("Fire") }) the key becomes:
 *   "Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>{element} Boost</name>"
 * Translators see {element} in context. After lookup, {element} → translated "Fire".
 */
export const translateItemBuffGain = (
  stacks: number,
  buffDisplayName: Translatable,
  // Inline comparison delta (e.g. " <good>(+2)</good>") spliced between the
  // stack count and the noun so it reads "8 (+2) stacks of Qi Vial" rather
  // than "8 stacks of Qi Vial (+2)". Empty by default; preserves the
  // pre-diff output for any caller that does not compare stacks.
  diffSuffix = '',
): string => {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const templateKey = `Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  const translated = insertNumericPlaceholders(t(templateKey, variables), [stacks.toString()]);
  return diffSuffix ? translated.replace('</num>', `</num>${diffSuffix}`) : translated;
};

/**
 * Build "Gain N <name>BuffName</name> each combat" and resolve it.
 * Same variable-forwarding approach as translateItemBuffGain.
 */
export const translateEachCombatBuffGain = (
  stacks: number,
  buffDisplayName: Translatable,
): string => {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const templateKey = `Gain <num>{stacks}</num> <name>${rawName}</name> each combat`;
  return t(templateKey, { stacks, ...variables });
};

/**
 * Build "Gain N <name>BuffName</name> each craft" and resolve it.
 * Same variable-forwarding approach as translateItemBuffGain.
 */
export const translateEachCraftBuffGain = (
  stacks: number,
  buffDisplayName: Translatable,
): string => {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const templateKey = `Gain <num>{stacks}</num> <name>${rawName}</name> each craft`;
  return t(templateKey, { stacks, ...variables });
};
