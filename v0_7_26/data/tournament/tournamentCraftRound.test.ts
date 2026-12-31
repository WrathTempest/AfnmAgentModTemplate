import { describe, expect, it } from 'vitest';

import { harmonyConfigs, getHarmonyOrder } from '../../harmony';
import {
  chooseCrafterHarmony,
  craftThreshold,
  crafterProfile,
  favouredHarmony,
  harmonyComplexity,
  maxCraftQuality,
  rollCrafterSide,
  starsToBeat,
} from './tournamentCraftRound';
import { playerBenchComplexity } from './tournamentCraftRecipe';

const SEED = 1234;

describe('harmonyComplexity', () => {
  it('keeps an unlocked working at ordinary combined cost or better', () => {
    for (const harmony of getHarmonyOrder()) {
      const flags = { [harmonyConfigs[harmony].unlockFlag]: 1 };
      for (let seed = 1; seed <= 20; seed++) {
        const board = playerBenchComplexity(seed, 0, flags);
        expect(board[harmony] * harmonyConfigs[harmony].complexityMultiplier).toBeLessThanOrEqual(1);
      }
    }
  });

  it('draws the same board for the same seed and round', () => {
    expect(harmonyComplexity(SEED, 2)).toEqual(harmonyComplexity(SEED, 2));
  });

  it('draws a different board for a different round', () => {
    expect(harmonyComplexity(SEED, 2)).not.toEqual(harmonyComplexity(SEED, 3));
  });

  it('orders every registered harmony naturally and picks up mod additions', () => {
    const harmonyOrder = getHarmonyOrder();
    expect(harmonyOrder[0]).toBe('formless');
    expect(harmonyOrder.slice(1)).toEqual([...harmonyOrder.slice(1)].sort());

    const modHarmony = 'testModHarmony';
    Reflect.set(harmonyConfigs, modHarmony, harmonyConfigs.forge);
    try {
      expect(getHarmonyOrder()).toContain(modHarmony);
      expect(Object.keys(harmonyComplexity(SEED, 0))).toContain(modHarmony);
    } finally {
      Reflect.deleteProperty(harmonyConfigs, modHarmony);
    }
  });

  it('keeps every harmony inside the declared range', () => {
    const board = harmonyComplexity(SEED, 0);
    for (const harmony of getHarmonyOrder()) {
      expect(board[harmony]).toBeGreaterThanOrEqual(0.6);
      expect(board[harmony]).toBeLessThanOrEqual(1.8);
    }
  });

  it('always lays the bench out for exactly one harmony', () => {
    // Whatever the draw, the simplest harmony is dropped to the bottom of the range, so
    // there is never a round where every option asks the same.
    for (let round = 0; round < 8; round++) {
      const board = harmonyComplexity(SEED + round, round);
      const values = getHarmonyOrder().map((h) => board[h]);
      expect(Math.min(...values)).toBe(0.6);
      expect(board[favouredHarmony(board)]).toBe(0.6);
    }
  });
});

describe('maxCraftQuality', () => {
  it('is set by the card, whoever turns up to contest it', () => {
    // The bar belongs to the tournament. A player entering under its realm cannot reach it,
    // and one entering over it has room to spare; neither moves the field.
    expect(maxCraftQuality('coreFormation')).toBe(8);
    expect(maxCraftQuality('qiCondensation')).toBe(6);
  });

  it('climbs with the realm the card is run at', () => {
    for (const [lower, higher] of [
      ['meridianOpening', 'qiCondensation'],
      ['qiCondensation', 'coreFormation'],
      ['coreFormation', 'pillarCreation'],
    ] as const) {
      expect(maxCraftQuality(higher)).toBeGreaterThan(maxCraftQuality(lower));
    }
  });
});

describe('craftThreshold', () => {
  it('never asks for a star that cannot be reached', () => {
    for (const realm of ['meridianOpening', 'qiCondensation', 'coreFormation'] as const) {
      const max = maxCraftQuality(realm);
      for (let r = 0; r < 6; r++) {
        expect(craftThreshold(max, r, 6)).toBeLessThanOrEqual(max);
      }
    }
  });

  it('climbs from the opening round to the final', () => {
    const max = maxCraftQuality('qiCondensation');
    expect(craftThreshold(max, 5, 6)).toBeGreaterThan(craftThreshold(max, 0, 6));
  });

  it('never drops below the floor at a low realm', () => {
    expect(craftThreshold(maxCraftQuality('bodyForging'), 0, 6)).toBeGreaterThanOrEqual(2);
  });
});

