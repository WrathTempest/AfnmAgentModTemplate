import parse, { Element, Text } from 'html-react-parser';
import { ElementType } from 'domelementtype';
import { createElement } from 'react';
import { CombatStatistic, Scaling } from '../../types/stat';
import { evaluateScaling, evaluateDefensiveScaling } from '../../util/evaluateScaling';
import {
  formatNumber,
  getFormattedNumberRegex,
  parseFormattedNumber,
} from '../../util/formatNumber';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { ArtefactTechnique, Buff, CombatEntity } from '../../types';
import {
  getRawTemplate,
  IE_SUFFIX_OPEN,
  IE_SUFFIX_CLOSE,
  insertNumericPlaceholders,
  isTranslatable,
  t,
} from '../../util/translation';
import type { Translatable } from '../../types/translatable';
import { expandTooltipTags } from './tooltipTagExpander';
import { GlitchText } from '../GlitchText';
import type { TechniqueElement } from '../../types/element';

export const calculateActualNumber = (
  amount: Scaling,
  variables: Record<string, number>,
  entity?: CombatEntity,
  defensive = false,
): number => {
  if (amount.multiplier) {
    amount = { ...amount, multiplier: undefined };
  }

  if (!amount.keepEqnForTooltip && amount.eqn) {
    amount = { ...amount, eqn: undefined };
  }

  if (amount.scaling) {
    variables[amount.scaling] = 1;
  }

  if (amount.eqn === 'toxicity/maxtoxicity') {
    variables = { ...variables };
    variables.toxicity = variables.maxtoxicity;
  }

  let evaluated = (defensive ? evaluateDefensiveScaling : evaluateScaling)(
    amount,
    variables,
    entity ? getTechniqueSlots(entity.realm) : 1,
  );
  if (evaluated > 1 || evaluated < -1) {
    evaluated = Math.floor(evaluated);
  }

  return evaluated;
};

export const asAmount = (value: number | string): string => {
  return `<num>${formatNumber(value)}</num>`;
};

export const scalingBonusSuffix = (scaling: Scaling, variables: Record<string, number>): string => {
  let suffix = '';
  if (scaling.scalesWithRoomEffectiveness) {
    const bonus = variables.roomEffectiveness ?? 0;
    if (bonus !== 0)
      suffix += ` <item_effectiveness>(${bonus > 0 ? '+' : ''}${formatNumber(bonus)}%)</item_effectiveness>`;
  }
  if (scaling.isItem) {
    const ie = Math.floor(variables['itemEffectiveness'] ?? 0);
    if (ie !== 0) {
      const sign = ie > 0 ? '+' : '';
      suffix += ` <item_effectiveness>(${sign}${ie}%)</item_effectiveness>`;
    }
  }

  if (scaling.scalesWithCharisma) {
    const charismaBonus = Math.round(((variables['charismaMultiplier'] ?? 1) - 1) * 100);
    if (charismaBonus !== 0) {
      const sign = charismaBonus > 0 ? '+' : '';
      suffix += ` <charisma_scaling>(${sign}${charismaBonus}%)</charisma_scaling>`;
    }
  }

  return suffix;
};

/**
 * Returns a formatted stack count with a plural expression.
 *
 * Format: [[value | condition : word | condition : word | default]]
 *
 * The value is embedded for runtime evaluation. When extracting templates,
 * the value is stripped, leaving just the rules for translators to localize.
 *
 * Example: asStacks(3) → "<num>3</num> [[3 | 1 : stack | stacks]]"
 *
 * Translators can then provide their own rules:
 * - Russian: [[{0} | %10=1 & %100!=11 : стек | %10=2-4 & %100!=12-14 : стека | стеков]]
 *
 * Condition syntax:
 * - `1` → value == 1
 * - `2-4` → value in range [2, 4]
 * - `>1` → value > 1
 * - `<5` → value < 5
 * - `>=2` → value >= 2
 * - `<=10` → value <= 10
 * - `%10=1` → value % 10 == 1
 * - `%10=2-4` → value % 10 in range [2, 4]
 * - `%100!=11-14` → value % 100 NOT in range [11, 14]
 * - `&` → AND (combine multiple conditions)
 */
