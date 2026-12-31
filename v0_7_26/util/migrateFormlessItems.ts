import type { RootState } from '../store';
import { itemMap } from '../data/items/items';
import { allHarmoniesHaveSameEffect } from './harmonyAugment';
import { getItemKey } from './itemMatching';

/** Repair saved descriptors wherever they occur, including installed devices,
 * pending rewards and crafting results. Quality and potential stay unchanged. */
export const migrateFormlessItems = (state: RootState): boolean => {
  const inventory = state.inventory;
  const oldKeys = new Map(
    [...(inventory?.items ?? []), ...(inventory?.storage ?? [])].map((item) => [
      item,
      getItemKey(item),
    ]),
  );
  const eligible = new Map<string, boolean>();
  const seen = new Set<object>();
  let changed = false;
  const walk = (value: unknown) => {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    if (
      'name' in value &&
      typeof value.name === 'string' &&
      'harmonyAugment' in value &&
      value.harmonyAugment &&
      typeof value.harmonyAugment === 'object' &&
      'type' in value.harmonyAugment &&
      value.harmonyAugment.type !== 'formless'
    ) {
      let useFormless = eligible.get(value.name);
      if (useFormless === undefined) {
        const template = itemMap[value.name];
        useFormless = !!template && allHarmoniesHaveSameEffect(template);
        eligible.set(value.name, useFormless);
      }
      if (useFormless) {
        value.harmonyAugment.type = 'formless';
        changed = true;
      }
    }
    for (const child of Object.values(value)) walk(child);
  };
  walk(state);

  if (changed && inventory) {
    const replacements = new Map([...oldKeys].map(([item, oldKey]) => [oldKey, getItemKey(item)]));
    const remap = (keys: string[]) => [...new Set(keys.map((key) => replacements.get(key) ?? key))];
    if (inventory.favoritedItems) inventory.favoritedItems = remap(inventory.favoritedItems);
    if (inventory.favoritedSellItems) {
      inventory.favoritedSellItems = remap(inventory.favoritedSellItems);
    }
  }
  return changed;
};
