/**
 * Tests for craftingBuffUtils.
 *
 * Covers: isCraftingBuffAlreadyActive (canStack logic, entity buffs lookup),
 * and getFrequentlyReferencedBuffNames (threshold filtering of buff names
 * referenced by multiple techniques).
 * getCraftingBuffsFromEffects is already covered in tooltipConditions.test.ts.
 */

import { describe, expect, test } from 'vitest';
import {
  getFrequentlyReferencedBuffNames,
  getReferencedBuffNames,
  isCraftingBuffAlreadyActive,
} from './craftingBuffUtils';
import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingEntity } from '../../types/entity';
import { CraftingTechnique } from '../../types/craftingTechnique';

/** Create a minimal CraftingBuff fixture. */
const makeBuff = (name: string, canStack: boolean, stacks = 1): CraftingBuff =>
  ({
    name,
    icon: '',
    canStack,
    stats: undefined,
    effects: [],
    stacks,
    displayLocation: 'none',
  }) as CraftingBuff;

/** Create a minimal CraftingEntity fixture with the given buffs. */
const makeEntity = (buffs: CraftingBuff[]): CraftingEntity =>
  ({
    realm: 'bodyForging',
    image: '',
    stats: {} as CraftingEntity['stats'],
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs,
    messages: [],
    animations: [],
  }) as CraftingEntity;

describe('isCraftingBuffAlreadyActive', () => {
  test('returns false when buffs param is undefined', () => {
    expect(isCraftingBuffAlreadyActive(undefined, makeEntity([]))).toBe(false);
  });

  test('returns false when buffs param is empty array', () => {
    expect(isCraftingBuffAlreadyActive([], makeEntity([]))).toBe(false);
  });

  describe('stackable buff', () => {
    test('returns false even when the buff is already in entity (canStack=true)', () => {
      const buff = makeBuff('FocusBuff', true, 2);
      const entity = makeEntity([makeBuff('FocusBuff', true, 2)]);
      expect(isCraftingBuffAlreadyActive([buff], entity)).toBe(false);
    });
  });

  describe('non-stackable buff', () => {
    test('returns false when entity has no buffs', () => {
      const buff = makeBuff('RareBuff', false);
      expect(isCraftingBuffAlreadyActive([buff], makeEntity([]))).toBe(false);
    });

    test('returns false when entity has different buff', () => {
      const buff = makeBuff('RareBuff', false);
      const entity = makeEntity([makeBuff('OtherBuff', false, 1)]);
      expect(isCraftingBuffAlreadyActive([buff], entity)).toBe(false);
    });

    test('returns true when entity already has the buff with stacks > 0', () => {
      const buff = makeBuff('UniqueBuff', false);
      const entity = makeEntity([makeBuff('UniqueBuff', false, 1)]);
      expect(isCraftingBuffAlreadyActive([buff], entity)).toBe(true);
    });

    test('returns false when entity has the buff with stacks === 0', () => {
      const buff = makeBuff('ExpiredBuff', false);
      const entity = makeEntity([makeBuff('ExpiredBuff', false, 0)]);
      expect(isCraftingBuffAlreadyActive([buff], entity)).toBe(false);
    });

    test('returns true when entity has matching buff with multiple stacks', () => {
      const buff = makeBuff('StackedBuff', false);
      const entity = makeEntity([makeBuff('StackedBuff', false, 3)]);
      expect(isCraftingBuffAlreadyActive([buff], entity)).toBe(true);
    });
  });

  describe('multiple buffs in array', () => {
    test('returns true if any non-stackable buff is already active', () => {
      const buffs = [makeBuff('BuffA', false), makeBuff('BuffB', false)];
      const entity = makeEntity([makeBuff('BuffB', false, 1)]);
      expect(isCraftingBuffAlreadyActive(buffs, entity)).toBe(true);
    });

    test('returns false when only stackable buffs are present in entity', () => {
      const buffs = [makeBuff('BuffA', true), makeBuff('BuffB', false)];
      const entity = makeEntity([makeBuff('BuffA', true, 5)]);
      expect(isCraftingBuffAlreadyActive(buffs, entity)).toBe(false);
    });
  });
});

/** Minimal CraftingTechnique referencing each named buff via createBuff effects. */
const makeTechniqueReferencingBuffs = (
  name: string,
  ...referencedBuffNames: string[]
): CraftingTechnique => {
  const buffs = referencedBuffNames.map((buffName) => makeBuff(buffName, true));
  return {
    name,
    icon: '',
    poolCost: 0,
    stabilityCost: 0,
    successChance: 100,
    cooldown: 0,
    effects: buffs.map((buff) => ({ kind: 'createBuff' as const, buff, stacks: { value: 1 } })),
    type: 'refine',
    realm: 'bodyForging',
    currentCooldown: 0,
  } as unknown as CraftingTechnique;
};

