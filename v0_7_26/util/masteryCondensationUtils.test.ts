import { describe, it, expect } from 'vitest';
import { getMasteryPoints } from './getMasteryPoints';
import { getQiCondenseMultiplier } from './getQiCondenseMultiplier';
import { getBonusRestoredDroplets } from './getBonusRestoredDroplets';
import { PlayerEntity } from '../types/entity';
import { BreakthroughState } from '../types/breakthrough';
import { expectedComprehensionPerDantian } from '../types/stat';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Minimal player with just the fields these functions use (no mount/clothing/artefacts). */
const makeMinimalPlayer = (
  dantian: number,
  condenseEfficiency?: number,
  monthBuffs?: { masteryPoints?: number; charisma?: number }[],
): PlayerEntity =>
  ({
    physicalStats: { dantian },
    socialStats: {
      charisma: 0,
      condenseEfficiency: condenseEfficiency ?? 0,
      lifespan: 0,
    },
    monthBuffs: monthBuffs,
    mount: undefined,
    clothing: undefined,
    artefacts: [],
    talismans: [],
  }) as unknown as PlayerEntity;

/** Minimal breakthrough with no qiCondensation (no vessel, no art). */
const emptyBreakthrough: BreakthroughState = {} as BreakthroughState;

/** Breakthrough with a vessel but no art and no pillar stats (just enough to skip the vessel guard). */
const vesselBreakthrough: BreakthroughState = {
  qiCondensation: { vessel: { name: 'TestVessel', stacks: 1 }, art: undefined },
} as unknown as BreakthroughState;

// ---------------------------------------------------------------------------
// getMasteryPoints
// ---------------------------------------------------------------------------
// Formula: dantian * expectedComprehensionPerDantian (=10)
//          + sum of monthBuffs[*].masteryPoints
//          + mount.masteryPoints + mount.enchantment.masteryPoints (if mount)
//          + clothing.masteryPoints + clothing.enchantment.masteryPoints (if clothing)
//          + condensation_art.enchantment.masteryPoints (if breakthrough art has enchantment)

describe('getMasteryPoints', () => {
  describe('base calculation (no items)', () => {
    it('returns dantian * 10 when no items equipped', () => {
      const player = makeMinimalPlayer(20);
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(
        20 * expectedComprehensionPerDantian,
      );
    });

    it('dantian=1 gives 10 points', () => {
      const player = makeMinimalPlayer(1);
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(10);
    });

    it('dantian=100 gives 1000 points', () => {
      const player = makeMinimalPlayer(100);
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(1000);
    });
  });

  describe('monthBuffs contribution', () => {
    it('adds masteryPoints from a single monthBuff', () => {
      const player = makeMinimalPlayer(10, 0, [{ masteryPoints: 50 }]);
      // 10*10 + 50 = 150
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(150);
    });

    it('sums masteryPoints across multiple monthBuffs', () => {
      const player = makeMinimalPlayer(10, 0, [{ masteryPoints: 30 }, { masteryPoints: 20 }]);
      // 100 + 30 + 20 = 150
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(150);
    });

    it('ignores monthBuffs without masteryPoints property', () => {
      const player = makeMinimalPlayer(10, 0, [{ charisma: 5 }]);
      // 100 + 0 = 100
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(100);
    });

    it('handles empty monthBuffs array gracefully', () => {
      const player = makeMinimalPlayer(10, 0, []);
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(100);
    });

    it('handles undefined monthBuffs (no buff slot)', () => {
      const player = makeMinimalPlayer(10, 0, undefined);
      expect(getMasteryPoints(player, emptyBreakthrough)).toBe(100);
    });
  });

  describe('scaling with dantian', () => {
    it('points scale linearly with dantian', () => {
      const p5 = makeMinimalPlayer(5);
      const p10 = makeMinimalPlayer(10);
      expect(getMasteryPoints(p10, emptyBreakthrough)).toBe(
        getMasteryPoints(p5, emptyBreakthrough) * 2,
      );
    });
  });
});

