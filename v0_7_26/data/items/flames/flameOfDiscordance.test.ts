/**
 * Tests for the Flame of Discordance.
 *
 * The flame's buff carries `discordantConditions`, which replaces the slow
 * neutral-drift roll that normally fills the upcoming-condition queue. Every
 * slot is rolled fresh, so 70% of a craft's conditions land off Balanced, and
 * harmony only decides how those rolls split between the two sides rather than
 * shutting one of them off.
 *
 * Brilliant and Corrupted take a fixed 9% of conditions each, on a coin flip
 * that harmony never touches: an extreme that inherited the lean on top of its
 * own roll would climb twice as fast as the plain condition beside it.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import { getNextCondition } from '../../../store/slices/crafting/turnHandling';
import craftingReducer, { initCrafting } from '../../../store/slices/crafting/craftingSlice';
import { getCraftingBuffTooltipString } from '../../../util/getCraftingBuffTooltipString';
import { flameBuff, flameOfDiscordance } from './flameOfDiscordance';
import type { CraftingBuff } from '../../../types/craftingBuff';
import type { CraftingCondition } from '../../../types/crafting';
import type { CraftingEntity } from '../../../types/entity';
import type { ProgressState } from '../../../types/craftingState';
import type { RecipeItem } from '../../../types/item';
import { craftingStatistics, type CraftingStatsMap } from '../../../types/stat';

/**
 * Deterministic stand-in for Math.random (mulberry32), so the distribution
 * assertions below measure the roll rather than the luck of a given run.
 */