describe('starsToBeat', () => {
  it.each([
    [0, 1], [2.9, 2], [3, 3], [4, 4], [5, 4], [7, 6], [9, 7],
  ])('discounts the final whole-star requirement for an opponent scoring %s to %s', (quality, required) => {
    expect(starsToBeat({ harmony: 'forge', quality })).toBe(required);
  });

  it('is the same bar whichever harmony the player answers in', () => {
    // The harmony changes the working, never what it has to reach; that is the whole point
    // of the model, and it used to differ per harmony.
    const opponent = { harmony: 'forge' as const, quality: 3.4 };
    const bars = getHarmonyOrder().map(() => starsToBeat(opponent));
    expect(new Set(bars).size).toBe(1);
  });
});

describe('crafterProfile', () => {
  it('gives one competitor the same hand wherever it is read', () => {
    expect(crafterProfile(SEED, 'chen-ruyi')).toEqual(crafterProfile(SEED, 'chen-ruyi'));
  });

  it('gives different competitors different hands', () => {
    expect(crafterProfile(SEED, 'chen-ruyi')).not.toEqual(crafterProfile(SEED, 'wu-lan'));
  });

  it('takes the harmony that is simplest once their own difficulty is counted', () => {
    const profile = {
      skill: 1,
      // Forge comes easily to this crafter; everything else is ordinary.
      bias: {
        forge: 0.5,
        alchemical: 1,
        inscription: 1,
        resonance: 1,
        formless: 1,
        enhancingEcho: 1,
        eccentricDecree: 1,
        captivatingCadence: 1,
        returningCycle: 1,
      },
    };
    // Alchemical is the simpler working on the board, but forge is half the work for them,
    // so forge wins out: 1.2 x 0.5 beats 0.8 x 1.
    const board = {
      forge: 1.2,
      alchemical: 0.8,
      inscription: 1.8,
      resonance: 1.8,
      formless: 1.8,
      enhancingEcho: 1.8,
      eccentricDecree: 1.8,
      captivatingCadence: 1.8,
      returningCycle: 1.8,
    };
    expect(chooseCrafterHarmony(profile, board)).toBe('forge');

    // Punish forge far enough and even their own harmony stops being worth it.
    expect(chooseCrafterHarmony(profile, { ...board, forge: 1.8 })).toBe('alchemical');
  });
});

