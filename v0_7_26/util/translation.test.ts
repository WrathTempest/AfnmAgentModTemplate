import { expect, test, describe, afterEach } from 'vitest';
import {
  tr,
  trPlural,
  t,
  getRawTemplate,
  resolveEnglish,
  getTranslatableTemplates,
  getExpandedTemplate,
  isTranslatable,
  isTranslatablePlural,
  extractKeyAndVariables,
  translateItemBuffGain,
  translateEachCombatBuffGain,
  translateEachCraftBuffGain,
  insertNumericPlaceholders,
  setGlobalTranslations,
  setGlobalLanguage,
  getGlobalLanguage,
} from './translation';

// These tests run without translations loaded, so t(key) returns the English key
// with variables substituted. This is exactly the English rendering path.

// Helper: reset global state after tests that change it
afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('extractKeyAndVariables', () => {
  test('plain string: key is the string, no variables', () => {
    const { key, variables } = extractKeyAndVariables('Fragrant Blossom');
    expect(key).toBe('Fragrant Blossom');
    expect(variables).toBeUndefined();
  });

  test('tr() with no variables: key is the string, no variables', () => {
    const { key, variables } = extractKeyAndVariables(tr('Martyred Zeal'));
    expect(key).toBe('Martyred Zeal');
    expect(variables).toBeUndefined();
  });

  test('inlined element name: key contains the full element name, no variables', () => {
    // New pattern: element name is inlined into the key, not passed as a variable
    const buffName = tr('Fire Resonance');
    const { key, variables } = extractKeyAndVariables(buffName);
    expect(key).toBe('Fire Resonance');
    expect(variables).toBeUndefined();
  });

  test('inlined element and realm: key contains both, no variables', () => {
    const buffName = tr('Fire Boost (Qi Condensation)');
    const { key, variables } = extractKeyAndVariables(buffName);
    expect(key).toBe('Fire Boost (Qi Condensation)');
    expect(variables).toBeUndefined();
  });

  test('extracted key + variables inline correctly via t()', () => {
    const buffName = tr('Fire Boost (Qi Condensation)');
    const { key, variables } = extractKeyAndVariables(buffName);

    // Build the composite template key (what extract script and runtime both do)
    const templateKey = `Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>${key}</name>`;
    expect(templateKey).toBe(
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fire Boost (Qi Condensation)</name>',
    );

    // Pass the template key + extracted variables into t()
    const translated = t(templateKey, variables);
    expect(translated).toBe(
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fire Boost (Qi Condensation)</name>',
    );

    // Then insertNumericPlaceholders resolves {0}
    const final = insertNumericPlaceholders(translated, ['3']);
    expect(final).toBe(
      'Gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Fire Boost (Qi Condensation)</name>',
    );
  });
});