const seedRandom = (seed: number) => {
  let s = seed >>> 0;
  vi.spyOn(Math, 'random').mockImplementation(() => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
};

afterEach(() => {
  vi.restoreAllMocks();
});

const makeEntity = (buffs: CraftingBuff[]): CraftingEntity => ({
  realm: 'coreFormation',
  image: '',
  stats: {
    ...(Object.fromEntries(craftingStatistics.map((s) => [s, 0])) as CraftingStatsMap),
    maxpool: 250,
    pool: 250,
    maxtoxicity: 100,
  },
  skillBonus: 0,
  craftSkill: 0,
  equipment: [],
  techniques: [],
  buffs,
  messages: [],
  animations: [],
});

/** The flame's buff as a craft applies it: one stack, from the equipment slot. */
const heldFlame = (): CraftingBuff[] => [{ ...flameBuff, stacks: 1 }];

const makeProgress = (harmony: number): ProgressState => ({
  completion: 0,
  perfection: 0,
  stability: 100,
  stabilityPenalty: 0,
  condition: 'neutral',
  nextConditions: [],
  harmony,
  step: 0,
  effectTracking: {},
  actionTracking: {},
  pillTracking: {},
});

type ConditionShares = Record<CraftingCondition, number>;

/**
 * Runs the condition queue the way processTurn does - seed three slots, then
 * shift the front into the active condition and push a replacement each step -
 * and returns the share of steps each condition was active for.
 */
const runCraft = (steps: number, harmony: number, entity: CraftingEntity): ConditionShares => {
  const progress = makeProgress(harmony);
  while (progress.nextConditions.length < 3) {
    progress.nextConditions.push(getNextCondition(progress, entity));
  }

  const counts: Record<CraftingCondition, number> = {
    neutral: 0,
    positive: 0,
    negative: 0,
    veryPositive: 0,
    veryNegative: 0,
  };

  for (let i = 0; i < steps; i++) {
    progress.condition = progress.nextConditions.shift()!;
    counts[progress.condition]++;
    progress.nextConditions.push(getNextCondition(progress, entity));
  }

  return {
    neutral: counts.neutral / steps,
    positive: counts.positive / steps,
    negative: counts.negative / steps,
    veryPositive: counts.veryPositive / steps,
    veryNegative: counts.veryNegative / steps,
  };
};

const STEPS = 60000;

const testRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Discordance Test Recipe',
  description: 'A test recipe.',
  icon: 'recipe.webp',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Early',
  difficulty: 'easy',
  baseItem: {
    kind: 'token',
    name: 'TestBase',
    description: 'Base item.',
    icon: 'base.webp',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  perfectItem: {
    kind: 'token',
    name: 'TestPerfect',
    description: 'Perfect item.',
    icon: 'perfect.webp',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  ingredients: [],
};

describe('Flame of Discordance', () => {
  it('holds a craft near Balanced without the flame', () => {
    seedRandom(1);
    const shares = runCraft(STEPS, 0, makeEntity([]));

    // The baseline drift spends most of a craft Balanced, and at neutral
    // harmony it cannot escalate at all.
    expect(shares.neutral).toBeGreaterThan(0.6);
    expect(shares.veryPositive).toBe(0);
    expect(shares.veryNegative).toBe(0);
  });

  it('makes 70% of a craft something other than Balanced', () => {
    seedRandom(1);
    const shares = runCraft(STEPS, 0, makeEntity(heldFlame()));

    expect(1 - shares.neutral).toBeGreaterThan(0.69);
    expect(1 - shares.neutral).toBeLessThan(0.71);
  });

  it('splits the discordant rolls evenly at neutral harmony', () => {
    seedRandom(2);
    const shares = runCraft(STEPS, 0, makeEntity(heldFlame()));

    expect(shares.positive).toBeGreaterThan(0.25);
    expect(shares.positive).toBeLessThan(0.27);
    expect(shares.negative).toBeGreaterThan(0.25);
    expect(shares.negative).toBeLessThan(0.27);
    expect(shares.veryPositive).toBeGreaterThan(0.085);
    expect(shares.veryPositive).toBeLessThan(0.095);
    expect(shares.veryNegative).toBeGreaterThan(0.085);
    expect(shares.veryNegative).toBeLessThan(0.095);
  });

  it('holds Brilliant and Corrupted at the same rate whatever harmony does', () => {
    seedRandom(8);
    const neutral = runCraft(STEPS, 0, makeEntity(heldFlame()));
    seedRandom(8);
    const leaned = runCraft(STEPS, 100, makeEntity(heldFlame()));

    // Harmony takes the Harmonious side from a half share to three quarters. An
    // extreme that followed the lean would compound two leaned rolls and come
    // out at roughly double, which is what the escalation coin flip prevents.
    expect(leaned.positive / neutral.positive).toBeGreaterThan(1.4);
    expect(leaned.veryPositive / neutral.veryPositive).toBeGreaterThan(0.95);
    expect(leaned.veryPositive / neutral.veryPositive).toBeLessThan(1.05);
    expect(leaned.veryNegative / neutral.veryNegative).toBeGreaterThan(0.95);
    expect(leaned.veryNegative / neutral.veryNegative).toBeLessThan(1.05);
  });

  it('raises Brilliant and Corrupted far above the baseline', () => {
    seedRandom(3);
    const withFlame = runCraft(STEPS, 50, makeEntity(heldFlame()));
    seedRandom(3);
    const without = runCraft(STEPS, 50, makeEntity([]));

    const flameVery = withFlame.veryPositive + withFlame.veryNegative;
    const baseVery = without.veryPositive + without.veryNegative;

    expect(flameVery).toBeGreaterThan(baseVery * 3);
  });

  it('keeps the losing side landing at maximum harmony', () => {
    seedRandom(4);
    const shares = runCraft(STEPS, 100, makeEntity(heldFlame()));

    // Three quarters of the plain rolls go the harmonious way. The other
    // quarter still comes up, and the escalations stay an even coin flip, so
    // the craft keeps taking hits it has to answer.
    expect(shares.positive).toBeGreaterThan(0.385);
    expect(shares.positive).toBeLessThan(0.4);
    expect(shares.negative).toBeGreaterThan(0.125);
    expect(shares.negative).toBeLessThan(0.14);
    expect(shares.veryNegative).toBeGreaterThan(0.085);
    expect(shares.veryNegative).toBeLessThan(0.095);
    expect(1 - shares.neutral).toBeGreaterThan(0.69);
    expect(1 - shares.neutral).toBeLessThan(0.71);
  });

  it('keeps the losing side landing at minimum harmony', () => {
    seedRandom(5);
    const shares = runCraft(STEPS, -100, makeEntity(heldFlame()));

    expect(shares.negative).toBeGreaterThan(0.385);
    expect(shares.negative).toBeLessThan(0.4);
    expect(shares.positive).toBeGreaterThan(0.125);
    expect(shares.positive).toBeLessThan(0.14);
    expect(shares.veryPositive).toBeGreaterThan(0.085);
    expect(shares.veryPositive).toBeLessThan(0.095);
    expect(1 - shares.neutral).toBeGreaterThan(0.69);
    expect(1 - shares.neutral).toBeLessThan(0.71);
  });

  it('rolls Balanced when the discordant roll misses', () => {
    const progress = makeProgress(0);
    progress.nextConditions = ['neutral', 'neutral', 'neutral'];
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.7);

    expect(getNextCondition(progress, makeEntity(heldFlame()))).toBe('neutral');
  });

  it('leans the plain roll no further than three in four at maximum harmony', () => {
    const entity = makeEntity(heldFlame());

    const progress = makeProgress(100);
    progress.nextConditions = ['neutral', 'neutral', 'neutral'];
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.74);
    expect(getNextCondition(progress, entity)).toBe('positive');

    vi.restoreAllMocks();
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.75);
    expect(getNextCondition(progress, entity)).toBe('negative');
  });

  it('turns an eighteenth of every condition into an extreme', () => {
    const entity = makeEntity(heldFlame());
    const progress = makeProgress(0);
    progress.nextConditions = ['neutral', 'neutral', 'neutral'];

    // The extreme roll only runs once the Balanced roll has been passed, so its
    // threshold is 18% rescaled against the 70% discordant share.
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.25)
      .mockReturnValueOnce(0.1);
    expect(getNextCondition(progress, entity)).toBe('veryPositive');

    vi.restoreAllMocks();
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.26)
      .mockReturnValueOnce(0.1);
    expect(getNextCondition(progress, entity)).toBe('positive');
  });

  it('picks the side of an escalation without consulting harmony', () => {
    const entity = makeEntity(heldFlame());
    const progress = makeProgress(100);
    progress.nextConditions = ['neutral', 'neutral', 'neutral'];

    // 0.6 would still read as the harmonious side under the 75/25 plain lean,
    // so a Corrupted here is the coin flip refusing to follow harmony.
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.6);
    expect(getNextCondition(progress, entity)).toBe('veryNegative');

    vi.restoreAllMocks();
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.1)
      .mockReturnValueOnce(0.49);
    expect(getNextCondition(progress, entity)).toBe('veryPositive');
  });

  it('seeds the opening condition window with the flame already burning', () => {
    seedRandom(6);

    const counts: Record<string, number> = { neutral: 0, other: 0 };
    for (let i = 0; i < 1000; i++) {
      const state = craftingReducer(
        undefined,
        initCrafting({
          player: { ...makeEntity([]), equipment: [flameOfDiscordance] },
          recipe: testRecipe,
          gameFlags: {},
        }),
      );

      for (const condition of state.progressState!.nextConditions) {
        counts[condition === 'neutral' ? 'neutral' : 'other']++;
      }
    }

    // The queue is filled after the flame's buff lands, so the three conditions
    // a craft opens on are discordant too. Seeded before it, the drift would
    // put this near 45%.
    const other = counts.other / (counts.neutral + counts.other);
    expect(other).toBeGreaterThan(0.67);
    expect(other).toBeLessThan(0.73);
  });

  it('states the rate the player will actually watch land', () => {
    const rendered = getCraftingBuffTooltipString(flameBuff).replace(/<[^>]*>/g, '');

    expect(rendered).toContain('Crafting conditions are Balanced only 30% of the time');
    // Harmony is not introduced anywhere near the realms this flame covers, and
    // the roll's internals are not the player's business either.
    expect(rendered).not.toContain('Harmony');
    expect(rendered).not.toContain('roll');
  });
});
