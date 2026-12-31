import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import { oreExtractorMapS } from '../data/items/oreExtractor/oreExtractors';
import { speedHarvestersS } from '../data/items/device/speedHarvester';
import { zhiwuLeaf } from '../data/items/mount/zhiwuLeaf';
import type { InventoryItemState } from '../types/reduxState';
import { getItemKey } from './itemMatching';
import { migrateFormlessItems } from './migrateFormlessItems';
import { migrateVersion } from './versionMigrator';
import {
  filterEffectiveHarmonies,
  resolveDropHarmonyAugment,
  resolveItemHarmony,
  rollDropHarmony,
} from './harmonyAugment';

describe('Formless Way for identical harmony results', () => {
  it('uses Formless Way for manual, instant and dropped items, including explicit grants', () => {
    for (const item of [oreExtractorMapS.coreFormation, speedHarvestersS.coreFormation]) {
      expect(resolveItemHarmony(item, 'alchemical')).toBe('formless');
      expect(filterEffectiveHarmonies(item, ['alchemical', 'formless'])).toEqual(['formless']);
      expect(rollDropHarmony({ ...item, dropHarmonies: ['alchemical'] })).toBe('formless');
      expect(resolveDropHarmonyAugment({ name: item.name, dropQuality: 4 })).toEqual({
        type: 'formless',
        quality: 4,
      });
      expect(
        resolveDropHarmonyAugment({
          name: item.name,
          harmonyAugment: { type: 'alchemical', quality: 7 },
        }),
      ).toEqual({ type: 'formless', quality: 7 });
    }
    expect(resolveItemHarmony(zhiwuLeaf, 'alchemical')).toBe('alchemical');
  });

  it('repairs inventory, storage and pending rewards while preserving favourites and quality', async () => {
    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.version.version = '0.7.20';
    const item: InventoryItemState = {
      name: oreExtractorMapS.coreFormation.name,
      stacks: 2,
      harmonyAugment: { type: 'alchemical', quality: 4 },
      hiddenPotential: 3,
    };
    state.inventory.items = [
      item,
      { ...item, stacks: 5, harmonyAugment: { type: 'forge', quality: 4 } },
    ];
    state.inventory.storage = [structuredClone(item)];
    state.inventory.favoritedItems = [getItemKey(item)];
    state.inventory.favoritedSellItems = [getItemKey(item)];
    state.crafting.craftResult = { state: 'sublime', item: structuredClone(item), refund: [] };
    const saved = structuredClone(state);
    expect(migrateFormlessItems(state)).toBe(true);
    expect(item.harmonyAugment).toEqual({ type: 'formless', quality: 4 });
    expect(item.hiddenPotential).toBe(3);
    expect(state.inventory.storage[0].harmonyAugment).toEqual(item.harmonyAugment);
    expect(state.inventory.favoritedItems).toEqual([getItemKey(item)]);
    expect(state.inventory.favoritedSellItems).toEqual([getItemKey(item)]);
    expect(state.crafting.craftResult.item?.harmonyAugment).toEqual(item.harmonyAugment);
    expect(migrateFormlessItems(state)).toBe(false);
    const migrated = await migrateVersion(saved, '0.7.20');
    expect(migrated?.inventory.items.filter((entry) => entry.name === item.name)).toEqual([
      { ...item, stacks: 7 },
    ]);
  });
});
