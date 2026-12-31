import { describe, expect, test } from 'vitest';
import { formatNumber } from '../../util/formatNumber';
import {
  asAmount,
  asStacks,
  asBuff,
  substituteTemplatePlaceholders,
  extractNumericPlaceholders,
  finalizeTooltip,
  asName,
  findMatchingBuff,
  findReferencedBuffOnTechnique,
  stripNumericFormatting,
  applyTechniqueDiff,
  applyBuffStatDiff,
  applyMainTooltipDiff,
} from './tooltipUtils';
import { insertNumericPlaceholders } from '../../util/translation';
import { stripCombatLogTags } from './tooltipTagExpander';
import type { Buff } from '../../types/buff';
import type { ArtefactTechnique } from '../../types/item';

// ── asAmount ────────────────────────────────────────────────────────────────

describe('asAmount', () => {
  test('wraps an integer in <num> tags', () => {
    expect(asAmount(5)).toBe('<num>5</num>');
  });

  test('wraps a large number (with locale formatting)', () => {
    // formatNumber passes large numbers through toLocaleString, but the
    // tag wrapping always happens regardless
    const result = asAmount(10000);
    expect(result).toMatch(/^<num>.*<\/num>$/);
  });

  test('wraps a string value directly', () => {
    expect(asAmount('42%')).toBe('<num>42%</num>');
  });

  test('wraps zero', () => {
    expect(asAmount(0)).toBe('<num>0</num>');
  });

  test('wraps negative numbers', () => {
    expect(asAmount(-3)).toBe('<num>-3</num>');
  });
});

// ── asStacks ─────────────────────────────────────────────────────────────────

describe('asStacks', () => {
  test('wraps count and appends singular rule', () => {
    const result = asStacks(1);
    expect(result).toBe('<num>1</num> [[1 | 1 : stack | stacks]]');
  });

  test('uses plural rule for multiple stacks', () => {
    const result = asStacks(3);
    expect(result).toBe('<num>3</num> [[3 | 1 : stack | stacks]]');
  });

  test('uses plural rule for zero stacks', () => {
    const result = asStacks(0);
    expect(result).toBe('<num>0</num> [[0 | 1 : stack | stacks]]');
  });
});

// ── asBuff ───────────────────────────────────────────────────────────────────

describe('asName', () => {
  test('wraps name in <name> tags', () => {
    expect(asName('FireBuff')).toBe('<name>FireBuff</name>');
  });

  test('replaces underscores with spaces', () => {
    expect(asName('fire_storm_buff')).toBe('<name>fire storm buff</name>');
  });

  test('handles names without underscores', () => {
    expect(asName('Iron Body')).toBe('<name>Iron Body</name>');
  });

  test('handles empty string', () => {
    expect(asName('')).toBe('<name></name>');
  });
});

// ── substituteTemplatePlaceholders ──────────────────────────────────────────

describe('substituteTemplatePlaceholders', () => {
  test('substitutes a single placeholder', () => {
    const values = new Map([['damage', '<num>50</num>']]);
    expect(substituteTemplatePlaceholders('Deal {damage} damage.', values)).toBe(
      'Deal <num>50</num> damage.',
    );
  });

  test('substitutes multiple distinct placeholders', () => {
    const values = new Map([
      ['amount', '<num>10</num>'],
      ['target', 'enemy'],
    ]);
    expect(substituteTemplatePlaceholders('Deal {amount} to {target}.', values)).toBe(
      'Deal <num>10</num> to enemy.',
    );
  });

  test('substitutes the same placeholder multiple times', () => {
    const values = new Map([['x', 'A']]);
    expect(substituteTemplatePlaceholders('{x} and {x}.', values)).toBe('A and A.');
  });

  test('leaves unknown placeholders untouched', () => {
    const values = new Map([['known', 'yes']]);
    expect(substituteTemplatePlaceholders('{unknown} {known}', values)).toBe('{unknown} yes');
  });

  test('returns original string when map is empty', () => {
    const values = new Map<string, string>();
    expect(substituteTemplatePlaceholders('no placeholders here', values)).toBe(
      'no placeholders here',
    );
  });
});

// ── extractNumericPlaceholders ───────────────────────────────────────────────

