/** Regression test for issue #9893: preview must show the boost from bonusMaximumQuality. */
import { describe, expect, it } from 'vitest';
import { purityBuffMap } from '../data/items/flames/purityFlame';
import { getMaxQualityBoost, getMaxQualityTier, getMaxStepsBoost } from './craftingUtils';
import type { CraftingEntity } from '../types/entity';
import type { CraftingStatsMap } from '../types/stat';

const makeMinimalSublimeItem = () =>
  ({
    kind: 'material' as const,
    name: 'x',
    description: 'x',
    icon: 'x',
    stacks: 1,
    rarity: 'mundane' as const,
    realm: 'lifeFlourishing' as const,
  }) as unknown as Parameters<typeof getMaxQualityTier>[0]['sublimeItem'];

const makeCraftingStats = (partial: Partial<CraftingStatsMap> = {}): CraftingStatsMap => ({
  maxpool: 100,
  pool: 50,
  maxtoxicity: 100,
  toxicity: 0,
  resistance: 0,
  itemEffectiveness: 0,
  control: 10,
  intensity: 10,
  critchance: 0,
  critmultiplier: 100,
  overcrit: 0,
  overcritCapBonus: 0,
  pillsPerRound: 0,
  pillReplication: 0,
  production: 0,
  refinementCritChance: 0,
  cauldronBoost: 0,
  flameBoost: 0,
  extraFlameSlots: 0,
  qiCostReduction: 0,
  qiCostPenalty: 0,
  stabilityCostReduction: 0,
  stabilityCostPenalty: 0,
  successChanceBonus: 0,
  poolCostFlat: 0,
  completionBoost: 0,
  perfectionBoost: 0,
  stabilityBoost: 0,
  qiBoost: 0,
  ...partial,
});

const makeCraftingEntity = (partial: Partial<CraftingEntity> = {}): CraftingEntity => ({
  realm: 'lifeFlourishing',
  image: '',
  stats: makeCraftingStats(),
  skillBonus: 0,
  craftSkill: 1,
  equipment: [],
  techniques: [],
  buffs: [],
  messages: [],
  animations: [],
  ...partial,
});

describe('getMaxQualityTier honours equipped flame #9893', () => {
  it('returns the unscaled ceiling when no boost is supplied', () => {
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: makeMinimalSublimeItem() },
        'lifeFlourishing',
      ),
    ).toBe(12);
  });

  it('adds the boost to the ceiling exactly when supplied', () => {
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: makeMinimalSublimeItem() },
        'lifeFlourishing',
        1,
      ),
    ).toBe(13);
  });

  it('stacks upgrades additively (upgraded Purifying Flame carries +2)', () => {
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: makeMinimalSublimeItem() },
        'lifeFlourishing',
        2,
      ),
    ).toBe(14);
  });

  it('reads the boost from the held flame via getMaxStepsBoost', async () => {
    const entity = makeCraftingEntity({ buffs: [purityBuffMap.lifeFlourishing] });
    const boost = getMaxStepsBoost(entity);
    expect(boost).toBe(2);
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: makeMinimalSublimeItem() },
        'lifeFlourishing',
        boost,
      ),
    ).toBe(14);
  });

  it('adds the reach-the-cap bonusQuality star on top of the lifted cap', () => {
    const entity = makeCraftingEntity({ buffs: [purityBuffMap.lifeFlourishing] });
    expect(getMaxQualityBoost(entity)).toBe(3);
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: makeMinimalSublimeItem() },
        'lifeFlourishing',
        getMaxQualityBoost(entity),
      ),
    ).toBe(15);
  });

  it('omits the bonus star for a tier that only lifts the cap', () => {
    const entity = makeCraftingEntity({ buffs: [purityBuffMap.coreFormation] });
    expect(getMaxQualityBoost(entity)).toBe(getMaxStepsBoost(entity));
  });

  it('returns 0 boost when no buff carries bonusMaximumQuality', () => {
    const entity = makeCraftingEntity({ buffs: [] });
    expect(getMaxStepsBoost(entity)).toBe(0);
  });
});
