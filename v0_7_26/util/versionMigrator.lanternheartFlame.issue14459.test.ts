import { describe, expect, it } from 'vitest';
import { lanternheartFlameVI } from '../data/items/flames/lanternheartFlame';
import { rootReducer } from '../store';
import { getItemKey } from './itemMatching';
import { migrateVersion } from './versionMigrator';

const makeSavedState = () => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.version.version = '0.7.21';
  const tierNineFlame = {
    name: 'Lanternheart Flame (IX)',
    stacks: 1,
    hiddenPotential: 4,
  };
  state.inventory.items.push(tierNineFlame);
  state.inventory.favoritedItems = [getItemKey(tierNineFlame)];
  state.inventory.favoritedSellItems = [getItemKey(tierNineFlame)];
  state.inventory.storage.push({ name: 'Lanternheart Flame (VII)', stacks: 1 });
  state.player.player.flame = { name: 'Lanternheart Flame (X)' };
  state.crafting.player = {
    realm: 'lifeFlourishing',
    image: '',
    stats: {
      maxpool: 0,
      pool: 0,
      maxtoxicity: 0,
      toxicity: 0,
      resistance: 0,
      itemEffectiveness: 0,
      control: 0,
      intensity: 0,
      critchance: 0,
      critmultiplier: 0,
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
    },
    skillBonus: 0,
    craftSkill: 0,
    equipment: [{ ...lanternheartFlameVI, name: 'Lanternheart Flame (VIII)' }],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  };
  state.inventory.items.push({ name: lanternheartFlameVI.name, stacks: 1 });
  state.inventory.items.push({ name: 'Unrelated Flame (IX)', stacks: 1 });
  return state;
};

describe('Lanternheart Flame save migration (#14459)', () => {
  it('downgrades unsupported tiers to the highest available tier everywhere in saved state', async () => {
    const migrated = await migrateVersion(makeSavedState(), '0.7.21');

    expect(migrated?.inventory.items).toContainEqual(
      expect.objectContaining({
        name: lanternheartFlameVI.name,
        stacks: 1,
        hiddenPotential: 4,
      }),
    );
    expect(migrated?.inventory.items).toContainEqual({ name: lanternheartFlameVI.name, stacks: 1 });
    expect(migrated?.inventory.items).toContainEqual({ name: 'Unrelated Flame (IX)', stacks: 1 });
    expect(migrated?.inventory.storage[0]?.name).toBe(lanternheartFlameVI.name);
    expect(migrated?.player.player.flame?.name).toBe(lanternheartFlameVI.name);
    expect(migrated?.crafting.player?.equipment[0]?.name).toBe(lanternheartFlameVI.name);
    const migratedTierNineFlame = migrated?.inventory.items.find(
      (item) => item.name === lanternheartFlameVI.name && item.hiddenPotential === 4,
    );
    if (!migratedTierNineFlame) throw new Error('Expected the tier IX flame to be migrated');
    expect(migrated?.inventory.favoritedItems).toContain(getItemKey(migratedTierNineFlame));
    expect(migrated?.inventory.favoritedSellItems).toContain(getItemKey(migratedTierNineFlame));
  });
});