export const asStacks = (value: number): string => {
  return `<num>${formatNumber(value)}</num> [[${value} | 1 : stack | stacks]]`;
};

export const asName = (name: string): string => {
  return `<name>${name?.replaceAll('_', ' ')}</name>`;
};

export const asBuff = (buff: Buff): string => {
  const name = buff.displayName ? getRawTemplate(buff.displayName) : buff.name;
  return asName(name);
};

/**
 * Substitutes placeholder values in a template string.
 * Does NOT convert tags or add formatting - just replaces {key} with values.
 */
export const substituteTemplatePlaceholders = (
  template: string,
  templateValues: Map<string, string>,
): string => {
  for (const entry of templateValues.entries()) {
    template = template.replaceAll('{' + entry[0] + '}', entry[1]);
  }
  return template;
};

/**
 * Extracts all numeric values from text, replacing them with numbered placeholders.
 * Returns the template with {0}, {1}, etc. placeholders and the extracted values.
 * Numbers include: integers, decimals, percentages, comma-separated, with optional +/- signs.
 * Examples: 100, +50, -25, 0.5, +0.5%, -10%, 43,546, 1,234,567, 1 000 000 (space separators)
 *
 * IMPORTANT: For plural expressions [[value | conditions...]], only the VALUE is replaced,
 * not the numbers in the conditions. This preserves the rule syntax for translators.
 */
