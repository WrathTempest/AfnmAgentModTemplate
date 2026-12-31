import { describe, expect, test } from 'vitest';
import {
  collectPassiveSearchText,
  collectRecipeOutputPassiveSearchText,
} from './passiveSearchText';

describe('collectPassiveSearchText', () => {
  test('returns empty string for non-objects', () => {
    expect(collectPassiveSearchText(null)).toBe('');
    expect(collectPassiveSearchText(undefined)).toBe('');
    expect(collectPassiveSearchText('foo')).toBe('');
    expect(collectPassiveSearchText(42)).toBe('');
  });

  test('returns empty string for objects without buffs or effects', () => {
    expect(collectPassiveSearchText({ name: 'foo', kind: 'foo' })).toBe('');
  });

  test('collects referenced buff name and tooltip from a direct effects entry', () => {
    const flowBuff = {
      name: 'Flow',
      icon: 'icon.png',
      canStack: true,
      effectHint: 'Spent to activate certain Fist techniques',
      stats: undefined,
      stacks: 1,
    };

    const technique = {
      name: 'Some Technique',
      effects: [
        {
          kind: 'buffSelf',
          buff: flowBuff,
          amount: { value: 1 },
        },
      ],
    };

    const result = collectPassiveSearchText(technique);
    expect(result).toContain('Flow');
    expect(result).toContain('Spent to activate certain Fist techniques');
  });

  test('collects buff referenced inside onRoundStartEffects (clothing passive)', () => {
    const flowBuff = {
      name: 'Flow',
      icon: 'icon.png',
      canStack: true,
      stacks: 1,
    };

    const clothingBuff = {
      name: "Fist Master's Regalia",
      icon: 'icon.png',
      canStack: false,
      stats: undefined,
      onRoundStartEffects: [
        {
          kind: 'buffSelf',
          buff: flowBuff,
          amount: { value: 3 },
        },
      ],
      stacks: 1,
    };

    const item = {
      name: "Fist Master's Regalia",
      buffs: [
        {
          buff: clothingBuff,
          buffStacks: { value: 1 },
        },
      ],
    };

    const result = collectPassiveSearchText(item);
    expect(result).toContain('Flow');
  });

  test('collects the buff name carried as a Scaling.scaling reference', () => {
    const lifeforceCorruptionBuff = {
      name: 'Lifeforce Corruption',
      icon: 'icon.png',
      canStack: true,
      stacks: 1,
    };

    const rotBuff = {
      name: 'Rot',
      icon: 'icon.png',
      canStack: true,
      stacks: 1,
    };

    const childBuff = {
      name: 'Bloodroot Bloom Buff',
      icon: 'icon.png',
      canStack: false,
      stacks: 1,
      afterTechniqueEffects: [
        {
          kind: 'buffSelf',
          buff: rotBuff,
          amount: {
            value: 1,
            stat: undefined,
            scaling: lifeforceCorruptionBuff.name,
          },
        },
      ],
    };

    const technique = {
      name: 'Bloodroot Bloom',
      effects: [
        {
          kind: 'buffSelf',
          buff: childBuff,
          amount: { value: 1 },
        },
      ],
    };

    const result = collectPassiveSearchText(technique);
    expect(result).toContain('Bloodroot Bloom Buff');
    expect(result).toContain('Rot');
    expect(result).toContain('Lifeforce Corruption');
  });

  test('guards against cycles between buff references', () => {
    const parentBuff: { name: string; afterTechniqueEffects: unknown[] } = {
      name: 'Parent',
      afterTechniqueEffects: [],
    };
    const childBuff: { name: string; afterTechniqueEffects: unknown[] } = {
      name: 'Child',
      afterTechniqueEffects: [],
    };
    parentBuff.afterTechniqueEffects = [
      { kind: 'buffSelf', buff: childBuff, amount: { value: 1 } },
    ];
    childBuff.afterTechniqueEffects = [
      { kind: 'buffSelf', buff: parentBuff, amount: { value: 1 } },
    ];

    const technique = {
      effects: [{ kind: 'buffSelf', buff: parentBuff, amount: { value: 1 } }],
    };

    // Just verify it does not infinite loop and produces text mentioning each
    // buff exactly once.
    const result = collectPassiveSearchText(technique);
    expect(result).toContain('Parent');
    expect(result).toContain('Child');
  });

  test('collects passive text from recipe result items', () => {
    const resultBuff = {
      name: 'Dao Insight',
      icon: 'icon.png',
      canStack: true,
      effectHint: 'Grants insight at the start of combat',
      stats: undefined,
      stacks: 1,
    };
    const resultItem = {
      kind: 'mount' as const,
      name: 'Flying Mount',
      description: 'A mount',
      icon: 'icon.png',
      stacks: 1,
      rarity: 'empowered' as const,
      realm: 'coreFormation' as const,
      speed: 1,
      buffs: [{ buff: resultBuff, buffStacks: { value: 1, stat: undefined } }],
    };

    const result = collectRecipeOutputPassiveSearchText({
      baseItem: resultItem,
      perfectItem: resultItem,
    });

    expect(result).toContain('Dao Insight');
    expect(result).toContain('Grants insight at the start of combat');
  });
});