describe('translateItemBuffGain', () => {
  test('plain string: full template and output', () => {
    const result = translateItemBuffGain(3, 'Fragrant Blossom');
    expect(result).toBe(
      'Gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Fragrant Blossom</name>',
    );
  });

  test('tr() with no variables: same output as plain string', () => {
    const result = translateItemBuffGain(1, tr('Martyred Zeal'));
    expect(result).toBe(
      'Gain <num>1</num> [[1 | 1 : stack | stacks]] of <name>Martyred Zeal</name>',
    );
  });

  test('tr() with inlined element name: output has the full inlined name', () => {
    const buffName = tr('Fire Resonance');

    // The TEMPLATE KEY built internally uses the full inlined name
    const { key: rawName } = extractKeyAndVariables(buffName);
    const templateKey = `Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>${rawName}</name>`;
    expect(templateKey).toBe(
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fire Resonance</name>',
    );

    // The FINAL OUTPUT has the full resolved name
    const result = translateItemBuffGain(8, buffName);
    expect(result).toBe(
      'Gain <num>8</num> [[8 | 1 : stack | stacks]] of <name>Fire Resonance</name>',
    );
  });

  test('tr() with inlined element and realm: output resolves all', () => {
    const buffName = tr('Fire Boost (Qi Condensation)');

    // Template key has the full inlined name
    const { key: rawName } = extractKeyAndVariables(buffName);
    const templateKey = `Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>${rawName}</name>`;
    expect(templateKey).toBe(
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fire Boost (Qi Condensation)</name>',
    );

    // Final output
    const result = translateItemBuffGain(3, buffName);
    expect(result).toBe(
      'Gain <num>3</num> [[3 | 1 : stack | stacks]] of <name>Fire Boost (Qi Condensation)</name>',
    );
  });

  test('comparison suffix stays out of the translation key', () => {
    const key =
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Protection Talisman S (V)</name>';
    setGlobalLanguage('zh-CN');
    setGlobalTranslations({
      [key]: '获得<num>{0}</num>[[{0} | 层]]<name>护甲符箓 卓 (五)</name>',
    });

    const result = translateItemBuffGain(
      7,
      'Protection Talisman S (V)',
      ' <good>(+2)</good>',
    );

    expect(result).toBe(
      '获得<num>7</num> <good>(+2)</good>[[7 | 层]]<name>护甲符箓 卓 (五)</name>',
    );
  });

  test('extract script key matches runtime key (plain string)', () => {
    const extractedKey =
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fragrant Blossom</name>';
    const runtimeResult = insertNumericPlaceholders(extractedKey, ['3']);
    const helperResult = translateItemBuffGain(3, 'Fragrant Blossom');
    expect(helperResult).toBe(runtimeResult);
  });

  test('extract script key matches runtime key (inlined TranslatableString)', () => {
    const buffName = tr('Fire Resonance');
    const extractedKey = `Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>${getRawTemplate(buffName)}</name>`;
    expect(extractedKey).toBe(
      'Gain <num>{0}</num> [[{0} | 1 : stack | stacks]] of <name>Fire Resonance</name>',
    );
  });
});

describe('translateEachCombatBuffGain', () => {
  test('plain string: full output', () => {
    const result = translateEachCombatBuffGain(5, 'Martyred Zeal');
    expect(result).toBe('Gain <num>5</num> <name>Martyred Zeal</name> each combat');
  });

  test('tr() with inlined element: full output with resolved name', () => {
    const buffName = tr('Fire Zhandou Boost');
    const result = translateEachCombatBuffGain(3, buffName);
    expect(result).toBe('Gain <num>3</num> <name>Fire Zhandou Boost</name> each combat');
  });
});

describe('translateEachCraftBuffGain', () => {
  test('plain string: full output', () => {
    const result = translateEachCraftBuffGain(2, 'Insight');
    expect(result).toBe('Gain <num>2</num> <name>Insight</name> each craft');
  });

  test('tr() with inlined element: full output with resolved name', () => {
    const buffName = tr('Water Infused');
    const result = translateEachCraftBuffGain(4, buffName);
    expect(result).toBe('Gain <num>4</num> <name>Water Infused</name> each craft');
  });
});

describe('tr', () => {
  test('creates a TranslatableString with _translatable marker', () => {
    const result = tr('Hello world');
    expect(result._translatable).toBe(true);
    expect(result.key).toBe('Hello world');
    expect(result.variables).toBeUndefined();
    expect(result.context).toBeUndefined();
  });

  test('stores variables when provided', () => {
    const result = tr('Hello {name}', { name: 'World' });
    expect(result.key).toBe('Hello {name}');
    expect(result.variables).toEqual({ name: 'World' });
  });

  test('stores context when provided', () => {
    const result = tr('speed', undefined, 'Manual');
    expect(result.key).toBe('speed');
    expect(result.context).toBe('Manual');
  });

  test('does not have _plural marker', () => {
    const result = tr('test');
    expect('_plural' in result).toBe(false);
  });
});