export const extractNumericPlaceholders = (
  text: string,
): { template: string; values: string[] } => {
  const values: string[] = [];
  // Support spaces and non-breaking spaces as thousand separators (e.g., Russian: "1 000 000").
  // Intl never groups with a plain space: it picks a non-breaking variant per locale, and French
  // switched from U+00A0 to U+202F (narrow no-break space) in ICU 72. A separator missing from
  // this class splits one grouped number across two placeholders, so the generated key no longer
  // matches the stored one and the line falls back to English (issue #8644). U+2007 (figure
  // space) and U+2009 (thin space) are the remaining space-class separators Intl emits.
  const numberRegex = getFormattedNumberRegex();

  // Mask scaling and harmony suffixes before extracting numbers so live bonuses
  // leave the translation key unchanged. Keep consecutive suffixes together so
  // they can be restored after the same translated <num> value.
  const numericSuffixRegex =
    /(?:\s*<(item_effectiveness|charisma_scaling|good|bad)>\([^)]+\)<\/\1>)+/g;
  const ieMarker = '\x00IEMARK\x00';
  const ieSuffixes: string[] = [];
  let template = text.replace(numericSuffixRegex, (suffix) => {
    ieSuffixes.push(suffix);
    return ieMarker;
  });

  // First, handle plural expressions specially - only replace the value part (before first |)
  template = template.replace(/\[\[([^\]]+)\]\]/g, (match, inner: string) => {
    const pipeIndex = inner.indexOf('|');
    if (pipeIndex === -1) {
      // No pipe, not a valid plural expression, process normally
      return match;
    }

    // Split into value part and rules part
    const valuePart = inner.substring(0, pipeIndex);
    const rulesPart = inner.substring(pipeIndex); // includes the |

    // Only replace numbers in the value part
    const newValuePart = valuePart.replace(numberRegex, (numMatch) => {
      const index = values.length;
      values.push(numMatch);
      return `{${index}}`;
    });

    return `[[${newValuePart}${rulesPart}]]`;
  });

  // Now replace numbers outside of plural expressions
  // We need to avoid double-processing, so temporarily mark plural expressions
  const pluralMarker = '\x00PLURAL\x00';
  const pluralExpressions: string[] = [];

  template = template.replace(/\[\[[^\]]+\]\]/g, (match) => {
    pluralExpressions.push(match);
    return pluralMarker;
  });

  // Replace remaining numbers
  template = template.replace(numberRegex, (match) => {
    const index = values.length;
    values.push(match);
    return `{${index}}`;
  });

  // Restore plural expressions
  let pluralIndex = 0;
  template = template.replace(new RegExp(pluralMarker, 'g'), () => {
    return pluralExpressions[pluralIndex++];
  });

  // Fold each masked numeric suffix back into the value of the <num>{N}</num>
  // immediately preceding it, then drop the marker from the template so it matches the
  // suffix-free extraction key. The placeholder keeps its positional index (assigned during
  // the number pass above), so the runtime key matches the stored key. The suffix is carried
  // inside the value wrapped in IE sentinels which insertNumericPlaceholders relocates to
  // after the closing </num>.
  //
  // We can't require the marker to sit directly after `</num>`: some templates (e.g.
  // buffSelf/buffTarget's "gain <num>{N}</num> of <name>X</name> <item_effectiveness>...")
  // place the marker after a <name> tag. Without this relaxation the marker would leak
  // into the output as the literal text "IEMARK" (issue #8923).
  const escapedMarker = ieMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const markerRegex = new RegExp(escapedMarker, 'g');
  let ieIndex = 0;
  while (true) {
    const match = markerRegex.exec(template);
    if (!match) break;
    const markerStart = match.index;
    const beforeMarker = template.substring(0, markerStart);
    const numRegex = /<num>\{(\d+)\}<\/num>/g;
    let lastNum: RegExpExecArray | null = null;
    let numScan: RegExpExecArray | null;
    while ((numScan = numRegex.exec(beforeMarker)) !== null) {
      lastNum = numScan;
    }
    const suffix = ieSuffixes[ieIndex++];
    if (lastNum) {
      const index = Number(lastNum[1]);
      values[index] = `${values[index]}${IE_SUFFIX_OPEN}${suffix}${IE_SUFFIX_CLOSE}`;
    }
    // Strip the marker from the template either way so it cannot leak into the output.
    template =
      template.substring(0, markerStart) + template.substring(markerStart + ieMarker.length);
    markerRegex.lastIndex = 0;
  }

  return { template, values };
};

/** Extraction and display must choose the same key, independent of the loaded language. */
export const translateBuffTemplate = (
  source: Translatable,
  expanded: string,
  variables?: Record<string, Translatable | number>,
  rawTemplate?: boolean,
): string => {
  if (isTranslatable(source) && 'key' in source && source.context && source.key === expanded) {
    return rawTemplate ? source.key : t(source, variables);
  }
  const { template, values } = extractNumericPlaceholders(expanded);
  if (rawTemplate) return template;
  return insertNumericPlaceholders(t(template, variables), values);
};

/**
 * Builds an inline diff suffix comparing a stat's current value against another item's value,
 * for use when displaying an equipment comparison. Returns a string (with <good>/<bad> tags) to
 * append directly after a stat's <num>...</num> token, e.g. " <good>(+5%)</good>" for an increase
 * or " <bad>(-5%)</bad>" for a decrease. Set `negativeIsGood` for target-applied inflictions
 * where a more-negative stat value is beneficial to the player.
 *
 * Returns '' when there is no comparison (other is undefined) or when there is no change.
 */
/**
 * Stats where a more-negative value is beneficial to the player when the stat
 * is applied to a target. For these, a decrease in the enemy's stat is a
 * positive change (green diff). For everything else, including
 * `vulnerability` and `weakness` applied to the enemy, a more-positive value
 * is the positive change (green diff).
 */
const negativeIsGoodStats = new Set<CombatStatistic>([
  'barrierMitigation',
  'protection',
  'dr',
  'resistance',
]);