describe('extractNumericPlaceholders', () => {
  test('extracts a single integer', () => {
    const { template, values } = extractNumericPlaceholders('deal 50 damage');
    expect(template).toBe('deal {0} damage');
    expect(values).toEqual(['50']);
  });

  test('extracts multiple numbers', () => {
    const { template, values } = extractNumericPlaceholders('deal 50 damage, heal 20 hp');
    expect(template).toBe('deal {0} damage, heal {1} hp');
    expect(values).toEqual(['50', '20']);
  });

  test('extracts percentage', () => {
    const { template, values } = extractNumericPlaceholders('restore 25% health');
    expect(template).toBe('restore {0} health');
    expect(values).toEqual(['25%']);
  });

  test('extracts negative numbers', () => {
    const { template, values } = extractNumericPlaceholders('lose -10 qi');
    expect(template).toBe('lose {0} qi');
    expect(values).toEqual(['-10']);
  });

  test('handles strings with no numbers', () => {
    const { template, values } = extractNumericPlaceholders('deal damage');
    expect(template).toBe('deal damage');
    expect(values).toEqual([]);
  });

  test('preserves condition numbers inside plural expressions', () => {
    // The value part of [[3 | 1 : stack | stacks]] should be extracted,
    // but the condition numbers (1) should remain.
    const { template, values } = extractNumericPlaceholders(
      '<num>3</num> [[3 | 1 : stack | stacks]]',
    );
    expect(values).toContain('3'); // at least one 3 extracted
    // The plural rule conditions (1) must NOT be extracted
    expect(template).toMatch(/\[\[.*1 : stack.*\]\]/);
  });

  test('extracts decimal numbers', () => {
    const { template, values } = extractNumericPlaceholders('0.5 multiplier');
    expect(template).toBe('{0} multiplier');
    expect(values).toEqual(['0.5']);
  });
});

// ── insertNumericPlaceholders ────────────────────────────────────────────────

describe('insertNumericPlaceholders', () => {
  test('inserts a single value', () => {
    expect(insertNumericPlaceholders('deal {0} damage', ['50'])).toBe('deal 50 damage');
  });

  test('inserts multiple values', () => {
    expect(insertNumericPlaceholders('deal {0} and heal {1}', ['50', '20'])).toBe(
      'deal 50 and heal 20',
    );
  });

  test('inserts values at repeated positions', () => {
    expect(insertNumericPlaceholders('{0} and {0}', ['X'])).toBe('X and X');
  });

  test('returns template unchanged when no values provided', () => {
    expect(insertNumericPlaceholders('no placeholders', [])).toBe('no placeholders');
  });

  test('leaves out-of-range placeholders untouched', () => {
    expect(insertNumericPlaceholders('{0} and {1}', ['A'])).toBe('A and {1}');
  });
});

// ── finalizeTooltip ──────────────────────────────────────────────────────────

describe('finalizeTooltip', () => {
  test('capitalises the first letter', () => {
    const result = finalizeTooltip('deal damage');
    expect(result.charAt(0)).toBe('D');
  });

  test('appends a period when missing', () => {
    const result = finalizeTooltip('deal damage');
    expect(result.endsWith('.')).toBe(true);
  });

  test('does not append period when already present', () => {
    const result = finalizeTooltip('deal damage.');
    expect(result.endsWith('..')).toBe(false);
    expect(result.endsWith('.')).toBe(true);
  });

  test('does not append period when addPeriod is false', () => {
    const result = finalizeTooltip('deal damage', false);
    expect(result.endsWith('.')).toBe(false);
  });

  test('does not append period when ending with colon', () => {
    const result = finalizeTooltip('Effects:');
    expect(result.endsWith(':.')).toBe(false);
  });

  test('does not append period when ending with </ul>', () => {
    const result = finalizeTooltip('Damage with bonuses:<ul><li>Bonus 1</li></ul>');
    expect(result.endsWith('</ul>.')).toBe(false);
    expect(result.endsWith('</ul>')).toBe(true);
  });

  test('does not append period when ending with <br/>', () => {
    const result = finalizeTooltip('The ritual ends.<br/>');
    expect(result.endsWith('<br/>.')).toBe(false);
    expect(result.endsWith('<br/>')).toBe(true);
  });

  test('does not append period when ending with </li>', () => {
    const result = finalizeTooltip('Effects:<ul><li>First</li>');
    expect(result.endsWith('</li>.')).toBe(false);
    expect(result.endsWith('</li>')).toBe(true);
  });

  test('does not append period when ending with self-closing <hr> (with attributes)', () => {
    const result = finalizeTooltip('Separator<hr style="height:1px;">');
    expect(result.endsWith('">.')).toBe(false);
  });

  test('appends period after inline </span> (post-expansion from <num>/<name>)', () => {
    // </num> and </name> expand to </span>, which is inline markup rather than
    // a sentence terminator, so the period must still be appended.
    const numResult = finalizeTooltip('Deal <num>50</num>');
    expect(numResult.endsWith('</span>.')).toBe(true);

    const nameResult = finalizeTooltip('Casts <name>Fire Storm</name>');
    expect(nameResult.endsWith('</span>.')).toBe(true);
  });

  test('converts <num> tags to HTML spans', () => {
    const result = finalizeTooltip('<num>50</num> damage');
    expect(result).toContain('class="tooltip-num"');
    expect(result).toContain('50');
  });
});

