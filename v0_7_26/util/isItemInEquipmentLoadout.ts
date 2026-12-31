import { getEquippedFlames } from './equippedFlames';
import { ItemDesc, StoredEquipmentLoadout } from '../types';
import { itemsMatch } from './itemMatching';

export function isItemInEquipmentLoadout(
  item: ItemDesc,
  loadouts: StoredEquipmentLoadout[] | undefined,
): boolean {
  if (!loadouts) return false;

  for (const loadout of loadouts) {
    if (itemsMatch(loadout.equipment.clothing, item)) return true;
    if (loadout.equipment.talismans.some((t) => itemsMatch(t, item))) return true;
    if (loadout.equipment.artefacts.some((a) => itemsMatch(a, item))) return true;
    if (itemsMatch(loadout.equipment.mount, item)) return true;
    if (itemsMatch(loadout.equipment.cauldron, item)) return true;
    if (getEquippedFlames(loadout.equipment).some((flame) => itemsMatch(flame, item))) return true;
  }

  return false;
}

export function getItemMinStacks(
  item: ItemDesc,
  loadouts: StoredEquipmentLoadout[] | undefined,
): number {
  return isItemInEquipmentLoadout(item, loadouts) ? 1 : 0;
}
