import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import {
  ClothingEnchantment,
  CondensationArtEnchantment,
  MountEnchantment,
  MountItem,
} from '../types/item';
import { getPhysicalStatValue } from './physicalStatScaling';
import { getDestinies } from './getDestinies';
import { getFullItem } from './getFullItem';

export const getMasteryPoints = (player: PlayerEntity, breakthrough: BreakthroughState): number => {
  let points = getPhysicalStatValue(
    'masteryPoints',
    player.physicalStats,
    breakthrough.bodyForging?.forging?.forgedStats,
  );

  if (player.monthBuffs) {
    for (const buff of player.monthBuffs) {
      if (buff.masteryPoints) {
        points += buff.masteryPoints;
      }
    }
  }

  if (player.mount) {
    const mount = getFullItem(player.mount) as MountItem;

    if (mount.masteryPoints) {
      points += mount.masteryPoints;
    }

    const ench = mount.enchantment as MountEnchantment;
    if (ench?.masteryPoints) {
      points += ench.masteryPoints;
    }
  }

  if (player.clothing) {
    const clothing = getFullItem(player.clothing);
    if (clothing.kind === 'clothing') {
      if (clothing.masteryPoints) {
        points += clothing.masteryPoints;
      }

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench?.masteryPoints) {
          points += ench.masteryPoints;
        }
      }
    }
  }

  if (breakthrough.qiCondensation?.art?.enchantment) {
    const item = getFullItem(breakthrough.qiCondensation?.art);
    const ench = item.enchantment as CondensationArtEnchantment;
    if (ench?.masteryPoints) {
      points += ench.masteryPoints;
    }
  }

  for (const destiny of getDestinies(player)) {
    if (destiny?.masteryPoints) {
      points += destiny.masteryPoints;
    }
  }

  return points;
};