describe('rollCrafterSide', () => {
  /** A card run at qiCondensation. */
  const CEILING = maxCraftQuality('qiCondensation');
  const roll = (key: string, round = 0, pills = 0) =>
    rollCrafterSide(SEED, round, key, CEILING, 6, pills);

  it('produces the same piece for the same competitor in the same round', () => {
    expect(roll('chen-ruyi')).toEqual(roll('chen-ruyi'));
  });

  it('produces a fresh piece from the same competitor in a later round', () => {
    expect(roll('chen-ruyi', 0).quality).not.toBe(roll('chen-ruyi', 1).quality);
  });

  it('puts up a piece and nothing else: a craft round is decided on quality alone', () => {
    const side = roll('chen-ruyi');
    expect(Object.keys(side).sort()).toEqual(['harmony', 'quality']);
    expect(side.quality).toBeGreaterThan(0);
  });

  it('never sends a competitor to a harmony the round is punishing them on', () => {
    // Everyone picks by the working in front of them, so across the field nobody ends up on
    // the harshest harmony on the board when a simpler one is open to them.
    const complexity = harmonyComplexity(SEED, 0);
    const harshest = Math.max(...getHarmonyOrder().map((h) => complexity[h]));
    const chosen = Array.from({ length: 60 }, (_, i) => roll(`fighter-${i}`).harmony);
    expect(chosen.every((h) => complexity[h] < harshest)).toBe(true);
  });

  const medianQuality = (ceiling: number, round: number): number => {
    const qualities = Array.from(
      { length: 200 },
      (_, i) => rollCrafterSide(SEED, round, `fighter-${i}`, ceiling, 6, 0).quality,
    ).sort((a, b) => a - b);
    return qualities[Math.floor(qualities.length / 2)];
  };

  it('climbs every round of the card', () => {
    const ceiling = maxCraftQuality('coreFormation');
    const medians = [0, 1, 2, 3, 4, 5].map((r) => medianQuality(ceiling, r));
    for (let r = 1; r < medians.length; r++) {
      expect(medians[r], `round ${r}`).toBeGreaterThan(medians[r - 1]);
    }
  });

  it('wins the crown on near the best craft the realm allows', () => {
    // A final settled at three stars against a ceiling of eight is not a final. The last round
    // asks for close to everything, which is what makes the rounds before it a climb.
    const ceiling = maxCraftQuality('coreFormation');
    expect(medianQuality(ceiling, 5)).toBeGreaterThanOrEqual(ceiling - 2);
  });

  it('leaves the quarter finals room to climb from', () => {
    // Every late round sitting on the cap asks the player for their best craft three rounds
    // running, with no room to be beaten by more or to beat by less.
    const ceiling = maxCraftQuality('coreFormation');
    expect(medianQuality(ceiling, 3)).toBeLessThanOrEqual(ceiling - 2);
    const cappedInQuarters = Array.from({ length: 200 }, (_, i) =>
      rollCrafterSide(SEED, 3, `fighter-${i}`, ceiling, 6, 0),
    ).filter((s) => s.quality >= ceiling - 1).length;
    expect(cappedInQuarters / 200).toBeLessThan(0.15);
  });

  it('never puts up a craft that cannot be beaten at the card’s own realm', () => {
    // Skill and roll stack, and unheld they carried a competitor to fourteen stars against a
    // ceiling of eight. The bar has to be a craft that can actually be made, so a competitor
    // stops one star under the ceiling and beating them lands exactly on it.
    for (const realm of ['bodyForging', 'qiCondensation', 'coreFormation'] as const) {
      const ceiling = maxCraftQuality(realm);
      for (let round = 0; round < 6; round++) {
        for (let i = 0; i < 40; i++) {
          const side = rollCrafterSide(SEED, round, `fighter-${i}`, ceiling, 6, 8);
          expect(side.quality, `${realm} r${round}`).toBeLessThanOrEqual(ceiling - 1);
          expect(starsToBeat(side), `${realm} r${round}`).toBeLessThanOrEqual(ceiling);
        }
      }
    }
  });

  it('lifts what a competitor can reach for every crafting pill they have made', () => {
    // Read at a realm whose ceiling is well clear of the opening round's mark, so the lift is
    // visible rather than swallowed by the cap that holds a craft under what can be made.
    const high = maxCraftQuality('coreFormation');
    const withPills = rollCrafterSide(SEED, 0, 'chen-ruyi', high, 6, 6);
    const without = rollCrafterSide(SEED, 0, 'chen-ruyi', high, 6, 0);
    expect(withPills.quality).toBeGreaterThan(without.quality);
  });

  it('keeps the field roughly around what the round asks for', () => {
    // Skill and roll are both wide, but the median piece should sit near the round's mark
    // rather than drifting off it, or a round would be won or lost before anyone crafts.
    const expected = craftThreshold(CEILING, 3, 6);
    const qualities = Array.from({ length: 200 }, (_, i) => roll(`fighter-${i}`, 3).quality);
    const mean = qualities.reduce((a, b) => a + b, 0) / qualities.length;
    expect(mean).toBeGreaterThan(expected * 0.8);
    expect(mean).toBeLessThan(expected * 1.2);
  });
});

describe('mixed-realm promotion crafting', () => {
  it('gives the higher-realm entrant a higher result on the same recipe and seeded roll', () => {
    const low = maxCraftQuality('qiCondensation', 'bodyForging');
    const high = maxCraftQuality('qiCondensation', 'coreFormation');
    // The sublime recipe ceiling is crafter realm index + recipe realm index.
    expect(low).toBe(4);
    expect(high).toBe(7);
    for (let seed = 0; seed < 100; seed++) {
      for (const round of [0, 2]) {
        const weaker = rollCrafterSide(seed, round, 'disciple', low, 5, 0);
        const stronger = rollCrafterSide(seed, round, 'disciple', high, 5, 0);
        expect(stronger.quality).toBeGreaterThan(weaker.quality);
      }
    }
  });
});
