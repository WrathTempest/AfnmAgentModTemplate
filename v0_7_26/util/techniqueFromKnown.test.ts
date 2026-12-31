import { describe, expect, it } from 'vitest';
import {
  techniqueFromKnown,
  applyCoreFormationMastery,
  getKnownTechniquePreview,
} from './techniqueFromKnown';
import { freeze } from '@reduxjs/toolkit';
import { invalidatePlayerEntityCaches } from './playerEntityCacheRevision';
import { techniqueMap } from '../data/techniques/techniques';
import type { DamageTechniqueEffect, TechniqueEffect } from '../types/technique';
import type { KnownTechnique, KnownTechniqueMastery } from '../types/technique';

// ---------------------------------------------------------------------------
// techniqueFromKnown
// ---------------------------------------------------------------------------

describe('techniqueFromKnown', () => {
  it('reuses immutable UI previews without sharing mutable simulation results', () => {
    const known = freeze({ name: 'Advancing Fist', enhancement: 5 }, true);
    const first = getKnownTechniquePreview(known);
    expect(getKnownTechniquePreview(known)).toBe(first);
    expect(techniqueFromKnown(known)).not.toBe(first);
    invalidatePlayerEntityCaches();
    expect(getKnownTechniquePreview(known)).not.toBe(first);
    const mutable = { ...known };
    const before = getKnownTechniquePreview(mutable);
    mutable.enhancement = 6;
    expect(getKnownTechniquePreview(mutable).enhancement).toBe(6);
    expect(before.enhancement).toBe(5);
  });
  describe('undefined input', () => {
    it('returns unknownTechnique when called with undefined', () => {
      const result = techniqueFromKnown(undefined);
      expect(result.name).toBe('Unknown Technique');
      expect(result.enhancement).toBe(0);
    });
  });

  describe('unknown technique name', () => {
    it('returns unknownTechnique with the given name when not in map', () => {
      const result = techniqueFromKnown({ name: 'NonExistentTechniqueXYZ_abc' });
      expect(result.name).toBe('NonExistentTechniqueXYZ_abc');
    });

    it('sets enhancement to 0 when not provided', () => {
      const result = techniqueFromKnown({ name: 'NonExistentTechniqueXYZ_abc' });
      expect(result.enhancement).toBe(0);
    });
  });

  describe('known technique lookup', () => {
    it('returns Wait technique by name', () => {
      const result = techniqueFromKnown({ name: 'Wait' });
      expect(result.name).toBe('Wait');
      expect(result.type).toBe('none');
    });

    it('returns Advancing Fist technique by name', () => {
      const result = techniqueFromKnown({ name: 'Advancing Fist' });
      expect(result.name).toBe('Advancing Fist');
      expect(result.type).toBe('fist');
    });

    it('sets enhancement from known.enhancement', () => {
      const result = techniqueFromKnown({ name: 'Advancing Fist', enhancement: 5 });
      expect(result.enhancement).toBe(5);
    });

    it('defaults enhancement to 0 when not specified', () => {
      const result = techniqueFromKnown({ name: 'Advancing Fist' });
      expect(result.enhancement).toBe(0);
    });

    it('returns a deep clone, not the original technique from the map', () => {
      const result = techniqueFromKnown({ name: 'Advancing Fist' });
      expect(result).not.toBe(techniqueMap['Advancing Fist']);
    });

    it('does not modify the original technique when enhancement is changed', () => {
      const original = techniqueMap['Advancing Fist'];
      const originalEnhancement = original?.enhancement;
      techniqueFromKnown({ name: 'Advancing Fist', enhancement: 99 });
      expect(original?.enhancement).toBe(originalEnhancement);
    });
  });

  describe('mastery application', () => {
    it.each<{ upgrade: KnownTechniqueMastery; stacks: number }>([
      { upgrade: { name: 'triggerPower', tier: 'transcendent' }, stacks: 3 },
      { upgrade: { name: 'stacks', tier: 'incandescent' }, stacks: 4 },
      { upgrade: { name: 'stacks', tier: 'transcendent' }, stacks: 5 },
    ])(
      'grants $stacks Reactive Stance stacks with $upgrade.tier $upgrade.name',
      ({ upgrade, stacks }) => {
        const result = techniqueFromKnown({
          name: 'Reactive Stance',
          mastery: [
            { name: 'barrier', tier: 'qitouched' },
            { name: 'crit', tier: 'empowered' },
            { name: 'weakened', tier: 'empowered' },
            upgrade,
            { name: 'defense', tier: 'mundane' },
            { name: 'critHeal', tier: 'mundane' },
          ],
        });
        const buff = result.effects.find((effect) => effect.kind === 'buffSelf');
        expect(buff?.amount.value).toBe(stacks);
      },
    );

    it('produces fallback mastery when mastery name is not found in pool', () => {
      const known: KnownTechnique = {
        name: 'Advancing Fist',
        mastery: [{ name: 'NONEXISTENT_MASTERY_XYZ', tier: 'mundane' }],
      };
      const result = techniqueFromKnown(known);
      expect(result.mastery).toBeDefined();
      expect(result.mastery![0].kind).toBe('effect');
      expect((result.mastery![0] as { tooltip: string }).tooltip).toBe('Mastery not found.');
    });

    it('sets mastery rarity to the tier from known mastery', () => {
      const known: KnownTechnique = {
        name: 'Advancing Fist',
        mastery: [{ name: 'NONEXISTENT_MASTERY_XYZ', tier: 'qitouched' }],
      };
      const result = techniqueFromKnown(known);
      expect(result.mastery![0].rarity).toBe('qitouched');
    });

    it('produces mastery entries for each known mastery slot', () => {
      const masteries: KnownTechniqueMastery[] = [
        { name: 'MISSING_1', tier: 'mundane' },
        { name: 'MISSING_2', tier: 'qitouched' },
      ];
      const result = techniqueFromKnown({ name: 'Advancing Fist', mastery: masteries });
      expect(result.mastery).toHaveLength(2);
    });

    it('produces no mastery when mastery is undefined', () => {
      const result = techniqueFromKnown({ name: 'Advancing Fist' });
      expect(result.mastery).toBeUndefined();
    });
  });
});