describe('getFrequentlyReferencedBuffNames', () => {
  test('returns an empty set for an empty techniques list', () => {
    expect(getFrequentlyReferencedBuffNames([]).size).toBe(0);
  });

  test('omits buffs referenced by only one technique (default threshold 2)', () => {
    const lonely = makeTechniqueReferencingBuffs('Lonely', 'FocusBuff');
    const result = getFrequentlyReferencedBuffNames([lonely]);
    expect(result.has('FocusBuff')).toBe(false);
  });

  test('includes buffs referenced by the default threshold of techniques', () => {
    const techA = makeTechniqueReferencingBuffs('A', 'FocusBuff');
    const techB = makeTechniqueReferencingBuffs('B', 'FocusBuff');
    const result = getFrequentlyReferencedBuffNames([techA, techB]);
    expect(result.has('FocusBuff')).toBe(true);
  });

  test('counts a buff once per technique even if it appears multiple times', () => {
    const buff = makeBuff('FocusBuff', true);
    const repeatingTechnique = {
      name: 'RepeatReferencer',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 100,
      cooldown: 0,
      effects: [
        { kind: 'createBuff', buff, stacks: { value: 1 } },
        { kind: 'consumeBuff', buff, stacks: { value: 1 } },
      ],
      type: 'refine' as const,
      realm: 'bodyForging' as const,
      currentCooldown: 0,
    } as unknown as CraftingTechnique;
    const second = makeTechniqueReferencingBuffs('B', 'FocusBuff');
    const result = getFrequentlyReferencedBuffNames([repeatingTechnique, second]);
    expect(result.has('FocusBuff')).toBe(true);
  });

  test('honours a custom minReferences threshold', () => {
    const techA = makeTechniqueReferencingBuffs('A', 'FocusBuff');
    const techB = makeTechniqueReferencingBuffs('B', 'FocusBuff');
    const techC = makeTechniqueReferencingBuffs('C', 'FocusBuff');
    expect(getFrequentlyReferencedBuffNames([techA, techB, techC], 3).has('FocusBuff')).toBe(true);
    expect(getFrequentlyReferencedBuffNames([techA, techB], 3).has('FocusBuff')).toBe(false);
  });

  test('returns each buff that meets the threshold', () => {
    const techA = makeTechniqueReferencingBuffs('A', 'FocusBuff', 'PressureBuff');
    const techB = makeTechniqueReferencingBuffs('B', 'FocusBuff', 'PressureBuff');
    const result = getFrequentlyReferencedBuffNames([techA, techB]);
    expect(result.has('FocusBuff')).toBe(true);
    expect(result.has('PressureBuff')).toBe(true);
  });
});

/**
 * Build a CraftingBuff that exposes one createBuff effect inside each of the
 * optional onX arrays supplied. Lets tests pin which array the walker needs
 * to follow without writing every field by hand.
 */
const makeBuffReferencing = (
  name: string,
  childName: string,
  slots?: Partial<{
    effects: boolean;
    onCraftingStartEffects: boolean;
    onFusion: boolean;
    onRefine: boolean;
    onStabilize: boolean;
    onSupport: boolean;
    triggeredEffects: boolean;
  }>,
): CraftingBuff => {
  const child = makeBuff(childName, true);
  const makeCreate = () => ({ kind: 'createBuff' as const, buff: child, stacks: { value: 1 } });
  return {
    ...makeBuff(name, true),
    effects: slots?.effects ? [makeCreate()] : [],
    onCraftingStartEffects: slots?.onCraftingStartEffects ? [makeCreate()] : undefined,
    onFusion: slots?.onFusion ? [makeCreate()] : undefined,
    onRefine: slots?.onRefine ? [makeCreate()] : undefined,
    onStabilize: slots?.onStabilize ? [makeCreate()] : undefined,
    onSupport: slots?.onSupport ? [makeCreate()] : undefined,
    triggeredEffects: slots?.triggeredEffects
      ? [{ trigger: 'poolSpent', effects: [makeCreate()] }]
      : undefined,
  } as CraftingBuff;
};

/** Build a technique that creates the supplied buff via a createBuff effect. */
const makeTechniqueCreating = (name: string, buff: CraftingBuff): CraftingTechnique =>
  ({
    name,
    icon: '',
    poolCost: 0,
    stabilityCost: 0,
    successChance: 100,
    cooldown: 0,
    effects: [{ kind: 'createBuff', buff, stacks: { value: 1 } }],
    type: 'refine',
    realm: 'bodyForging',
    currentCooldown: 0,
  }) as unknown as CraftingTechnique;