/**
 * True when a positive delta in `stat` is a negative outcome for the player
 * and therefore should be rendered with the `<bad>` diff tag. This is only
 * meaningful for buffs applied to a target (i.e. `applicationEntity` is set);
 * for self-applied buffs the more-positive-is-good rule always applies.
 */
export const isStatNegativeIsGood = (stat: CombatStatistic): boolean =>
  negativeIsGoodStats.has(stat);

export const statDiffSuffix = (
  current: number,
  other: number | undefined,
  percent = false,
  negativeIsGood = false,
): string => {
  if (other === undefined) return '';
  const diff = current - other;
  if (diff === 0) return '';
  const pct = percent ? '%' : '';
  const isGood = negativeIsGood ? diff < 0 : diff > 0;
  const tag = isGood ? 'good' : 'bad';
  const value = diff > 0 ? '+' + formatNumber(diff) : formatNumber(diff);
  return ` <${tag}>(${value}${pct})</${tag}>`;
};

/**
 * Computes the inline diff suffix for a single buff stat line, picking the
 * `negativeIsGood` polarity per-stat so that target-applied `vulnerability`
 * and `weakness` deltas stay green (more-positive-is-good for the player)
 * even though the surrounding buff is applied to the enemy.
 */
export const statDiffSuffixForBuffStat = (
  stat: CombatStatistic,
  current: number,
  other: number | undefined,
  percent: boolean,
  isTargetApplied: boolean,
): string => statDiffSuffix(current, other, percent, isTargetApplied && isStatNegativeIsGood(stat));

/**
 * The rendered display value of a single buff stat, captured at generation time
 * so a comparison tooltip can diff two buffs without re-parsing locale-formatted
 * strings (whose decimal/grouping separators vary by locale). `value` is the
 * number shown to the player (e.g. 5 for a "+5%" power line, 0.6 for "+0.6%"),
 * and `percent` records whether that number renders with a trailing '%'.
 *
 * `maxValue` is the value of the `up to a maximum of X%` suffix in the scaling
 * description (e.g. 51 for a "max 51%" line), computed by every branch in
 * `getBuffStatsTooltipString` from `exp.max` when present and from the
 * stat's own `value` otherwise. Required (not optional) so every branch
 * must explicitly decide what to store, keeping the max-diff path honest
 * (issue #9054).
 */
export interface StatDisplayValue {
  value: number;
  percent: boolean;
  maxValue: number;
  /** Maximum fractional digits used when rendering the stat value. */
  maximumFractionDigits?: number;
  /** Whether the maximum itself is displayed as a percentage. Multiplicative
   * percentage stats show their cap as a number of stacks instead. */
  maxPercent?: boolean;
}

/**
 * Rebuilds the exact `<num>` body a stat renders (sign + formatted value + optional
 * '%') so a diff pass can match a rendered token back to the stat it came from
 * using the same formatNumber the tooltip used, rather than parsing digits out of
 * a locale-formatted string.
 */
const renderedStatBody = (sv: StatDisplayValue): string =>
  (sv.value > 0 ? '+' : '') +
  formatNumber(sv.value, { maximumFractionDigits: sv.maximumFractionDigits }) +
  (sv.percent ? '%' : '');

/**
 * Rebuilds the `<num>` body a stat's *maximum* renders, mirroring
 * `renderedStatBody` but for the `maxValue` slot of `StatDisplayValue`. The
 * maximum never carries a leading '+' (it is shown as "max 51%", not
 * "max +51%"), so this differs from the per-rate body only in the sign.
 */
const renderedStatMaxBody = (sv: StatDisplayValue): string =>
  formatNumber(sv.maxValue) + ((sv.maxPercent ?? sv.percent) ? '%' : '');

