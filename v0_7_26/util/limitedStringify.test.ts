import { expect, test, describe, beforeEach, afterEach } from 'vitest';
import { limitedStringify, realmFilterSkipKeys } from './limitedStringify';
import { setGlobalTranslations, setGlobalLanguage } from './translation';

describe('limitedStringify', () => {
  // Store original state
  const originalTranslations: Record<string, string> = {};
  const originalLanguage = 'en';

  beforeEach(() => {
    // Set up test translations
    setGlobalTranslations({
      'Iron Ore': 'Minerai de fer',
      'A common metal ore': 'Un minerai métallique commun',
      'Swift Strike': 'Frappe Rapide',
      'Deals damage quickly': 'Inflige des dégâts rapidement',
      'Timeless Starfruit': "Fruit d'étoile éternel",
      'A rare celestial fruit': 'Un fruit céleste rare',
      'Mastery Points:': 'Points de maîtrise :',
      // Note: strings without translations will remain in English
      // 'ironOre', 'resplendent', 'coreFormation', 'pill' - these will stay as-is
    });
    setGlobalLanguage('fr');
  });

  afterEach(() => {
    // Restore original state
    setGlobalTranslations(originalTranslations);
    setGlobalLanguage(originalLanguage);
  });

  test('translates simple TranslatableString objects', () => {
    const obj = {
      name: 'ironOre',
      displayName: {
        _translatable: true,
        key: 'Iron Ore',
      },
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Minerai de fer');
    expect(result).not.toContain('Iron Ore');
  });

  test('translates nested TranslatableString objects', () => {
    const obj = {
      item: {
        name: 'ironOre',
        displayName: {
          _translatable: true,
          key: 'Iron Ore',
        },
        description: {
          _translatable: true,
          key: 'A common metal ore',
        },
      },
    };

    const result = limitedStringify(obj, 4);
    expect(result).toContain('Minerai de fer');
    expect(result).toContain('Un minerai métallique commun');
    expect(result).not.toContain('Iron Ore');
    expect(result).not.toContain('A common metal ore');
  });

  test('translates TranslatableString with variables', () => {
    setGlobalTranslations({
      'Deals {damage} damage': 'Inflige {damage} dégâts',
    });

    const obj = {
      displayName: {
        _translatable: true,
        key: 'Deals {damage} damage',
        variables: { damage: 100 },
      },
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Inflige 100 dégâts');
    expect(result).not.toContain('Deals');
  });

  test('handles objects without translatable fields', () => {
    const obj = {
      name: 'test',
      value: 42,
      nested: {
        data: 'hello',
      },
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('test');
    expect(result).toContain('42');
    expect(result).toContain('hello');
  });

  test('handles arrays with TranslatableString objects', () => {
    const obj = {
      items: [
        {
          _translatable: true,
          key: 'Iron Ore',
        },
        {
          _translatable: true,
          key: 'Swift Strike',
        },
      ],
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Minerai de fer');
    expect(result).toContain('Frappe Rapide');
  });

  test('handles TranslatablePlural objects', () => {
    setGlobalTranslations({
      '1 day remaining': '1 jour restant',
      '{count} days remaining': '{count} jours restants',
    });

    const obj = {
      duration: {
        _translatable: true,
        _plural: true,
        countVar: 'count',
        one: '1 day remaining',
        other: '{count} days remaining',
        variables: { count: 5 },
      },
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('5 jours restants');
    expect(result).not.toContain('days');
  });

  test('respects maxDepth parameter', () => {
    const obj = {
      level1: {
        level2: {
          level3: {
            level4: 'deep',
          },
        },
      },
    };

    // With maxDepth of 2, level3 and beyond should be empty
    const result = limitedStringify(obj, 2);
    expect(result).not.toContain('deep');
    expect(result).not.toContain('level4');
  });

  test('falls back to English when translation not found', () => {
    const obj = {
      displayName: {
        _translatable: true,
        key: 'Untranslated Text',
      },
    };

    const result = limitedStringify(obj, 3);
    // Should fall back to English key when translation not found
    expect(result).toContain('Untranslated Text');
  });

  test('translates plain string name fields', () => {
    const obj = {
      name: 'Timeless Starfruit',
      rarity: 'resplendent',
      realm: 'coreFormation',
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain("Fruit d'étoile éternel");
    expect(result).not.toContain('Timeless Starfruit');
    // Strings without translations stay as-is
    expect(result).toContain('resplendent');
    expect(result).toContain('coreFormation');
  });

  test('translates plain string description fields', () => {
    const obj = {
      name: 'Timeless Starfruit',
      description: 'A rare celestial fruit',
      kind: 'fruit',
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Un fruit céleste rare');
    expect(result).not.toContain('A rare celestial fruit');
    // Strings without translations stay as-is
    expect(result).toContain('fruit');
  });

  test('translates plain strings and TranslatableString objects together', () => {
    const obj = {
      name: 'Iron Ore',
      displayName: {
        _translatable: true,
        key: 'Swift Strike',
      },
      description: 'A common metal ore',
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Minerai de fer'); // plain string name
    expect(result).toContain('Frappe Rapide'); // TranslatableString displayName
    expect(result).toContain('Un minerai métallique commun'); // plain string description
  });

  test('translates all strings including nested ones', () => {
    const obj = {
      name: 'Iron Ore',
      details: {
        description: 'A common metal ore',
        effect: 'Swift Strike',
      },
    };

    const result = limitedStringify(obj, 3);
    expect(result).toContain('Minerai de fer');
    expect(result).toContain('Un minerai métallique commun');
    expect(result).toContain('Frappe Rapide');
  });

  test('skipKeys excludes specified keys from search text', () => {
    const obj = {
      name: 'Timeless Starfruit',
      realm: 'coreFormation',
      realmProgress: 'Early',
      rarity: 'resplendent',
    };

    const result = limitedStringify(obj, 3, realmFilterSkipKeys);
    expect(result).toContain("Fruit d'étoile éternel");
    expect(result).not.toContain('coreFormation');
    expect(result).not.toContain('Early');
    expect(result).toContain('resplendent');
  });

  test('skipKeys does not affect output when empty set', () => {
    const obj = {
      name: 'Timeless Starfruit',
      realm: 'coreFormation',
    };

    const result = limitedStringify(obj, 3, new Set());
    expect(result).toContain('coreFormation');
  });

  test('searches equipment stats by their translated display labels', () => {
    const result = limitedStringify({ baseItem: { masteryPoints: 85 } }, 4);

    expect(result).toContain('Points de maîtrise :');
    expect(result).not.toContain('masteryPoints');
    expect(result).toContain('85');
  });

  test('searches Simplified Chinese equipment stats by their displayed label', () => {
    setGlobalTranslations({ 'Mastery Points:': '造诣点：' });
    setGlobalLanguage('zh-CN');

    const result = limitedStringify({ baseItem: { masteryPoints: 85 } }, 4);

    expect(result).toContain('造诣点：');
  });
});
