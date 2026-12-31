import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import type { BreakthroughState } from '../types/breakthrough';
import {
  buildCombatEntitySkeleton,
  buildCraftingEntitySkeleton,
} from './buildPlayerEntitySkeletons';
import { getEffectivePhysicalStats } from './getEffectivePhysicalStats';
import { getPerStatScalingRows } from './getStatIncrements';
import { forgedStats } from '../data/thresholdEffects/forgedStats';

const flags = {
  eyes: true,
  meridians: true,
  dantian: true,
  muscles: true,
  digestion: true,
  flesh: true,
};
const breakthrough: BreakthroughState = {
  previous: {},
  bodyForging: { forging: { count: 6, forgedStats: flags } },
  greaterMeridianOpening: { open: true, count: 1, opened: { dantian: 'Singularity Dantian' } },
};
const penalized: BreakthroughState = {
  ...breakthrough,
  lifeFlourishing: {
    unlockedSpecies: [],
    storedFigments: [],
    activeIncursions: [{ id: 'test-incursion', spawnedYear: 1, spawnedMonth: 1 }],
  },
};

function playerAt(value: number) {
  const player = rootReducer(undefined, { type: 'test/init' }).player.player;
  return {
    ...player,
    physicalStats: {
      eyes: value,
      meridians: value,
      dantian: value,
      muscles: value,
      digestion: value,
      flesh: value,
    },
  };
}

describe('incursion penalties on forged thresholds', () => {
  it.each([15, 20, 25, 30])(
    'uses the penalized value for combat and crafting at base %s',
    (value) => {
      const player = playerAt(value);
      const effectivePlayer = {
        ...player,
        physicalStats: getEffectivePhysicalStats(player.physicalStats, penalized),
      };
      const combat = buildCombatEntitySkeleton(player, penalized);
      const expectedCombat = buildCombatEntitySkeleton(effectivePlayer, breakthrough);
      const crafting = buildCraftingEntitySkeleton(player, penalized);
      const expectedCrafting = buildCraftingEntitySkeleton(effectivePlayer, breakthrough);
      expect(combat.stats).toEqual(expectedCombat.stats);
      expect(crafting.stats).toEqual(expectedCrafting.stats);
      const names = new Set(Object.values(forgedStats).map((definition) => definition.base.name));
      names.add('Singularity Dantian');
      expect(combat.buffs.filter((buff) => names.has(buff.name))).toEqual(
        expectedCombat.buffs.filter((buff) => names.has(buff.name)),
      );
      expect(crafting.buffs.filter((buff) => names.has(buff.name))).toEqual(
        expectedCrafting.buffs.filter((buff) => names.has(buff.name)),
      );
    },
  );

  it('removes a minor reward from Current when an incursion drops the stat below 15', () => {
    const player = playerAt(15);
    const rows = getPerStatScalingRows('dantian', {
      baseStats: player.physicalStats,
      effectiveStats: getEffectivePhysicalStats(player.physicalStats, penalized),
      forgedStats: flags,
      breakthrough: penalized,
    });
    expect(rows.join('')).not.toContain('Barrier Resistance');
    expect(rows).toContain('Qi Absorption: <num>+75%</num>');
  });
});