describe('trPlural', () => {
  test('creates a TranslatablePlural with both _translatable and _plural markers', () => {
    const result = trPlural('count', '1 item', '{count} items');
    expect(result._translatable).toBe(true);
    expect(result._plural).toBe(true);
  });

  test('stores one, other, and countVar', () => {
    const result = trPlural('count', '1 item', '{count} items');
    expect(result.countVar).toBe('count');
    expect(result.one).toBe('1 item');
    expect(result.other).toBe('{count} items');
  });

  test('stores additional variables when provided', () => {
    const result = trPlural('days', '1 day of {thing}', '{days} days of {thing}', {
      thing: 'rest',
    });
    expect(result.variables).toEqual({ thing: 'rest' });
  });

  test('variables is undefined when not provided', () => {
    const result = trPlural('n', '1 thing', '{n} things');
    expect(result.variables).toBeUndefined();
  });
});

describe('isTranslatable', () => {
  test('returns true for TranslatableString from tr()', () => {
    expect(isTranslatable(tr('test'))).toBe(true);
  });

  test('returns true for TranslatablePlural from trPlural()', () => {
    expect(isTranslatable(trPlural('n', 'one', 'other'))).toBe(true);
  });

  test('returns false for plain string', () => {
    expect(isTranslatable('plain string')).toBe(false);
  });
});

describe('isTranslatablePlural', () => {
  test('returns true for TranslatablePlural from trPlural()', () => {
    expect(isTranslatablePlural(trPlural('n', 'one', 'other'))).toBe(true);
  });

  test('returns false for TranslatableString from tr()', () => {
    expect(isTranslatablePlural(tr('test'))).toBe(false);
  });

  test('returns false for plain string', () => {
    expect(isTranslatablePlural('plain string')).toBe(false);
  });
});

describe('getRawTemplate', () => {
  test('returns key for TranslatableString', () => {
    expect(getRawTemplate(tr('Fire Resonance'))).toBe('Fire Resonance');
  });

  test('returns "other" template for TranslatablePlural', () => {
    expect(getRawTemplate(trPlural('n', '1 item', '{n} items'))).toBe('{n} items');
  });

  test('returns plain string as-is', () => {
    expect(getRawTemplate('plain string')).toBe('plain string');
  });
});

describe('resolveEnglish', () => {
  test('returns plain string unchanged', () => {
    expect(resolveEnglish('Fire Crystal')).toBe('Fire Crystal');
  });

  test('returns key for TranslatableString with no variables', () => {
    expect(resolveEnglish(tr('Iron Wall'))).toBe('Iron Wall');
  });

  test('substitutes string variables recursively', () => {
    const result = resolveEnglish(tr('{element} Resonance', { element: 'Fire' }));
    expect(result).toBe('Fire Resonance');
  });

  test('substitutes numeric variables', () => {
    const result = resolveEnglish(tr('Deal {amount} damage', { amount: 42 }));
    expect(result).toBe('Deal 42 damage');
  });

  test('substitutes TranslatableString variable recursively', () => {
    const inner = tr('Fire');
    const outer = tr('{element} Strike', { element: inner });
    expect(resolveEnglish(outer)).toBe('Fire Strike');
  });

  test('returns "other" template for TranslatablePlural (no variable substitution)', () => {
    const result = resolveEnglish(trPlural('n', '1 item', '{n} items'));
    expect(result).toBe('{n} items');
  });
});

describe('getTranslatableTemplates', () => {
  test('returns single-element array for TranslatableString', () => {
    expect(getTranslatableTemplates(tr('Iron Wall'))).toEqual(['Iron Wall']);
  });

  test('returns both "one" and "other" for TranslatablePlural', () => {
    expect(getTranslatableTemplates(trPlural('n', '1 item', '{n} items'))).toEqual([
      '1 item',
      '{n} items',
    ]);
  });

  test('returns single-element array for plain string', () => {
    expect(getTranslatableTemplates('plain')).toEqual(['plain']);
  });
});

