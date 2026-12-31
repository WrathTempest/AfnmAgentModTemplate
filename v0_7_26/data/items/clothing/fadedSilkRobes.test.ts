import { describe, expect, it } from 'vitest';
import playerReducer from '../../../store/slices/playerSlice';
import { startingTreasures } from '../../newGame';
import { getFullItem } from '../../../util/getFullItem';
import {
  getCompanionAidMultiplier,
  getPlayerCompanionProgression,
} from '../../../util/companionProgression';
import { evaluateScaling } from '../../../util/evaluateScaling';
import { getUpgradeMap } from '../../../screens/reforge/equipmentUpgradeUtils';
import { concordSilkRobesVI, fadedSilkRobes, silkRobes } from './fadedSilkRobes';

describe('starting silk robes', () => {
  it('upgrades companion charisma scaling through Resonance from Core Formation onward', () => {
    for (const robe of silkRobes.slice(0, 4)) {
      expect(robe.upgradeHarmonies?.resonance).toBeUndefined();
    }
    for (const robe of silkRobes.slice(4)) {
      const belowThreshold = getFullItem({
        name: robe.name,
        harmonyAugment: { type: 'resonance', quality: 3 },
      });
      const upgraded = getFullItem({
        name: robe.name,
        harmonyAugment: { type: 'resonance', quality: 4 },
      });
      if (belowThreshold.kind !== 'clothing' || upgraded.kind !== 'clothing') {
        throw new Error('Expected clothing');
      }
      expect(belowThreshold.companionCharismaScaling).toBe(robe.companionCharismaScaling);
      expect(upgraded.companionCharismaScaling).toBeCloseTo(
        (robe.companionCharismaScaling ?? 0) * 1.2,
      );
      expect(robe.upgradeHarmonies?.alchemical).toBeDefined();
      expect(robe.upgradeHarmonies?.inscription).toBeDefined();
    }
  });

  it('offers the base treasure and resolves its full reforge chain', () => {
    expect(
      startingTreasures.find((treasure) => treasure.name === fadedSilkRobes.name)?.items,
    ).toEqual([fadedSilkRobes]);
    for (const [index, robe] of silkRobes.entries()) {
      expect(getFullItem({ name: robe.name }).name).toBe(robe.name);
      if (index > 0) {
        expect(getUpgradeMap()[silkRobes[index - 1].name]).toBe(robe);
      }
    }
  });

  it('provides an opening barrier before companion scaling unlocks', () => {
    for (const [index, robe] of silkRobes.slice(0, 3).entries()) {
      const effect = robe.buffs?.[0].buff.onCombatStartEffects?.[0];
      expect(robe.charisma).toBeGreaterThan(0);
      expect(robe.companionCharismaScaling).toBeUndefined();
      expect(effect?.kind).toBe('barrier');
      if (effect?.kind !== 'barrier') throw new Error('Missing opening barrier');
      expect(evaluateScaling(effect.amount, { maxbarrier: 1000 }, 1)).toBe((index + 1) * 100);
    }
  });

  it('amplifies only charisma-derived aid and preserves cost-reduction scaling', () => {
    const player = structuredClone(playerReducer(undefined, { type: 'test' }).player);
    player.realm = 'lifeFlourishing';
    player.clothing = { name: concordSilkRobesVI.name };
    const progression = getPlayerCompanionProgression(player, { previous: {} });
    const base = getCompanionAidMultiplier(progression.charisma, player.realm);
    expect(progression.aidMultiplier).toBeCloseTo(1 + (base - 1) * 1.25);
    expect(
      evaluateScaling(
        { value: 10, stat: undefined, scalesWithCharisma: true },
        { charismaMultiplier: progression.aidMultiplier },
        1,
      ),
    ).toBe(Math.floor(10 * progression.aidMultiplier));
    expect(
      evaluateScaling(
        { value: 90, stat: undefined, scalesWithCharisma: true, charismaScalingPivot: 100 },
        { charismaMultiplier: progression.aidMultiplier },
        1,
      ),
    ).toBe(Math.floor(100 - 10 * progression.aidMultiplier));

    player.clothing = undefined;
    const unequipped = getPlayerCompanionProgression(player, { previous: {} });
    expect(unequipped.aidMultiplier).toBe(
      getCompanionAidMultiplier(unequipped.charisma, player.realm),
    );
  });
});
