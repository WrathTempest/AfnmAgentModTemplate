import { describe, expect, test } from 'vitest';
import { insertNumericPlaceholders } from '../../util/translation';
import { extractNumericPlaceholders } from './tooltipUtils';

// Repro for the bug: any tooltip string containing the item-effectiveness suffix
// (e.g. "<num>8</num> <item_effectiveness>(-50%)</item_effectiveness>") was not being
// translated. The translation KEY is produced by extractNumericPlaceholders. The
// extraction pipeline (no item effectiveness, so no suffix) stores the key as
// "...<num>{0}</num>...". At runtime, when a suffix is present, the bundle logic
// swallowed the <num></num> tags, producing "...{0}..." instead, a different key,
// so the lookup missed and English was shown.

const WITHOUT_SUFFIX = 'On any action restore Qi Pool by <num>8</num> and lose a stack';
const WITH_SUFFIX =
  'On any action restore Qi Pool by <num>8</num> <item_effectiveness>(-50%)</item_effectiveness> and lose a stack';

describe('item-effectiveness suffix translation key', () => {
  test('suffixed text produces the SAME translation key as non-suffixed text', () => {
    const noSuffix = extractNumericPlaceholders(WITHOUT_SUFFIX);
    const withSuffix = extractNumericPlaceholders(WITH_SUFFIX);

    // The key (template) the runtime looks up must match the key extraction stored.
    expect(withSuffix.template).toBe(noSuffix.template);
    expect(withSuffix.template).toBe(
      'On any action restore Qi Pool by <num>{0}</num> and lose a stack',
    );
  });

  test('round-trip still renders the suffix after the number', () => {
    const { template, values } = extractNumericPlaceholders(WITH_SUFFIX);
    // Simulate a successful translation that preserves the placeholder and tags.
    const reinserted = insertNumericPlaceholders(template, values);
    expect(reinserted).toBe(WITH_SUFFIX);
  });

  test('round-trip works with a translated template (placeholder preserved)', () => {
    const { values } = extractNumericPlaceholders(WITH_SUFFIX);
    // A real translation keeps the <num>{0}</num> structure but reorders words.
    const translatedTemplate = 'restore <num>{0}</num> qi on action';
    const reinserted = insertNumericPlaceholders(translatedTemplate, values);
    expect(reinserted).toBe(
      'restore <num>8</num> <item_effectiveness>(-50%)</item_effectiveness> qi on action',
    );
  });

  // Regression: when a suffixed number is followed by MORE numbers (e.g. Firecracker Bomb:
  // "take <damage IE> ... gain <stacks>"), the suffixed number must keep its positional
  // placeholder index. Previously the suffix-bundled number was renumbered last, swapping
  // {2}/{3} and breaking the lookup so the tooltip fell back to English.
  const MULTI_NO_SUFFIX =
    'After <num>2</num> rounds, take <num>150</num> damage and gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Firecracker Concussion</name>.';
  const MULTI_WITH_SUFFIX =
    'After <num>2</num> rounds, take <num>4,215,315,837</num> <item_effectiveness>(+15%)</item_effectiveness> damage and gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Firecracker Concussion</name>.';

  test('a mid-string suffixed number keeps the same key as the non-suffixed extraction', () => {
    const noSuffix = extractNumericPlaceholders(MULTI_NO_SUFFIX);
    const withSuffix = extractNumericPlaceholders(MULTI_WITH_SUFFIX);

    expect(withSuffix.template).toBe(noSuffix.template);
    expect(withSuffix.template).toBe(
      'After <num>{1}</num> rounds, take <num>{2}</num> damage and gain <num>{3}</num> [[{0} | 1 : stack | stacks]] of <name>Firecracker Concussion</name>.',
    );
  });

  test('mid-string suffix round-trips back onto the correct number', () => {
    const { template, values } = extractNumericPlaceholders(MULTI_WITH_SUFFIX);
    const reinserted = insertNumericPlaceholders(template, values);
    expect(reinserted).toBe(MULTI_WITH_SUFFIX);
  });

  // Regression for issue #8923: Mystic Deadly Eye Pill tooltip rendered
  // "Gain 7 stacks of Deadly EyeIEMARK." because the item-effectiveness
  // suffix (` <item_effectiveness>(+40%)</item_effectiveness>`) sits at the
  // END of the buffSelf template, AFTER the <name>...</name> tag rather than
  // directly after a <num>. The fold-back regex in extractNumericPlaceholders
  // required direct adjacency, so the marker leaked through and `IEMARK` was
  // rendered as visible text. The IE suffix should attach to the closest
  // preceding <num>{N}</num> regardless of intervening text and be relocated
  // next to that <num>'s </num>, matching the existing convention used by
  // every other IE-suffix site.
  const DEADLY_EYE_PILL_NO_SUFFIX =
    'Gain <num>5</num> [[5 | 1 : stack | stacks]] of <name>Deadly Eye</name>.';
  const DEADLY_EYE_PILL_WITH_SUFFIX_SUFFIX_AT_END =
    'Gain <num>7</num> [[7 | 1 : stack | stacks]] of <name>Deadly Eye</name> <item_effectiveness>(+40%)</item_effectiveness>.';
  // After the fix the IE suffix gets relocated next to the <num> it attaches
  // to, mirroring how every other IE-suffix site (e.g. the firecracker
  // concusssion case directly above) round-trips today.
  const DEADLY_EYE_PILL_WITH_SUFFIX_ROUNDTRIPPED =
    'Gain <num>7</num> <item_effectiveness>(+40%)</item_effectiveness> [[7 | 1 : stack | stacks]] of <name>Deadly Eye</name>.';

  test('suffixed text after a <name> tag produces the SAME translation key as non-suffixed text', () => {
    const noSuffix = extractNumericPlaceholders(DEADLY_EYE_PILL_NO_SUFFIX);
    const withSuffix = extractNumericPlaceholders(DEADLY_EYE_PILL_WITH_SUFFIX_SUFFIX_AT_END);

    expect(withSuffix.template).toBe(noSuffix.template);
    expect(withSuffix.template).not.toContain('IEMARK');
  });

  test('suffixed text after a <name> tag round-trips back onto the correct number without leaking IEMARK', () => {
    const { template, values } = extractNumericPlaceholders(DEADLY_EYE_PILL_WITH_SUFFIX_SUFFIX_AT_END);
    const reinserted = insertNumericPlaceholders(template, values);
    expect(reinserted).toBe(DEADLY_EYE_PILL_WITH_SUFFIX_ROUNDTRIPPED);
    expect(reinserted).not.toContain('IEMARK');
  });
});