/**
 * Appends inline green/red diff suffixes (e.g. " <good>(+1%)</good>") to the
 * `<num>` tokens of a rendered buff stats tooltip, comparing each stat's value
 * against the same stat on the comparison buff (e.g. the base item during a
 * reforge preview). Each token is matched to a stat by reconstructing that
 * stat's rendered body and comparing strings, so tokens for literal numbers in
 * a custom statsTooltip (which match no stat) are left untouched. A stat is
 * consumed once matched so repeated values across stats still pair one-to-one.
 *
 * A stat's *maximum* (e.g. the "up to a maximum of 51%" appended by the scaling
 * description) carries its own `<num>` token that does not match the per-rate
 * `value` body, so this pass also tries the maximum body for each stat. The
 * rate and maximum deltas land on their respective `<num>` tokens without
 * stealing one another's match (issue #8826).
 *
 * Set `negativeIsGood` for target-applied inflictions whose more-negative stat
 * value is beneficial to the player.
 */
export const applyBuffStatDiff = (
  rendered: string,
  current: Map<CombatStatistic, StatDisplayValue>,
  other: Map<CombatStatistic, StatDisplayValue>,
  negativeIsGood = false,
): string => {
  const usedRate = new Set<CombatStatistic>();
  const usedMax = new Set<CombatStatistic>();
  return rendered.replace(/<num>([^<]*)<\/num>/g, (full, body: string) => {
    let matchedStat: CombatStatistic | undefined;
    let isMax = false;
    for (const [stat, sv] of current) {
      if (!usedRate.has(stat) && renderedStatBody(sv) === body) {
        matchedStat = stat;
        break;
      }
      if (!usedMax.has(stat) && renderedStatMaxBody(sv) === body) {
        matchedStat = stat;
        isMax = true;
        break;
      }
    }
    if (matchedStat === undefined) return full;
    if (isMax) {
      usedMax.add(matchedStat);
    } else {
      usedRate.add(matchedStat);
    }
    const cur = current.get(matchedStat)!;
    // A stat missing from the comparison buff is already rendered as a wholly
    // green added row. Appending its full value again as a zero-baseline delta
    // would duplicate the number.
    const otherSv = other.get(matchedStat);
    if (!otherSv) return full;
    const otherValue = isMax ? otherSv.maxValue : otherSv.value;
    if (!Number.isFinite(otherValue)) return full;
    const curValue = isMax ? cur.maxValue : cur.value;
    const percent = isMax ? (cur.maxPercent ?? cur.percent) : cur.percent;
    return full + statDiffSuffix(curValue, otherValue, percent, negativeIsGood);
  });
};

/**
 * Diffs the numbers in a buff's main effect tooltip (e.g. "gain 2 stacks of X")
 * against the same buff on the comparison item, appending an inline green/red
 * delta after each changed number. Both strings are the finalized tooltips from
 * getBuffTooltipString, where numbers are already expanded to
 * `<span class="tooltip-num">…</span>`. Number spans are paired by position,
 * which is safe because the two buffs share the same effect template (an upgrade
 * only changes the numbers); if the counts differ (the effect structure changed)
 * the tooltip is left untouched rather than risk a wrong pairing.
 */
export const applyMainTooltipDiff = (current: string, other: string): string => {
  const numRegex = /<span class="tooltip-num">([^<]*)<\/span>/g;
  const otherBodies = [...other.matchAll(numRegex)].map((m) => m[1]);
  const currentCount = [...current.matchAll(numRegex)].length;
  if (otherBodies.length !== currentCount) return current;
  let i = 0;
  return current.replace(numRegex, (full, body: string) => {
    const otherBody = otherBodies[i++];
    const cur = parseFormattedNumber(body);
    const oth = parseFormattedNumber(otherBody);
    if (!isFinite(cur) || !isFinite(oth) || cur === oth) return full;
    return full + statDiffSuffix(cur, oth, body.trim().endsWith('%'));
  });
};