// ── stripCombatLogTags ───────────────────────────────────────────────────────

describe('stripCombatLogTags', () => {
  test('strips <num> tags', () => {
    expect(stripCombatLogTags('deal <num>50</num> damage')).toBe('deal 50 damage');
  });

  test('strips <name> tags', () => {
    expect(stripCombatLogTags('<name>Fire Buff</name> applied')).toBe('Fire Buff applied');
  });

  test('evaluates singular plural expression', () => {
    const result = stripCombatLogTags('gain [[1 | 1 : stack | stacks]]');
    expect(result).toBe('gain stack');
  });

  test('evaluates plural expression for multiple stacks', () => {
    const result = stripCombatLogTags('gain [[3 | 1 : stack | stacks]]');
    expect(result).toBe('gain stacks');
  });

  test('replaces {or} marker', () => {
    expect(stripCombatLogTags('A{or}B')).toBe('A or B');
  });

  test('replaces {else} marker', () => {
    expect(stripCombatLogTags('A{else}B')).toBe('A else B');
  });

  test('handles plain text with no tags', () => {
    expect(stripCombatLogTags('plain text')).toBe('plain text');
  });
});

// ── findMatchingBuff ────────────────────────────────────────────────────────

describe('findMatchingBuff', () => {
  // Minimal Buff shape sufficient for the by-name lookup: the helper only
  // reads `.buff.name`, so the surrounding Buff fields don't need to be filled.
  const makeBuff = (name: string) =>
    ({ name, icon: '', canStack: false, stats: undefined, stacks: 0 }) as unknown as Buff;

  test('returns the buff from the others list whose name matches', () => {
    const target = makeBuff('Calamity Surge (V)');
    const others = [makeBuff('Other Buff'), makeBuff('Calamity Surge (V)'), makeBuff('Third')];
    const match = findMatchingBuff(target, others.map((b) => ({ buff: b })));
    expect(match?.name).toBe('Calamity Surge (V)');
  });

  test('returns undefined when no match exists', () => {
    const target = makeBuff('Calamity Surge (V)');
    const others = [makeBuff('Other Buff'), makeBuff('Third')];
    const match = findMatchingBuff(target, others.map((b) => ({ buff: b })));
    expect(match).toBeUndefined();
  });

  test('returns undefined when others is undefined (no comparison item)', () => {
    const target = makeBuff('Calamity Surge (V)');
    expect(findMatchingBuff(target, undefined)).toBeUndefined();
  });

  test('returns undefined when others is an empty array', () => {
    const target = makeBuff('Calamity Surge (V)');
    expect(findMatchingBuff(target, [])).toBeUndefined();
  });

  test('accepts the raw Buff[] shape used by item.buffs', () => {
    const target = makeBuff('Shield');
    const others = [makeBuff('Shield')];
    // Cast: the helper types `others` as `ReadonlyArray<{ buff: B }>` but at
    // runtime a `Buff` is duck-compatible since `.buff` is accessed via the
    // object's own `.buff` property (which Buff objects do not have, so this
    // call would actually return undefined; we use the cast here only to
    // document the raw-Buff[] shape the helper would need to handle if a
    // caller ever passed raw buffs).
    const match = findMatchingBuff(target, others as unknown as ReadonlyArray<{ buff: Buff }>);
    expect(match).toBeUndefined();
  });

  test('accepts the ItemBuffEntry shape used by renderItemBuffDiff', () => {
    const target = makeBuff('Shield');
    const others = [{ buff: makeBuff('Shield'), buffStacks: { value: 1, stat: undefined } }];
    const match = findMatchingBuff(target, others);
    expect(match?.name).toBe('Shield');
  });
});

// ── findReferencedBuffOnTechnique ───────────────────────────────────────────

