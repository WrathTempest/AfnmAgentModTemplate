import { afterEach, describe, expect, test } from 'vitest';
import { extractNumericPlaceholders, finalizeTooltip } from './tooltipUtils';
import {
  insertNumericPlaceholders,
  setGlobalLanguage,
  setGlobalTranslations,
  t,
} from '../../util/translation';

// Repro for issue #8644: a French player saw the technique mastery line render as the
// English "Heal for 10 538." instead of "Soignez de 10 538.", but only once the healing
// number grew past 9999.
//
// Translation keys are built by extractNumericPlaceholders, which swaps every rendered
// number for a {n} placeholder. formatNumber only applies Intl grouping below 999 and
// above 9999, so a mastery healing for 3512 or 7025 renders bare digits and matches its
// stored key, while 10538 is grouped by the player's locale. Modern ICU groups French
// thousands with U+202F (NARROW NO-BREAK SPACE), which the extractor's number pattern did
// not accept, so the key came out as "Heal for <num>{0} {1}</num>", missed the stored
// "Heal for <num>{0}</num>" entry, and fell back to English.

const FRENCH_GROUPED = new Intl.NumberFormat('fr-FR').format(10538);
const ENGLISH_GROUPED = new Intl.NumberFormat('en-US').format(10538);
const RUSSIAN_SCIENTIFIC = new Intl.NumberFormat('ru', {
  notation: 'scientific',
  maximumFractionDigits: 3,
}).format(1012);

// The key as stored in src/translations/fr.json, and its French value.
const STORED_KEY = 'Heal for <num>{0}</num>';
const STORED_VALUE = 'Soignez de <num>{0}</num>';

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('locale-grouped numbers in translation keys (issue #8644)', () => {
  test('French grouping uses a narrow no-break space', () => {
    // Guard: if ICU ever changes the French group separator this test's premise moves.
    expect(FRENCH_GROUPED).toBe('10\u202F538');
  });

  test('a French-grouped number collapses into a single placeholder', () => {
    const { template, values } = extractNumericPlaceholders(
      `Heal for <num>${FRENCH_GROUPED}</num>`,
    );

    expect(template).toBe(STORED_KEY);
    expect(values).toEqual([FRENCH_GROUPED]);
  });

  test('a French-grouped number produces the same key as an English-grouped one', () => {
    const french = extractNumericPlaceholders(`Heal for <num>${FRENCH_GROUPED}</num>`);
    const english = extractNumericPlaceholders(`Heal for <num>${ENGLISH_GROUPED}</num>`);

    expect(french.template).toBe(english.template);
  });

  test('the mastery line renders in French instead of falling back to English', () => {
    setGlobalTranslations({ [STORED_KEY]: STORED_VALUE });
    setGlobalLanguage('fr');

    // The pipeline getMasteryTooltipString runs: extract -> translate -> reinsert -> finalize.
    const { template, values } = extractNumericPlaceholders(
      `Heal for <num>${FRENCH_GROUPED}</num>`,
    );
    const rendered = finalizeTooltip(insertNumericPlaceholders(t(template), values));

    expect(rendered).toBe(`Soignez de <span class="tooltip-num">${FRENCH_GROUPED}</span>.`);
  });

  test('an ungrouped number below the grouping threshold still translates', () => {
    // 7025 is left bare by formatNumber (the 999-9999 band), which is why the French
    // player only saw the fallback from the third mastery rank upwards.
    setGlobalTranslations({ [STORED_KEY]: STORED_VALUE });
    setGlobalLanguage('fr');

    const { template, values } = extractNumericPlaceholders('Heal for <num>7025</num>');
    const rendered = finalizeTooltip(insertNumericPlaceholders(t(template), values));

    expect(rendered).toBe('Soignez de <span class="tooltip-num">7025</span>.');
  });

  test('a thin-space grouped number also collapses into a single placeholder', () => {
    const { template, values } = extractNumericPlaceholders('Heal for <num>10\u2009538</num>');

    expect(template).toBe(STORED_KEY);
    expect(values).toEqual(['10\u2009538']);
  });

  test('a scientific number in a mastery effect keeps the Russian translation key', () => {
    const key = '<num>{0}</num> chance to gain <num>{1}</num> barrier';
    const target = 'С шансом <num>{0}</num> получает <num>{1}</num> барьера';
    setGlobalTranslations({ [key]: target });
    setGlobalLanguage('ru');

    const { template, values } = extractNumericPlaceholders(
      `<num>10%</num> chance to gain <num>${RUSSIAN_SCIENTIFIC}</num> barrier`,
    );
    const rendered = finalizeTooltip(insertNumericPlaceholders(t(template), values));

    expect(template).toBe(key);
    expect(values).toEqual(['10%', RUSSIAN_SCIENTIFIC]);
    expect(rendered).toBe(
      `С шансом <span class="tooltip-num">10%</span> получает <span class="tooltip-num">${RUSSIAN_SCIENTIFIC}</span> барьера.`,
    );
  });

  test('separate numbers are still extracted separately', () => {
    const { template, values } = extractNumericPlaceholders('deal 50 damage, heal 20 hp');

    expect(template).toBe('deal {0} damage, heal {1} hp');
    expect(values).toEqual(['50', '20']);
  });
});