// ---------------------------------------------------------------------------
// applyCoreFormationMastery
// ---------------------------------------------------------------------------

describe('applyCoreFormationMastery', () => {
  it('returns a deep clone of the technique', () => {
    const original = techniqueMap['Advancing Fist']!;
    const result = applyCoreFormationMastery(original, 'basePower', 'mundane');
    expect(result).not.toBe(original);
  });

  it('increases damage effect value when applying basePower at mundane (+5%)', () => {
    const original = techniqueMap['Advancing Fist']!;
    const originalDamageValue = (original.effects[0] as DamageTechniqueEffect).amount.value;
    const result = applyCoreFormationMastery(original, 'basePower', 'mundane');
    const newDamageValue = (result.effects[0] as DamageTechniqueEffect).amount.value;
    expect(newDamageValue).toBeCloseTo(originalDamageValue * 1.05, 5);
  });

  it('does not modify the original technique when applying upgrade mastery', () => {
    const original = techniqueMap['Advancing Fist']!;
    const originalDamageValue = (original.effects[0] as DamageTechniqueEffect).amount.value;
    applyCoreFormationMastery(original, 'basePower', 'mundane');
    expect((original.effects[0] as DamageTechniqueEffect).amount.value).toBe(originalDamageValue);
  });

  it('does not modify barrier effect value when applying basePower (different upgradeKey)', () => {
    const original = techniqueMap['Advancing Fist']!;
    const originalBarrierValue = (original.effects[1] as DamageTechniqueEffect).amount.value;
    const result = applyCoreFormationMastery(original, 'basePower', 'mundane');
    expect((result.effects[1] as DamageTechniqueEffect).amount.value).toBe(originalBarrierValue);
  });

  it('returns technique unchanged when the technique has no upgradeMasteries', () => {
    const waitTech = techniqueMap['Wait']!;
    const result = applyCoreFormationMastery(waitTech, 'basePower', 'mundane');
    expect(result.name).toBe('Wait');
    expect(result.effects).toHaveLength(0);
  });

  it('increases Corrupted Repulsion max barrier by 15% at incandescent rarity', () => {
    const original = techniqueMap['Corrupted Repulsion']!;
    const result = applyCoreFormationMastery(original, 'maxbarrier', 'incandescent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Corrupted Repulsion',
    );

    expect(buffEffect?.buff.stats?.maxbarrier?.value).toBeCloseTo(0.45, 5);
  });

  it('increases Devouring Shadow stacks gained by 1 at incandescent rarity', () => {
    const original = techniqueMap['Devouring Shadow']!;
    const result = applyCoreFormationMastery(original, 'stacks', 'incandescent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Devouring Shadow',
    );

    expect(buffEffect?.amount.value).toBe(4);
  });

  it('increases Devouring Shadow stacks gained by 2 at transcendent rarity', () => {
    const original = techniqueMap['Devouring Shadow']!;
    const result = applyCoreFormationMastery(original, 'stacks', 'transcendent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Devouring Shadow',
    );

    expect(buffEffect?.amount.value).toBe(5);
  });

  it('caps Lunar Chill Moon Scorched stacks at 4 at incandescent rarity (issue #10608)', () => {
    const original = techniqueMap['Lunar Chill']!;
    const result = applyCoreFormationMastery(original, 'stacks', 'incandescent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffTarget' }> =>
        effect.kind === 'buffTarget' && effect.buff.name === 'Moon Scorched',
    );

    expect(buffEffect?.amount.value).toBe(4);
  });

  it('caps Lunar Chill Moon Scorched stacks at 5 at transcendent rarity (issue #10608)', () => {
    const original = techniqueMap['Lunar Chill']!;
    const result = applyCoreFormationMastery(original, 'stacks', 'transcendent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffTarget' }> =>
        effect.kind === 'buffTarget' && effect.buff.name === 'Moon Scorched',
    );

    expect(buffEffect?.amount.value).toBe(5);
  });

  it('scales damage value correctly at higher rarities (qitouched = +10%)', () => {
    const original = techniqueMap['Advancing Fist']!;
    const originalDamageValue = (original.effects[0] as DamageTechniqueEffect).amount.value;
    const result = applyCoreFormationMastery(original, 'basePower', 'qitouched');
    const newDamageValue = (result.effects[0] as DamageTechniqueEffect).amount.value;
    expect(newDamageValue).toBeCloseTo(originalDamageValue * 1.1, 5);
  });

  it('increases Ironclad Garden stacks gained by 1 at incandescent rarity (issue #11623)', () => {
    const original = techniqueMap['Ironclad Garden']!;
    const result = applyCoreFormationMastery(original, 'ironStacks', 'incandescent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Ironclad Garden',
    );

    expect(buffEffect?.amount.value).toBe(4);
  });

  it('increases Ironclad Garden stacks gained by 2 at transcendent rarity (issue #11623)', () => {
    const original = techniqueMap['Ironclad Garden']!;
    const result = applyCoreFormationMastery(original, 'ironStacks', 'transcendent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Ironclad Garden',
    );

    expect(buffEffect?.amount.value).toBe(5);
  });

  it('increases Visualised Reckoning stacks gained by 1 at incandescent rarity (issue #15184)', () => {
    const original = techniqueMap['Visualise Reckoning']!;
    const result = applyCoreFormationMastery(original, 'otherStacks', 'incandescent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Visualised Reckoning',
    );

    expect(buffEffect?.amount.value).toBe(4);
  });

  it('increases Visualised Reckoning stacks gained by 2 at transcendent rarity (issue #15184)', () => {
    const original = techniqueMap['Visualise Reckoning']!;
    const result = applyCoreFormationMastery(original, 'otherStacks', 'transcendent');
    const buffEffect = result.effects.find(
      (effect): effect is Extract<TechniqueEffect, { kind: 'buffSelf' }> =>
        effect.kind === 'buffSelf' && effect.buff.name === 'Visualised Reckoning',
    );

    expect(buffEffect?.amount.value).toBe(5);
  });
});
