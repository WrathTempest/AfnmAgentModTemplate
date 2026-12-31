import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { ClothingEnchantment, CondensationArtEnchantment, MountEnchantment } from '../types/item';
import { realmScaling } from '../types/realm';
import { getPhysicalStatValue } from './physicalStatScaling';
import { getDestinies } from './getDestinies';
import { getFullItem } from './getFullItem';

export const getQiAbsorption = (
  player: PlayerEntity,
  breakthrough: BreakthroughState | undefined,
) => {
  let val =
    getPhysicalStatValue(
      'qiAbsorption',
      player.physicalStats,
      breakthrough?.bodyForging?.forging?.forgedStats,
    ) *
      realmScaling[player.realm] -
    100;

  if (player.mount) {
    const mount = getFullItem(player.mount);
    if (mount.kind === 'mount') {
      if (mount.qiAbsorption) {
        val += mount.qiAbsorption;
      }

      if (mount.enchantment) {
        const ench = mount.enchantment as MountEnchantment;
        if (ench.qiAbsorption) {
          val += ench.qiAbsorption;
        }
      }
    }
  }

  if (player.clothing) {
    const clothing = getFullItem(player.clothing);
    if (clothing.kind === 'clothing') {
      if (clothing.qiAbsorption) {
        val += clothing.qiAbsorption;
      }

      if (clothing.enchantment) {
        const ench = clothing.enchantment as ClothingEnchantment;
        if (ench.qiAbsorption) {
          val += ench.qiAbsorption;
        }
      }
    }
  }

  if (breakthrough?.qiCondensation?.art?.enchantment) {
    const item = getFullItem(breakthrough.qiCondensation?.art);
    const ench = item.enchantment as CondensationArtEnchantment;
    if (ench?.qiAbsorption) {
      val += ench.qiAbsorption;
    }
  }

  for (const destiny of getDestinies(player)) {
    if (destiny?.qiAbsorption) {
      val += destiny.qiAbsorption;
    }
  }

  return val;
};

export const getQiAbsorptionMultiplier = (
  player: PlayerEntity,
  breakthrough: BreakthroughState | undefined,
) => {
  const scaled = getQiAbsorption(player, breakthrough) / 100;
  return 1 + 0.05 * scaled;
};