/**
 * Looks up the buff on the comparison item with the same name as `buff`.
 * Used by item tooltips (clothing/artefact/talisman/mount) when rendering
 * a comparison against another item: the player needs to see how a buff's
 * initial stacks, condition, etc. changed between the items, not just the
 * top-level "On combat start" row. `others` accepts ItemBuffEntry-shaped
 * rows (anything exposing a `.buff` property) so callers can pass either the
 * raw `Item.buffs` array or the array rendered by `renderItemBuffDiff`.
 * Returns undefined when no counterpart exists or the array is missing.
 */
export const findMatchingBuff = <B extends { name: string }>(
  buff: B,
  others: ReadonlyArray<{ buff: B }> | undefined,
): B | undefined => {
  if (!others) return undefined;
  // Defensive lookup: callers occasionally pass the raw Buff[] shape (where
  // each entry IS a buff and has no `.buff` wrapper). Those entries are not
  // diff candidates, so treat them as non-matches rather than throwing.
  return others.find((o) => o.buff?.name === buff.name)?.buff;
};

/**
 * Walks a technique's effects and returns the first referenced buff with the
 * given name. Used when comparing two techniques (e.g. during a reforge
 * preview) to look up the counterpart child buff on the comparison item so
 * the auxiliary tooltip can show its diff. Duck-types across the various
 * TechniqueEffect variants (buffSelf/buffTarget/convertSelf/mergeSelf) whose
 * buff-bearing fields are named differently.
 */
export const findReferencedBuffOnTechnique = (
  technique: ArtefactTechnique,
  name: string,
): Buff | undefined => {
  for (const effect of technique.effects) {
    // TechniqueEffect is a discriminated union; each variant names its buff-bearing field differently.
    // Duck-type each common field rather than re-narrowing the union to keep callers lean.
    const ref = effect as unknown as {
      buff?: Buff | string;
      source?: Buff;
      target?: Buff;
      sourceBuff?: Buff;
      targetBuff?: Buff;
      amount?: { buff?: Buff };
    };
    if (typeof ref.buff === 'object' && ref.buff?.name === name) {
      return ref.buff;
    }
    if (typeof ref.source === 'object' && ref.source?.name === name) {
      return ref.source;
    }
    if (typeof ref.target === 'object' && ref.target?.name === name) {
      return ref.target;
    }
    if (typeof ref.sourceBuff === 'object' && ref.sourceBuff?.name === name) {
      return ref.sourceBuff;
    }
    if (typeof ref.targetBuff === 'object' && ref.targetBuff?.name === name) {
      return ref.targetBuff;
    }
    if (typeof ref.amount?.buff === 'object' && ref.amount.buff?.name === name) {
      return ref.amount.buff;
    }
  }
  return undefined;
};

/**
 * Strips locale-aware separators (commas, spaces, non-breaking spaces,
 * trailing periods) from a formatted number string so two equivalent
 * representations (e.g. "56,909" vs "56909") compare equal. Used by
 * applyTechniqueDiff to match a rendered <num> tag back to a placeholder
 * key without relying on positional pairing that breaks when the template
 * interleaves hardcoded literal <num> tags (stack thresholds) with
 * substituted values.
 */
export const stripNumericFormatting = (value: string): string => {
  return value.replace(/[\s,. ]/g, '');
};

// Mirrors formatNumber's display rule per side so per-side artifacts cancel
// cleanly when subtracted (e.g. 1,257,137.4 - 727,509.5 = 529,628).
const asDisplayedNumber = (value: number): number => {
  if (value !== 0 && Math.abs(value) < 10 && value !== Math.floor(value)) {
    return parseFloat(value.toPrecision(2));
  }
  return Math.floor(value);
};

