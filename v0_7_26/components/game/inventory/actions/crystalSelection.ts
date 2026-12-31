import Prando from 'prando';
import { itemMap } from '../../../../data/items/items';
import { manuals } from '../../../../data/manuals/manuals';
import { techniqueMap } from '../../../../data/techniques/techniques';
import type { TechniqueCrystalItem } from '../../../../types/item';
import { realms, realmScaling } from '../../../../types/realm';
import type { InventoryItemState } from '../../../../types/reduxState';
import type { Technique } from '../../../../types/technique';
import { getFullItem } from '../../../../util/getFullItem';
import { getItemKey } from '../../../../util/itemMatching';

const realmOrder = (item: TechniqueCrystalItem) =>
  item.realm === 'any' ? realms.length : realms.indexOf(item.realm);

export function ringCrystals(items: InventoryItemState[]) {
  return items
    .filter(({ name, stacks }) => {
      const item = itemMap[name];
      return stacks > 0 && item?.kind === 'technique' && item.subKind === 'crystal';
    })
    .map(getFullItem)
    .filter(
      (item): item is TechniqueCrystalItem =>
        item.kind === 'technique' && item.subKind === 'crystal',
    )
    .sort((a, b) => realmOrder(a) - realmOrder(b));
}

export function selectedCrystals(
  crystals: TechniqueCrystalItem[],
  quantities: Map<string, number>,
) {
  return crystals.flatMap((item) => {
    const stacks = Math.min(item.stacks, quantities.get(getItemKey(item)) ?? 0);
    return stacks > 0 ? [{ ...item, stacks }] : [];
  });
}

export function crystalDustConversion(
  selection: TechniqueCrystalItem[],
  lockedKeys: string[] = [],
) {
  const spent = selection.filter((item) => !lockedKeys.includes(getItemKey(item)));
  const dust = spent.reduce(
    (sum, item) => sum + item.stacks * Math.ceil(1.5 * realmScaling[item.realm]),
    0,
  );
  return { spent, dust };
}

// Lower realms go first. Each higher pool includes the lower realms as fallbacks,
// so the preview can count unique draws without rolling the player's rewards.
export function techniqueDraws(
  selection: TechniqueCrystalItem[],
  known: readonly { name: string }[],
  roll = false,
) {
  const seen = new Set(known.map(({ name }) => name));
  const learned: Technique[] = [];
  const spent: TechniqueCrystalItem[] = [];
  const rng = roll ? new Prando() : undefined;
  const manualNames = new Set<string>();
  if (roll) {
    for (const manual of manuals) {
      if (selection.length === 1 && manual.realm !== selection[0].realm) continue;
      for (const stance of manual.style.stances) {
        for (const name of stance.stance) manualNames.add(name);
      }
    }
  }

  for (const item of selection) {
    const before = learned.length;
    for (const names of [item.techniques, item.fallbackTechniques]) {
      const available = [...new Set(names)].filter((name) => techniqueMap[name] && !seen.has(name));
      for (const pool of [
        available.filter((name) => !manualNames.has(name)),
        available.filter((name) => manualNames.has(name)),
      ]) {
        while (pool.length && learned.length - before < item.stacks) {
          const index = rng ? rng.nextInt(0, pool.length - 1) : 0;
          const [name] = pool.splice(index, 1);
          seen.add(name);
          learned.push(techniqueMap[name]);
        }
      }
      if (learned.length - before === item.stacks) break;
    }
    const stacks = learned.length - before;
    if (stacks) spent.push({ ...item, stacks });
  }
  return { learned, spent };
}