describe('getExpandedTemplate', () => {
  test('returns plain string unchanged', () => {
    expect(getExpandedTemplate('Test')).toBe('Test');
  });

  test('returns key for TranslatableString with no variables', () => {
    expect(getExpandedTemplate(tr('Iron Wall'))).toBe('Iron Wall');
  });

  test('substitutes variables using English keys (no translation lookup)', () => {
    const result = getExpandedTemplate(tr('Cost: {amount} qi', { amount: 5 }));
    expect(result).toBe('Cost: 5 qi');
  });
});

describe('t (translation function)', () => {
  test('plain string returns as-is when no translations loaded', () => {
    expect(t('Hello')).toBe('Hello');
  });

  test('TranslatableString returns key when no translations loaded', () => {
    expect(t(tr('Iron Wall'))).toBe('Iron Wall');
  });

  test('substitutes variables in plain string', () => {
    expect(t('Deal {dmg} damage', { dmg: 10 })).toBe('Deal 10 damage');
  });

  test('substitutes variables from TranslatableString', () => {
    expect(t(tr('Cost: {n} qi', { n: 7 }))).toBe('Cost: 7 qi');
  });

  test('respects translation table when set', () => {
    setGlobalTranslations({ Hello: 'Bonjour' });
    expect(t('Hello')).toBe('Bonjour');
  });

  test('context key takes priority over non-contextual', () => {
    setGlobalTranslations({ 'speed:Manual': 'vitesse (manuel)', speed: 'vitesse' });
    expect(t('speed', undefined, 'Manual')).toBe('vitesse (manuel)');
  });

  test('falls back to non-contextual when contextual key missing', () => {
    setGlobalTranslations({ speed: 'vitesse' });
    expect(t('speed', undefined, 'Manual')).toBe('vitesse');
  });

  test('TranslatablePlural resolves to "one" form when count=1', () => {
    const plural = trPlural('count', '1 item', '{count} items', { count: 1 });
    expect(t(plural)).toBe('1 item');
  });

  test('TranslatablePlural resolves to "other" form when count!=1', () => {
    const plural = trPlural('count', '1 item', '{count} items', { count: 5 });
    expect(t(plural)).toBe('5 items');
  });

  test('englishOnly=true bypasses translation table', () => {
    setGlobalTranslations({ Hello: 'Bonjour' });
    expect(t('Hello', undefined, undefined, true)).toBe('Hello');
  });

  test('tag-wrapped string: translates inner content if full key not found', () => {
    setGlobalTranslations({ Iron: 'Fer' });
    expect(t('<name>Iron</name>')).toBe('<name>Fer</name>');
  });

  test('preserves leading/trailing whitespace from English key', () => {
    setGlobalTranslations({ ' hello ': '  salut  ' });
    // Translation whitespace is replaced by English key whitespace
    expect(t(' hello ')).toBe(' salut ');
  });

  // [[...]] plural expression auto-evaluation
  test('auto-evaluates [[N|...]] when value is already a literal number', () => {
    expect(t('[[3 | 1 : stack | stacks]]')).toBe('stacks');
    expect(t('[[1 | 1 : stack | stacks]]')).toBe('stack');
  });

  test('evaluates named inline pluralization templates', () => {
    expect(t('[[{days} | 1 : 1 day | {days} days]]', { days: 1 })).toBe('1 day');
    expect(t('[[{days} | 1 : 1 day | {days} days]]', { days: 5 })).toBe('5 days');
  });

  test('uses the sole numeric variable when there is exactly one', () => {
    expect(t('[[{0} | 1 : item | items]]', { amount: 3 })).toBe('items');
    expect(t('[[{0} | 1 : item | items]]', { amount: 1 })).toBe('item');
    expect(t('[[{0} | 1 : item | items]]', { stacks: 5 })).toBe('items');
  });

  test('leaves [[{0}|...]] intact when there are no numeric variables', () => {
    // translateItemBuffGain relies on this: {0} is filled externally by insertNumericPlaceholders
    expect(t('[[{0} | 1 : stack | stacks]]')).toBe('[[{0} | 1 : stack | stacks]]');
    expect(t('[[{0} | 1 : stack | stacks]]', { element: 'Fire' })).toBe(
      '[[{0} | 1 : stack | stacks]]',
    );
  });

  test('with multiple numeric variables picks by hierarchy: amount before others', () => {
    expect(t('[[{0} | 1 : item | items]]', { amount: 1, held: 10 })).toBe('item');
    expect(t('[[{0} | 1 : item | items]]', { amount: 5, held: 1 })).toBe('items');
  });

  test('with multiple numeric variables picks by hierarchy: stacks when no amount', () => {
    expect(t('[[{0} | 1 : item | items]]', { stacks: 1, held: 10 })).toBe('item');
  });

  test('leaves [[{0}|...]] intact when multiple numbers and none match hierarchy', () => {
    expect(t('[[{0} | 1 : item | items]]', { foo: 3, bar: 5 })).toBe('[[{0} | 1 : item | items]]');
  });

  test('[[...]] embedded in a sentence with a single numeric variable', () => {
    expect(t('Requires {amount} [[{0} | 1 : item | items]]', { amount: 5 })).toBe(
      'Requires 5 items',
    );
  });

  test('Russian item name translation resolves correct declension via amount variable', () => {
    setGlobalTranslations({
      'Blooming Root':
        '[[{0} | %10=1 & %100!=11 : КОРЕНЬ | %10=2-4 & %100!=12-14 : КОРНЯ | КОРНЕЙ]]',
    });
    expect(t('Blooming Root', { amount: 1 })).toBe('КОРЕНЬ'); // 1 → one
    expect(t('Blooming Root', { amount: 2 })).toBe('КОРНЯ'); // 2 → few
    expect(t('Blooming Root', { amount: 5 })).toBe('КОРНЕЙ'); // 5 → many
    expect(t('Blooming Root', { amount: 11 })).toBe('КОРНЕЙ'); // 11 → exception
    expect(t('Blooming Root', { amount: 21 })).toBe('КОРЕНЬ'); // 21 → one again
    expect(t('Blooming Root', { amount: 50 })).toBe('КОРНЕЙ'); // 50 → many
  });

  test('translateItemBuffGain preserves [[{0}|...]] for expandTooltipTags to evaluate at render time', () => {
    const result = translateItemBuffGain(3, 'Fragrant Blossom');
    expect(result).toContain('[[3 | 1 : stack | stacks]]');
  });
});

