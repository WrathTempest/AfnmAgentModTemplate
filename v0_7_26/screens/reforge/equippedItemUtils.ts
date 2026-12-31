import { getEquippedFlames } from '../../util/equippedFlames';
import type { PlayerEntity } from '../../types';
import type { Item, ItemDesc } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';
import type { AdditionalPickerItem } from '../../components/game/ItemPicker';

/**
 * Iterates all player equipment slots and collects items that match the predicate,
 * attaching the given onSelect callback to each.
 */
export function collectEquippedItems(
  player: PlayerEntity,
  predicate: (item: Item) => boolean,
  onSelect: (item: Item) => void,
): AdditionalPickerItem[] {
  const result: AdditionalPickerItem[] = [];

  const tryAdd = (slotRef: ItemDesc | undefined | null) => {
    if (!slotRef) return;
    const item = getFullItem(slotRef);
    if (predicate(item)) {
      result.push({ item, onClick: () => onSelect(item) });
    }
  };

  tryAdd(player.clothing);
  player.artefacts.forEach((a) => tryAdd(a));
  player.talismans.forEach((t) => tryAdd(t));
  tryAdd(player.cauldron);
  getEquippedFlames(player).forEach(tryAdd);
  tryAdd(player.mount);

  return result;
}