describe('getReferencedBuffNames - onX walking', () => {
  test('walks onFusion of a directly created buff', () => {
    const focus = makeBuffReferencing('Focus', 'Pressure', { onFusion: true });
    const technique = makeTechniqueCreating('T', focus);
    const names = getReferencedBuffNames(technique);
    expect(names).toContain('Focus');
    expect(names).toContain('Pressure');
  });

  test('walks onRefine of a directly consumed buff', () => {
    const focus = makeBuffReferencing('Focus', 'Insight', { onRefine: true });
    const technique = {
      name: 'T',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 100,
      cooldown: 0,
      effects: [{ kind: 'consumeBuff', buff: focus, stacks: { value: 1 } }],
      type: 'refine',
      realm: 'bodyForging',
      currentCooldown: 0,
    } as unknown as CraftingTechnique;
    expect(getReferencedBuffNames(technique)).toEqual(
      expect.arrayContaining(['Focus', 'Insight']),
    );
  });

  test('walks each onX array (onCraftingStartEffects, onStabilize, onSupport)', () => {
    const focus = makeBuffReferencing('Focus', 'StartBuff', { onCraftingStartEffects: true });
    const refine = makeBuffReferencing('Refine', 'StabBuff', { onStabilize: true });
    const stab = makeBuffReferencing('Stab', 'SuppBuff', { onSupport: true });
    const technique = makeTechniqueCreating('T', focus);
    const names = getReferencedBuffNames(technique);
    expect(names).toEqual(expect.arrayContaining(['Focus', 'StartBuff']));
    expect(getReferencedBuffNames(makeTechniqueCreating('T', refine))).toEqual(
      expect.arrayContaining(['Refine', 'StabBuff']),
    );
    expect(getReferencedBuffNames(makeTechniqueCreating('T', stab))).toEqual(
      expect.arrayContaining(['Stab', 'SuppBuff']),
    );
  });

  test('walks a referenced buff triggeredEffects block', () => {
    const focus = makeBuffReferencing('Focus', 'SpentBuff', { triggeredEffects: true });
    const technique = makeTechniqueCreating('T', focus);
    expect(getReferencedBuffNames(technique)).toEqual(
      expect.arrayContaining(['Focus', 'SpentBuff']),
    );
  });

  test('walks the buff effects array too (not just onX)', () => {
    const focus = makeBuffReferencing('Focus', 'PassiveBuff', { effects: true });
    const technique = makeTechniqueCreating('T', focus);
    expect(getReferencedBuffNames(technique)).toEqual(
      expect.arrayContaining(['Focus', 'PassiveBuff']),
    );
  });

  test('transitively walks a buff whose onX creates another buff with onX', () => {
    const pressure = makeBuffReferencing('Pressure', 'Chain', { onFusion: true });
    const focus = ({
      ...makeBuff('Focus', true),
      onRefine: [{ kind: 'createBuff', buff: pressure, stacks: { value: 1 } }],
    }) as CraftingBuff;
    const technique = makeTechniqueCreating('T', focus);
    expect(getReferencedBuffNames(technique)).toEqual(
      expect.arrayContaining(['Focus', 'Pressure', 'Chain']),
    );
  });

  test('terminates on cyclic buff references', () => {
    const pressure = ({
      ...makeBuff('Pressure', true),
      onFusion: [{ kind: 'createBuff', buff: undefined as unknown as CraftingBuff, stacks: { value: 1 } }],
    }) as CraftingBuff;
    const focus = ({
      ...makeBuff('Focus', true),
      onFusion: [{ kind: 'createBuff', buff: pressure, stacks: { value: 1 } }],
    }) as CraftingBuff;
    // Close the cycle: pressure.onFusion creates focus.
    (pressure.onFusion![0] as { buff: CraftingBuff }).buff = focus;
    const technique = makeTechniqueCreating('T', focus);
    // Should not loop forever; both names appear exactly once.
    expect(() => getReferencedBuffNames(technique)).not.toThrow();
    const names = getReferencedBuffNames(technique);
    expect(names).toEqual(expect.arrayContaining(['Focus', 'Pressure']));
    expect(names.filter((n) => n === 'Focus')).toHaveLength(1);
    expect(names.filter((n) => n === 'Pressure')).toHaveLength(1);
  });

  test('still surfaces the direct cost/requirement buffs even when they have no onX', () => {
    const focus = makeBuff('Focus', true);
    const technique: CraftingTechnique = {
      name: 'T',
      icon: '',
      poolCost: 0,
      stabilityCost: 0,
      successChance: 100,
      cooldown: 0,
      effects: [],
      type: 'refine',
      realm: 'bodyForging',
      currentCooldown: 0,
      buffCost: { buff: focus, amount: 1 },
      buffRequirement: { buff: makeBuff('Insight', true), amount: 1 },
    } as unknown as CraftingTechnique;
    expect(getReferencedBuffNames(technique)).toEqual(
      expect.arrayContaining(['Focus', 'Insight']),
    );
  });
});
