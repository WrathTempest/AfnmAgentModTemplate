import type { RootState } from '../../..';
import type { SchoolBiasedDropStep, SchoolBiasedDropTable } from '../../../../types/event';
import type { ItemDesc } from '../../../../types/item';
import { techniqueElements } from '../../../../types/element';
import { chooseWithCombatBias } from '../../../../util/combatUsageBias';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { getFullItem } from '../../../../util/getFullItem';
import { getItemKey } from '../../../../util/itemMatching';
import { handleAddMultipleItem } from './handleAddMultipleItem';

export const handleSchoolBiasedDrop = (
  state: RootState,
  step: SchoolBiasedDropStep,
  flags: Record<string, number>,
): boolean => {
  const count = Math.floor(evalExpWithCatch(step.count, flags, 1));
  if (!Number.isSafeInteger(count) || count <= 0) return true;
  const ownedItems = new Set(
    [...state.inventory.items, ...(state.inventory.storage ?? [])].map((item) => item.name),
  );
  const table: SchoolBiasedDropTable = {};
  for (const school of techniqueElements) {
    table[school] = (step.table[school] ?? []).flatMap(({ item, amount }) => {
      const quantity = Math.floor(evalExpWithCatch(amount, flags, 1));
      const alreadyOwnedTrophy = ownedItems.has(item.name) && getFullItem(item).kind === 'trophy';
      return Number.isSafeInteger(quantity) && quantity > 0 && !alreadyOwnedTrophy
        ? [{ item, amount: String(quantity) }]
        : [];
    });
  }
  const drops = new Map<string, { item: ItemDesc; amount: number }>();
  for (let draw = 0; draw < count; draw++) {
    const schools = techniqueElements.filter((school) => table[school]?.length);
    const school = chooseWithCombatBias(
      schools,
      (candidate) => state.gameData.combatUsageBias?.schools[candidate] ?? 0,
      Math.random,
      0.05,
    );
    if (!school) break;
    const selected = chooseWithCombatBias(table[school] ?? [], () => 0);
    if (!selected) break;
    const amount = Number(selected.amount);
    const key = JSON.stringify([getItemKey(selected.item), selected.item.dropAttunements]);
    const drop = drops.get(key) ?? { item: selected.item, amount: 0 };
    drop.amount += amount;
    drops.set(key, drop);
    if (getFullItem(selected.item).kind === 'trophy') {
      for (const candidate of techniqueElements) {
        table[candidate] = table[candidate]?.filter(({ item }) => item.name !== selected.item.name);
      }
    }
  }
  return handleAddMultipleItem(
    state,
    {
      kind: 'addMultipleItem',
      items: [...drops.values()].map(({ item, amount }) => ({ item, amount: String(amount) })),
    },
    flags,
  );
};
