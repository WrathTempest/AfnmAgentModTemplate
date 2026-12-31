import { itemMap } from '../data/items/items';
import { ConsumablePillItem } from '../types/item';
import { PlayerEntity } from '../types/entity';

export const getConsumedStatPills = (player: PlayerEntity): ConsumablePillItem[] => {
  if (!player.consumedStatPills) {
    return [];
  }

  const output: ConsumablePillItem[] = [];
  for (const name of player.consumedStatPills) {
    const item = itemMap[name];
    if (item && item.kind === 'pill' && item.pillKind === 'consumable' && item.rawStats) {
      output.push(item as ConsumablePillItem);
    }
  }
  return output;
};