// ---------------------------------------------------------------------------
// getQiCondenseMultiplier
// ---------------------------------------------------------------------------
// Formula: 1 + (efficiency / 100)
// where efficiency = player.socialStats.condenseEfficiency ?? 0
//                  + art.enchantment.condenseEfficiency ?? 0 (if art is condensation_art)

describe('getQiCondenseMultiplier', () => {
  describe('base case (no breakthrough art)', () => {
    it('returns 1.0 when condenseEfficiency is 0 and no art', () => {
      const player = makeMinimalPlayer(10, 0);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.0, 10);
    });

    it('returns 1.5 when condenseEfficiency is 50', () => {
      const player = makeMinimalPlayer(10, 50);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.5, 10);
    });

    it('returns 2.0 when condenseEfficiency is 100', () => {
      const player = makeMinimalPlayer(10, 100);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeCloseTo(2.0, 10);
    });

    it('returns 1.25 when condenseEfficiency is 25', () => {
      const player = makeMinimalPlayer(10, 25);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.25, 10);
    });

    it('works with no breakthrough at all (empty object)', () => {
      const player = makeMinimalPlayer(10, 40);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeCloseTo(1.4, 10);
    });
  });

  describe('multiplier is always at least 1', () => {
    it('returns >= 1 even with 0 efficiency', () => {
      const player = makeMinimalPlayer(10, 0);
      expect(getQiCondenseMultiplier(player, emptyBreakthrough)).toBeGreaterThanOrEqual(1);
    });
  });

  describe('linearity', () => {
    it('doubling efficiency doubles the bonus portion (not the full multiplier)', () => {
      const p50 = makeMinimalPlayer(10, 50);
      const p100 = makeMinimalPlayer(10, 100);
      const m50 = getQiCondenseMultiplier(p50, emptyBreakthrough);
      const m100 = getQiCondenseMultiplier(p100, emptyBreakthrough);
      // bonus50 = 0.5, bonus100 = 1.0 → bonus100 = 2 * bonus50
      expect(m100 - 1).toBeCloseTo(2 * (m50 - 1), 10);
    });
  });
});

// ---------------------------------------------------------------------------
// getBonusRestoredDroplets
// ---------------------------------------------------------------------------
// Returns 0 immediately when breakthrough.qiCondensation?.vessel is falsy.
// Otherwise sums from: clothing enchantment, talismans enchantments, artefact enchantments,
//   art base + enchantment, and pillarCreationStats (when past pillarCreation realm).

describe('getBonusRestoredDroplets', () => {
  describe('no vessel guard', () => {
    it('returns 0 when breakthrough has no qiCondensation', () => {
      const player = makeMinimalPlayer(10);
      expect(getBonusRestoredDroplets(player, emptyBreakthrough)).toBe(0);
    });

    it('returns 0 when qiCondensation has no vessel', () => {
      const player = makeMinimalPlayer(10);
      const bt: BreakthroughState = {
        qiCondensation: { vessel: undefined, art: undefined },
      } as unknown as BreakthroughState;
      expect(getBonusRestoredDroplets(player, bt)).toBe(0);
    });
  });

  describe('with vessel but empty player (no clothing/artefacts/talismans/art)', () => {
    it('returns 0 when all sources are empty', () => {
      const player: PlayerEntity = {
        realm: 'qiCondensation',
        clothing: undefined,
        talismans: [],
        artefacts: [],
        mount: undefined,
      } as unknown as PlayerEntity;
      expect(getBonusRestoredDroplets(player, vesselBreakthrough)).toBe(0);
    });

    it('returns 0 for pillarCreation realm with no items (no pillar art bonus either)', () => {
      // pillarCreation is NOT > pillarCreation, so pillarStats path is skipped
      const player: PlayerEntity = {
        realm: 'pillarCreation',
        clothing: undefined,
        talismans: [],
        artefacts: [],
      } as unknown as PlayerEntity;
      expect(getBonusRestoredDroplets(player, vesselBreakthrough)).toBe(0);
    });
  });
});
