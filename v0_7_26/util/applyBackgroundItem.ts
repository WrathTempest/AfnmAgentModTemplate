import type { Item } from '../types/item';
import type { PlayerEntity } from '../types/entity';
import { getItemKey } from './itemMatching';

/**
 * Outcome of routing a single background-granted item through the new-game
 * auto-equip step that `NewGameScreen.launchGame` runs for every
 * `Background.items` entry.
 *
 * - `equipped: true` means the helper placed the item into a player slot
 *   (clothing, artefact, talisman, cauldron, mount). The caller should NOT
 *   push the item into inventory.
 * - `equipped: false` means the item has no player slot. The caller should
 *   push the item into inventory and append `inventoryKey` to the
 *   favourite-items list so it shows up starred in the spatial ring.
 */
export interface BackgroundItemApplication {
  equipped: boolean;
  inventoryKey?: string;
}

/**
 * Mirrors the auto-equip branches in `NewGameScreen.launchGame`. Routes a
 * background-granted item to the matching player slot when one exists,
 * otherwise returns `equipped: false` with the item key the caller should
 * track for the favourite-items list.
 *
 * Callers are responsible for the surrounding bookkeeping (hidden-potential
 * flag, accumulation into bgItems / bgFavoriteItemKeys, etc.). This helper
 * only decides "where does this item go" for a single item.
 */
export function applyBackgroundItem(player: PlayerEntity, item: Item): BackgroundItemApplication {
  if (item.kind === 'clothing') {
    if (player.clothing) return { equipped: false, inventoryKey: getItemKey(item) };
    player.clothing = { name: item.name };
  } else if (item.kind === 'artefact') {
    if (player.artefacts.length >= Math.max(1, player.socialStats.artefactslots)) {
      return { equipped: false, inventoryKey: getItemKey(item) };
    }
    player.artefacts.push({ name: item.name });
  } else if (item.kind === 'talisman') {
    if (player.talismans.length >= Math.max(1, player.socialStats.talismanslots)) {
      return { equipped: false, inventoryKey: getItemKey(item) };
    }
    player.talismans.push({ name: item.name });
  } else if (item.kind === 'cauldron') {
    if (player.cauldron) return { equipped: false, inventoryKey: getItemKey(item) };
    player.cauldron = { name: item.name };
  } else if (item.kind === 'mount') {
    if (player.mount) return { equipped: false, inventoryKey: getItemKey(item) };
    player.mount = { name: item.name };
  } else {
    return { equipped: false, inventoryKey: getItemKey(item) };
  }
  return { equipped: true };
}