describe('setGlobalTranslations / setGlobalLanguage / getGlobalLanguage', () => {
  test('getGlobalLanguage returns "en" by default', () => {
    expect(getGlobalLanguage()).toBe('en');
  });

  test('setGlobalLanguage updates the language', () => {
    setGlobalLanguage('fr');
    expect(getGlobalLanguage()).toBe('fr');
  });

  test('setGlobalTranslations causes t() to look up translations', () => {
    setGlobalTranslations({ Fire: 'Feu', Ice: 'Glace' });
    expect(t('Fire')).toBe('Feu');
    expect(t('Ice')).toBe('Glace');
    expect(t('Unknown')).toBe('Unknown');
  });

  test('setGlobalTranslations({}) clears all translations', () => {
    setGlobalTranslations({ Fire: 'Feu' });
    setGlobalTranslations({});
    expect(t('Fire')).toBe('Fire');
  });
});

describe('insertNumericPlaceholders', () => {
  test('replaces {0} with first value', () => {
    expect(insertNumericPlaceholders('Value: {0}', ['42'])).toBe('Value: 42');
  });

  test('replaces multiple placeholders', () => {
    expect(insertNumericPlaceholders('{0} and {1}', ['first', 'second'])).toBe('first and second');
  });

  test('replaces all occurrences of same placeholder', () => {
    expect(insertNumericPlaceholders('{0} / {0}', ['X'])).toBe('X / X');
  });

  test('returns string unchanged when no placeholders', () => {
    expect(insertNumericPlaceholders('no placeholders', ['x'])).toBe('no placeholders');
  });

  test('ignores non-sequential values (only provided indices matter)', () => {
    expect(insertNumericPlaceholders('{0}', ['A', 'B'])).toBe('A');
  });
});