describe('findReferencedBuffOnTechnique', () => {
  const surgeBuff = { name: 'Calamity Surge (V)' } as Buff;
  const markBuff = { name: 'Calamity Mark (V)' } as Buff;
  const otherBuff = { name: 'Other Buff' } as Buff;

  test('finds the buff on a buffSelf effect via its `buff` field', () => {
    const technique = {
      effects: [
        {
          kind: 'buffSelf',
          buff: surgeBuff,
          amount: { value: 1, stat: undefined },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(technique, 'Calamity Surge (V)')).toBe(surgeBuff);
  });

  test('finds the buff on a buffTarget effect via its `buff` field', () => {
    const technique = {
      effects: [
        {
          kind: 'buffTarget',
          buff: markBuff,
          amount: { value: 1, stat: undefined },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(technique, 'Calamity Mark (V)')).toBe(markBuff);
  });

  test('finds the buff referenced via `amount.buff`', () => {
    const technique = {
      effects: [
        {
          kind: 'buffSelf',
          buff: surgeBuff,
          amount: { value: 1, stat: undefined, buff: otherBuff },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(technique, 'Other Buff')).toBe(otherBuff);
  });

  test('returns undefined when the buff is not referenced by the technique', () => {
    const technique = {
      effects: [{ kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } }],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(technique, 'Calamity Surge (V)')).toBeUndefined();
  });

  test('walks multiple effects and returns the first matching buff', () => {
    const technique = {
      effects: [
        { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
        { kind: 'buffSelf', buff: surgeBuff, amount: { value: 1, stat: undefined } },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(technique, 'Calamity Surge (V)')).toBe(surgeBuff);
  });
});

// ── stripNumericFormatting ──────────────────────────────────────────────────

describe('stripNumericFormatting', () => {
  test('removes thousands separators (commas)', () => {
    expect(stripNumericFormatting('56,909')).toBe('56909');
  });

  test('removes decimal points so 56909.5 and 56909 both collapse to 56909', () => {
    expect(stripNumericFormatting('56,909.5')).toBe('569095');
    expect(stripNumericFormatting('56909')).toBe('56909');
  });

  test('removes spaces (French thousand separators)', () => {
    expect(stripNumericFormatting('56 909')).toBe('56909');
  });

  test('passes through simple integers unchanged', () => {
    expect(stripNumericFormatting('15')).toBe('15');
    expect(stripNumericFormatting('45')).toBe('45');
  });
});

// ── applyTechniqueDiff ──────────────────────────────────────────────────────

describe('applyTechniqueDiff', () => {
  // Regression test for issue #7132: Calamity Surge Strike's technique
  // template references only {[0].amount}, but evaluateTechniqueEffectValues
  // returns a key per effect (the main hit plus three threshold-conditional
  // hits at 15 / 30 / 45 stacks). The previous index-based diff logic
  // appended the upgrade bonus to every <num> including the hardcoded
  // <num>15</num> / <num>30</num> / <num>45</num> stack thresholds.

  test('does not diff static <num> literals when the template only references {[0].amount}', () => {
    const rawTemplate =
      'Deal {[0].amount} damage.<br/>Hits again at <num>15</num>, <num>30</num>, <num>45</num> stacks.';
    const reinserted =
      `Deal <num>${formatNumber(56909)}</num> damage.<br/>Hits again at <num>15</num>, <num>30</num>, <num>45</num> stacks.`;
    const currentValues = {
      '[0].amount': 56909,
      '[1].amount': 56909,
      '[2].amount': 56909,
      '[3].amount': 56909,
    };
    const otherValues = {
      '[0].amount': 54434,
      '[1].amount': 54434,
      '[2].amount': 54434,
      '[3].amount': 54434,
    };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    // Only the first <num> (the substituted {[0].amount}) should carry a diff;
    // the three stack-threshold literals must remain untouched.
    expect(result).toContain(`<num>${formatNumber(56909)}</num> <good>(+${formatNumber(2475)})</good>`);
    expect(result).toContain('<num>15</num>,');
    expect(result).not.toContain('<num>15</num> <good>');
    expect(result).not.toContain('<num>30</num> <good>');
    expect(result).not.toContain('<num>45</num> <good>');
  });

  test('diffs the substituted value when the template references multiple placeholders', () => {
    // A technique whose template references both {[0].amount} and {[0].hits}.
    const rawTemplate = 'Deal {[0].amount} damage {[0].hits} times.';
    const reinserted = `Deal <num>${formatNumber(56909)}</num> damage <num>3</num> times.`;
    const currentValues = { '[0].amount': 56909, '[0].hits': 3 };
    const otherValues = { '[0].amount': 54434, '[0].hits': 2 };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toContain(`<num>${formatNumber(56909)}</num> <good>(+${formatNumber(2475)})</good>`);
    expect(result).toContain('<num>3</num> <good>(+1)</good>');
  });

  test('appends a red diff tag when the current value is lower', () => {
    const rawTemplate = 'Deal {[0].amount} damage.';
    const reinserted = `Deal <num>${formatNumber(50000)}</num> damage.`;
    const currentValues = { '[0].amount': 50000 };
    const otherValues = { '[0].amount': 60000 };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toContain(`<num>${formatNumber(50000)}</num> <bad>(-${formatNumber(10000)})</bad>`);
  });

  test('emits no diff tag when the value did not change', () => {
    const rawTemplate = 'Deal {[0].amount} damage.';
    const reinserted = `Deal <num>${formatNumber(56909)}</num> damage.`;
    const currentValues = { '[0].amount': 56909 };
    const otherValues = { '[0].amount': 56909 };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toBe(reinserted);
  });

  test('returns the input unchanged when rawTemplate is undefined (no comparison data)', () => {
    const reinserted = `Deal <num>${formatNumber(56909)}</num> damage.`;
    const currentValues = { '[0].amount': 56909 };
    const otherValues = { '[0].amount': 54434 };

    expect(applyTechniqueDiff(reinserted, currentValues, otherValues, undefined)).toBe(reinserted);
  });

  test('leaves a <num> tag untouched when no matching key exists (e.g. referenced key missing from values)', () => {
    const rawTemplate = 'Deal {[0].amount} damage.';
    const reinserted = `Deal <num>${formatNumber(56909)}</num> damage.`;
    const currentValues = {}; // values map is empty
    const otherValues = {};

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toBe(reinserted);
  });

  // Regression test for issue #7827: a custom technique tooltip that begins
  // with a hardcoded `<num>` literal (e.g. "Consume 1 Metal Shard") used to
  // consume the keys cursor without finding a match, so the next dynamic
  // <num> tags (the damage and the buff-self amount) lost their diffs. The
  // diff should still pair each dynamic <num> with its key, even when a
  // static literal appears first.
  test('does not consume keys for hardcoded <num> literals preceding dynamic placeholders', () => {
    const rawTemplate =
      'Consume <num>1</num> <name>Metal Shard</name> to deal {damage.amount} damage and gain {buffSelf.amount} of {buffSelf.buff}.';
    const reinserted =
      'Consume <num>1</num> <name>Metal Shard</name> to deal <num>1,196,146</num> damage and gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Razor Blossom</name>.';
    const currentValues = {
      'damage.amount': 1196146,
      'buffSelf.amount': 3,
    };
    const otherValues = {
      'damage.amount': 1196146,
      'buffSelf.amount': 1,
    };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    // The hardcoded <num>1</num> literal is left untouched (no diff tag).
    expect(result).toContain('<num>1</num> <name>Metal Shard</name>');
    expect(result).not.toMatch(/<num>1<\/num>\s*<good>/);
    // The damage value didn't change, so no diff tag.
    expect(result).toContain('<num>1,196,146</num> damage');
    // The buffSelf stacks gained +2, so a green diff tag must appear.
    expect(result).toContain('<num>3</num> <good>(+2)</good>');
  });

  // Regression test for issue #8592: Tyrant Bloom Fan S's attune technique
  // has a consumeSelf effect that costs 10 stacks of Fragrant Blossom; the
  // forge harmony applies four "step -1" upgrades to bring the cost to 6.
  // The recipe screen preview was rendering "6 (-4)" with the (-4) wrapped
  // in <bad>, hiding the fact that the harmony is a positive change for
  // the player. For cost/drain effects, a negative delta is GOOD, so the
  // diff tag must flip to green.
  test('renders a green delta when a consumeSelf cost decreases', () => {
    const rawTemplate = 'This effect costs {consumeSelf.amount} of <name>Fragrant Blossom</name>.';
    const reinserted = 'This effect costs <num>6</num> of <name>Fragrant Blossom</name>.';
    const currentValues = { 'consumeSelf.amount': 6 };
    const otherValues = { 'consumeSelf.amount': 10 };

    const result = applyTechniqueDiff(
      reinserted,
      currentValues,
      otherValues,
      rawTemplate,
      new Set(['consumeSelf.amount']),
    );

    expect(result).toContain('<num>6</num> <good>(-4)</good>');
    expect(result).not.toContain('<bad>');
  });

  test('renders a red delta when a consumeSelf cost increases', () => {
    // Inverse of the previous test: a consumeSelf INCREASE is bad for the
    // player, so the diff tag must stay red.
    const rawTemplate = 'This effect costs {consumeSelf.amount} of <name>Fragrant Blossom</name>.';
    const reinserted = 'This effect costs <num>12</num> of <name>Fragrant Blossom</name>.';
    const currentValues = { 'consumeSelf.amount': 12 };
    const otherValues = { 'consumeSelf.amount': 10 };

    const result = applyTechniqueDiff(
      reinserted,
      currentValues,
      otherValues,
      rawTemplate,
      new Set(['consumeSelf.amount']),
    );

    expect(result).toContain('<num>12</num> <bad>(+2)</bad>');
  });

  test('floors the diff when one side is a small negative fraction (issue #9782)', () => {
    const rawTemplate = 'Deal {[0].amount} damage.';
    const reinserted = 'Deal <num>131,469</num> damage.';
    const currentValues = { '[0].amount': 131469 };
    const otherValues = { '[0].amount': -0.15 };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toContain('(+131,469)');
    expect(result).not.toContain('131,469.15');
    expect(result).not.toMatch(/\(\+\d+\.\d+\)/);
  });

  test('preserves a meaningful small non-integer diff (e.g. 0.6 -> 0.2)', () => {
    // A per-rate <num> shown to the player as "0.6" must diff against an
    // "other" of "0.2" as "(+0.4)", not collapse to "(+0)" from a blanket
    // Math.trunc on both sides.
    const rawTemplate = 'Gain {[0].amount} of <name>X</name>.';
    const reinserted = 'Gain <num>0.6</num> of <name>X</name>.';
    const currentValues = { '[0].amount': 0.6 };
    const otherValues = { '[0].amount': 0.2 };

    const result = applyTechniqueDiff(reinserted, currentValues, otherValues, rawTemplate);

    expect(result).toContain('(+0.4)');
    expect(result).not.toContain('(+0)');
  });

  test('does not flip polarity for non-cost effects even if a key shares a prefix', () => {
    // A buffSelf stack gain should remain green regardless of any cost-style
    // polarity on the template (no key overlap is expected, but the matcher
    // must not mistake a buffSelf.amount for a consumeSelf.amount).
    const rawTemplate = 'Gain {buffSelf.amount} of <name>X</name>.';
    const reinserted = 'Gain <num>3</num> of <name>X</name>.';
    const currentValues = { 'buffSelf.amount': 3 };
    const otherValues = { 'buffSelf.amount': 1 };

    const result = applyTechniqueDiff(
      reinserted,
      currentValues,
      otherValues,
      rawTemplate,
      new Set(['consumeSelf.amount']),
    );

    expect(result).toContain('<num>3</num> <good>(+2)</good>');
  });
});

// ── applyBuffStatDiff ───────────────────────────────────────────────────────

describe('applyBuffStatDiff', () => {
  test('appends a green delta after the per-rate <num> when the rate changes', () => {
    // Pure rate delta with no max body in play. The display value drives the
    // matching, so the per-rate <num> tag gets its own "(+0.5%)" suffix.
    const current = new Map([
      ['power' as never, { value: 0.5, percent: true } as never],
    ]);
    const other = new Map([
      ['power' as never, { value: 0.4, percent: true } as never],
    ]);
    const rendered = '<num>+0.5%</num> per stack';
    expect(applyBuffStatDiff(rendered, current, other)).toBe(
      '<num>+0.5%</num> <good>(+0.1%)</good> per stack',
    );
  });

  test('appends a green delta after the maximum <num> when only the max changes (issue #8826)', () => {
    // The Inscribed Patterns Harmony bumps lianjinBarrierMax from 30 to 51 on
    // the Pure LianJin Bandolier S. The per-toxicity rate stays at 0.1%, so
    // the rate <num> carries no diff and the max <num> carries "(+21%)".
    // The previous version of this matcher never found the max body and the
    // delta was dropped silently.
    const current = new Map([
      [
        'barrierMitigation' as never,
        { value: 0.1, percent: true, maxValue: 51 } as never,
      ],
    ]);
    const other = new Map([
      [
        'barrierMitigation' as never,
        { value: 0.1, percent: true, maxValue: 30 } as never,
      ],
    ]);
    const rendered = '<num>+0.1%</num> per toxicity up to a maximum of <num>51%</num>';
    expect(applyBuffStatDiff(rendered, current, other)).toBe(
      '<num>+0.1%</num> per toxicity up to a maximum of <num>51%</num> <good>(+21%)</good>',
    );
  });

  test('appends both rate and maximum deltas when both change on the same stat', () => {
    const current = new Map([
      [
        'barrierMitigation' as never,
        { value: 0.2, percent: true, maxValue: 51 } as never,
      ],
    ]);
    const other = new Map([
      [
        'barrierMitigation' as never,
        { value: 0.1, percent: true, maxValue: 30 } as never,
      ],
    ]);
    const rendered = '<num>+0.2%</num> per toxicity up to a maximum of <num>51%</num>';
    expect(applyBuffStatDiff(rendered, current, other)).toBe(
      '<num>+0.2%</num> <good>(+0.1%)</good> per toxicity up to a maximum of <num>51%</num> <good>(+21%)</good>',
    );
  });

  test('leaves tokens that match no stat untouched (custom-statsTooltip literals)', () => {
    // A literal like "<num>15</num>" embedded in a custom statsTooltip must
    // not be matched against any stat and get a phantom suffix.
    const current = new Map([
      ['power' as never, { value: 0.5, percent: true } as never],
    ]);
    const other = new Map([
      ['power' as never, { value: 0.5, percent: true } as never],
    ]);
    const rendered = 'after <num>15</num> stacks, gain <num>+0.5%</num> power';
    expect(applyBuffStatDiff(rendered, current, other)).toBe(rendered);
  });

  test('does not repeat a maximum when the stat is wholly new', () => {
    const current = new Map([
      [
        'barrierMitigation' as never,
        { value: 0.1, percent: true, maxValue: 51 } as never,
      ],
    ]);
    const other = new Map();
    const rendered = 'up to a maximum of <num>51%</num>';
    expect(applyBuffStatDiff(rendered, current, other)).toBe(rendered);
  });
});

// ── applyMainTooltipDiff ────────────────────────────────────────────────────

describe('applyMainTooltipDiff', () => {
  const span = (v: string) => `<span class="tooltip-num">${v}</span>`;

  test('appends a green delta when a number increased (e.g. sublime upgrade 1 -> 2 stacks)', () => {
    const current = `gain ${span('2')} stacks of X`;
    const other = `gain ${span('1')} stack of X`;
    expect(applyMainTooltipDiff(current, other)).toBe(`gain ${span('2')} <good>(+1)</good> stacks of X`);
  });

  test('appends a red delta when a number decreased, keeping the percent unit', () => {
    const current = `reduce by ${span('20%')}`;
    const other = `reduce by ${span('25%')}`;
    expect(applyMainTooltipDiff(current, other)).toBe(`reduce by ${span('20%')} <bad>(-5%)</bad>`);
  });

  test('leaves the tooltip untouched when nothing changed', () => {
    const current = `deal ${span('100')} damage`;
    expect(applyMainTooltipDiff(current, current)).toBe(current);
  });

  test('bails out when the number of tokens differs (effect structure changed)', () => {
    const current = `deal ${span('100')} damage ${span('3')} times`;
    const other = `deal ${span('90')} damage`;
    expect(applyMainTooltipDiff(current, other)).toBe(current);
  });
});

// item-shape integration tests
// These exercise findMatchingBuff with the buff shapes used by every item kind
// the equip tooltip addBuff callbacks handle, to verify the comparison wiring
// works end-to-end across artefacts, clothing, mounts, talismans and techniques
// (the user-visible "does the reforge tooltip show correct child buff diffs?").

describe('findMatchingBuff across item kinds', () => {
  const makeBuff = (name: string) =>
    ({ name, icon: '', canStack: false, stats: undefined, stacks: 0 }) as unknown as Buff;

  test('artefact: matches on combat-start buffs by name', () => {
    // ArtefactItem.buffs is typed as ItemBuffEntry<Buff>[]
    const current = makeBuff('Calamity Surge (V)');
    const other = [
      { buff: makeBuff('Calamity Surge (V)'), buffStacks: { value: 2, stat: undefined } },
      { buff: makeBuff('Calamity Mark (V)'), buffStacks: { value: 11, stat: undefined } },
    ];
    expect(findMatchingBuff(current, other)?.name).toBe('Calamity Surge (V)');
  });

  test('clothing: matches by name across ItemBuffEntry-shaped buffs', () => {
    // ClothingItem.buffs is typed as ItemBuffEntry<Buff>[], same as artefacts.
    const current = makeBuff('Fortified Hide');
    const other = [
      { buff: makeBuff('Fortified Hide'), buffStacks: { value: 1, stat: undefined } },
      { buff: makeBuff('Resilient Soul'), buffStacks: { value: 1, stat: undefined } },
    ];
    expect(findMatchingBuff(current, other)?.name).toBe('Fortified Hide');
  });

  test('mount: matches by name across ItemBuffEntry-shaped buffs', () => {
    const current = makeBuff('Tireless Steed');
    const other = [
      { buff: makeBuff('Tireless Steed'), buffStacks: { value: 1, stat: undefined } },
    ];
    expect(findMatchingBuff(current, other)?.name).toBe('Tireless Steed');
  });

  test('talisman: returns undefined when only the other item has the buff (not shared)', () => {
    // The current artefact has been reforged into a different effect, so the
    // matching buff no longer exists on the current item. This is the
    // "removed" case: renderItemBuffDiff colours it red, and the auxiliary
    // tooltip should NOT show this buff at all.
    const current = makeBuff('Old Buff');
    const other = [
      { buff: makeBuff('New Buff'), buffStacks: { value: 1, stat: undefined } },
    ];
    expect(findMatchingBuff(current, other)).toBeUndefined();
  });

  test('returns the matching buff when both items share a renamed-but-identical buff', () => {
    // Confirms we match by name string equality rather than by reference.
    const current = makeBuff('Shared Buff');
    const otherBuffA = makeBuff('Shared Buff');
    const otherBuffB = makeBuff('Different Buff');
    expect(
      findMatchingBuff(
        current,
        [
          { buff: otherBuffA, buffStacks: { value: 1, stat: undefined } },
          { buff: otherBuffB, buffStacks: { value: 1, stat: undefined } },
        ] as unknown as ReadonlyArray<{ buff: Buff }>,
      ),
    ).toBe(otherBuffA);
  });
});

describe('findReferencedBuffOnTechnique across technique effect kinds', () => {
  // Mirror of the styles found across the codebase. These cover the
  // buff-bearing fields the helper duck-types over.
  const surgeBuff = { name: 'Calamity Surge (V)' } as Buff;
  const markBuff = { name: 'Calamity Mark (V)' } as Buff;
  const fractureBuff = { name: 'Calamity Fracture (V)' } as Buff;
  const buffOnAmount = { name: 'Hidden Buff' } as Buff;

  const surgeStrike = (thresholds: number[]) =>
    ({
      effects: [
        { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
        ...thresholds.map((count) => ({
          kind: 'damage',
          amount: { value: 0.3, stat: 'artefactpower' },
          condition: { kind: 'buff', buff: surgeBuff, count, mode: 'more' },
        })),
      ],
    }) as unknown as ArtefactTechnique;

  test('surgeStrike with 3 thresholds: returns undefined for the threshold-conditioned buff', () => {
    // The condition is not currently walked by findReferencedBuffOnTechnique.
    // Only top-level buff / source / target / amount.buff fields are inspected,
    // so the helper returns undefined for a buff referenced only via condition.
    expect(
      findReferencedBuffOnTechnique(surgeStrike([15, 30, 45]), 'Calamity Surge (V)'),
    ).toBeUndefined();
  });

  test('calamity burst with mark + fracture: finds each via buffTarget', () => {
    const burst = {
      effects: [
        { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower' } },
        { kind: 'buffTarget', buff: markBuff, amount: { value: 1, stat: undefined } },
        { kind: 'buffTarget', buff: fractureBuff, amount: { value: 1, stat: undefined } },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(burst, 'Calamity Mark (V)')).toBe(markBuff);
    expect(findReferencedBuffOnTechnique(burst, 'Calamity Fracture (V)')).toBe(fractureBuff);
  });

  test('convertSelf (swap buff): finds the source and target buffs', () => {
    const convert = {
      effects: [
        {
          kind: 'convertSelf',
          source: markBuff,
          target: fractureBuff,
          amount: { value: 1, stat: undefined },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(convert, 'Calamity Mark (V)')).toBe(markBuff);
    expect(findReferencedBuffOnTechnique(convert, 'Calamity Fracture (V)')).toBe(fractureBuff);
  });

  test('mergeSelf: finds the source and target buffs', () => {
    const merge = {
      effects: [
        {
          kind: 'mergeSelf',
          source: markBuff,
          sourceStacks: { value: 1, stat: undefined },
          target: fractureBuff,
          targetStacks: { value: 1, stat: undefined },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(merge, 'Calamity Mark (V)')).toBe(markBuff);
    expect(findReferencedBuffOnTechnique(merge, 'Calamity Fracture (V)')).toBe(fractureBuff);
  });

  test('buffSelf with amount.buff (hidden self-buff): finds the buff via amount', () => {
    const apply = {
      effects: [
        {
          kind: 'buffSelf',
          buff: surgeBuff,
          amount: { value: 1, stat: undefined, buff: buffOnAmount },
        },
      ],
    } as unknown as ArtefactTechnique;

    expect(findReferencedBuffOnTechnique(apply, 'Hidden Buff')).toBe(buffOnAmount);
    expect(findReferencedBuffOnTechnique(apply, 'Calamity Surge (V)')).toBe(surgeBuff);
  });
});
