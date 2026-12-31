import type { BreakthroughState } from '../types/breakthrough';
import type { CraftingEntity, PlayerEntity } from '../types/entity';
import type { FlameItem, Item, ItemDesc } from '../types/item';
import type { CharactersState } from '../types/reduxState';
import { defaultProgressState, defaultRecipeStats } from '../store/slices/crafting/statics';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { getActualStat } from './craftingUtils';
import { flameEquipment, getEquippedFlames } from './equippedFlames';
import { getFullItem } from './getFullItem';

export function getFlameSlots(entity: CraftingEntity) {
  const bonus = getActualStat(
    'extraFlameSlots',
    entity,
    'neutral',
    defaultRecipeStats.conditionType,
    defaultProgressState,
    defaultRecipeStats,
  );
  return Math.max(1, 1 + Math.floor(bonus));
}

export function playerFlameSlots(
  player: PlayerEntity,
  breakthrough: BreakthroughState = { previous: {} },
  characters?: CharactersState,
) {
  return getFlameSlots(createPlayerCraftingEntity(player, breakthrough, characters));
}

export function flameFamily(item: Item): string {
  return item.upgradedFrom ? flameFamily(item.upgradedFrom) : item.name;
}

export function findFlameSlot(
  flames: ItemDesc[],
  item: FlameItem,
  capacity: number,
  requestedIndex?: number,
  capacityWithItem?: () => number,
) {
  const family = flameFamily(item);
  const existing = flames.findIndex((desc) => flameFamily(getFullItem(desc)) === family);
  if (existing >= 0) return existing;
  if (flames.length < capacity) return Math.min(requestedIndex ?? flames.length, flames.length);
  // A flame can supply its own slot, including through an enchantment or a stat boost.
  if (
    capacityWithItem ? capacityWithItem() > flames.length : (item.stats.extraFlameSlots ?? 0) > 0
  ) {
    return flames.length;
  }
  if (requestedIndex !== undefined) return requestedIndex;
  const ordinary = flames.findIndex((desc) => {
    const equipped = getFullItem(desc);
    return equipped.kind === 'flame' && !equipped.stats.extraFlameSlots;
  });
  return Math.max(0, ordinary);
}

export function fitFlames(
  player: PlayerEntity,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) {
  const flames = getEquippedFlames(player);
  const removed: ItemDesc[] = [];
  while (
    flames.length > 1 &&
    flames.length >
      playerFlameSlots({ ...player, ...flameEquipment(flames) }, breakthrough, characters)
  ) {
    removed.push(...flames.splice(-1));
  }
  return { equipment: flameEquipment(flames), removed };
}