/**
 * Applies inline stat diffs (e.g. " <good>(+5)</good>") to a translated
 * technique tooltip, but only for `<num>` tags whose value matches a
 * placeholder key referenced by the raw template. Static `<num>` literals
 * (e.g. `<num>15</num>` stack thresholds hardcoded in the template) are
 * left untouched.
 *
 * The pairing strategy pairs each `<num>` with the first still-unconsumed
 * key whose stripped numeric representation equals the rendered tag's
 * content. This is robust against the previous bug where positional pairing
 * misaligned for techniques with multiple same-valued effects (e.g.
 * Calamity Surge Strike's three threshold-conditional damage effects all
 * resolving to roughly the same damage as the main hit).
 */
export const applyTechniqueDiff = (
  reinserted: string,
  currentValues: Record<string, number>,
  otherValues: Record<string, number>,
  rawTemplate: string | undefined,
  // Keys whose effect is "negative is good" (costs, self-damage, thresholds the
  // player wants lower). For those, a negative diff is good (green) and a
  // positive diff is bad (red), the inverse of the default "more is better"
  // rule. evaluateTechniqueEffectValues surfaces the same set so the recipe
  // preview's (e.g.) consumeSelf cost reduction colours green (issue #8592).
  negativeIsGoodKeys?: ReadonlySet<string>,
): string => {
  if (!rawTemplate) return reinserted;
  const referencedKeys = new Set<string>();
  // Match both the indexed placeholder form ({[0].amount}) and the named/kind-based
  // form custom technique tooltips use ({damage.amount}, {barrier.amount}). Without
  // the named form, custom-tooltip techniques resolved no referenced keys and were
  // never diffed. evaluateTechniqueEffectValues emits both key shapes to match.
  const placeholderRegex = /\{([\w.[\]]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = placeholderRegex.exec(rawTemplate)) !== null) {
    referencedKeys.add(m[1]);
  }
  // Walk the keys in the order they are referenced by the raw template rather
  // than in currentValues' insertion order. The latter mixes indexed
  // placeholders ({[i].amount}) with the named aliases ({damage.amount},
  // {buffSelf.amount}) that evaluateTechniqueEffectValues emits after the
  // indexed ones, so for templates that mix both forms (e.g. Auric Arsenal's
  // "Deal {damage.amount} and gain {[1].amount} ...") the indexed key
  // appears first in currentValues even though the named key appears first
  // in the template. Pairing each <num> tag with a key in template order is
  // what makes the cursor advance monotonically through both kinds in the
  // same sequence the player reads them in.
  const keys = [...referencedKeys].filter((k) => currentValues[k] !== undefined);
  let keyCursor = 0;
  return reinserted.replace(/<num>([^<]*)<\/num>/g, (full, body: string) => {
    const hasPercentSuffix = body.endsWith('%');
    const rendered = stripNumericFormatting(hasPercentSuffix ? body.slice(0, -1) : body);
    // The rendered tag may use either compact ("131.47K") or standard
    // ("131,469") notation depending on which code path produced the
    // tooltip. Try compact first to preserve existing diff behaviour, then
    // fall back to standard so locale-grouped renders still match (issue
    // #9782). Record which notation won so the diff tag can use the same
    // form.
    let matchKey: string | undefined;
    let usedStandard = false;
    for (let i = keyCursor; i < keys.length; i++) {
      const k = keys[i]!;
      if (currentValues[k] === undefined) continue;
      const v = currentValues[k]!;
      if (stripNumericFormatting(formatNumber(v)) === rendered) {
        matchKey = k;
        keyCursor = i + 1;
        break;
      }
      if (stripNumericFormatting(formatNumber(v, { notation: 'standard' })) === rendered) {
        matchKey = k;
        keyCursor = i + 1;
        usedStandard = true;
        break;
      }
    }
    if (matchKey === undefined) return full;
    const cur = currentValues[matchKey];
    const other = otherValues[matchKey];
    if (cur === undefined || other === undefined) return full;
    // Per-side mirroring keeps small fractions (e.g. 0.6 - 0.2 = 0.4) but
    // can leak a tiny preserved side into a large diff (131,469 - (-0.15)
    // = 131,469.15, issue #9782), so floor large-magnitude diffs to strip
    // the artifact.
    const rawDiff = asDisplayedNumber(cur) - asDisplayedNumber(other);
    const diff = Math.abs(rawDiff) >= 10 ? Math.floor(rawDiff) : rawDiff;
    if (diff === 0) return full;
    // Costs, self-damage and "need at least N" thresholds read better to the
    // player as "smaller = better", so the polarity must flip for those keys.
    // Without this, Tyrant Bloom Fan S's attune cost reduction (10 → 6) would
    // tag "(-4)" in red, suggesting a regression when the harmony is in fact
    // a discount (issue #8592).
    const negativeIsGood = negativeIsGoodKeys?.has(matchKey) ?? false;
    const isGood = negativeIsGood ? diff < 0 : diff > 0;
    const tag = isGood ? 'good' : 'bad';
    // Match the rendered tag's notation so the diff reads naturally after
    // its main number. A compact-formatted tag ("131.47K") gets a compact
    // diff ("+131.47K"); a locale-grouped tag ("131,469") gets a grouped
    // diff ("+131,469", issue #9782).
    const sign = diff > 0 ? '+' : '-';
    const formatted =
      sign +
      formatNumber(Math.abs(diff), usedStandard ? { notation: 'standard' } : {}) +
      (hasPercentSuffix ? '%' : '');
    return `${full} <${tag}>(${formatted})</${tag}>`;
  });
};

/**
 * Block-level HTML tags and explicit whitespace tags whose presence at the end
 * of a tooltip legitimately terminates the sentence. Appending a '.' after one
 * of these produces visually broken markup like "...</ul>." or "...<br/>.",
 * so they suppress the auto-period.
 *
 * Inline tags such as </span> (produced by expandTooltipTags from
 * <num>/<name>/<itm> etc.) are deliberately excluded: they are mid-sentence
 * markup rather than sentence terminators, so a period should still be appended
 * after them.
 */
const WHITESPACE_TAGS = [
  'br',
  'hr',
  'p',
  'div',
  'section',
  'article',
  'header',
  'footer',
  'main',
  'aside',
  'nav',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'td',
  'th',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'pre',
  'figure',
  'figcaption',
];

const WHITESPACE_TAG_END_REGEX = new RegExp(`<\\/?(?:${WHITESPACE_TAGS.join('|')})\\b[^>]*>$`, 'i');

/**
 * Finalizes sentence capitalization and punctuation while preserving tooltip tags.
 */
export const finalizeTooltipText = (template: string, addPeriod = true): string => {
  template = template.trim();

  if (
    !template.endsWith('.') &&
    !template.endsWith(':') &&
    !template.endsWith('。') &&
    !template.endsWith('！') &&
    !template.endsWith('？') &&
    !WHITESPACE_TAG_END_REGEX.test(template) &&
    addPeriod
  ) {
    template += '.';
  }

  template = template.substring(0, 1).toUpperCase() + template.substring(1);

  return template;
};

/** Expand tooltip tags and apply the shared sentence formatting. */
export const finalizeTooltip = (template: string, addPeriod = true): string =>
  finalizeTooltipText(expandTooltipTags(template), addPeriod);

export const expandTooltipTemplate = (
  template: string,
  templateValues: Map<string, string>,
  addPeriod = true,
): string => {
  // Substitute placeholders
  template = substituteTemplatePlaceholders(template, templateValues);
  // Finalize (convert tags, add period, capitalize)
  return finalizeTooltip(template, addPeriod);
};

export const parseTooltipLine = (tooltip: string, school?: TechniqueElement) => {
  return parse(expandTooltipTags(tooltip, school), {
    replace: (node) => {
      if (!(node instanceof Element) || node.name !== 'glitch') return;

      const text = node.children
        .filter((child): child is Text => child.type === ElementType.Text)
        .map((child) => child.data)
        .join('');

      return createElement(GlitchText, { text });
    },
  });
};
