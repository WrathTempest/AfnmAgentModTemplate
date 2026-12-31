import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { CondensationArtEnchantment, MountEnchantment } from '../types/item';
import { formatNumber } from './formatNumber';
import { getFullItem } from './getFullItem';

export const getMoveSpeed = (player: PlayerEntity, breakthrough: BreakthroughState): number => {
  let moveSpeed = 0;

  if (player.monthBuffs) {
    for (const buff of player.monthBuffs) {
      if (buff.speed) {
        moveSpeed +=
          buff.speed *
          (buff.speedScalesWithRoomEffectiveness
            ? 1 + (buff.additionalVariables?.roomEffectiveness ?? 0) / 100
            : 1);
      }
    }
  }

  if (player.mount) {
    const mount = getFullItem(player.mount);
    if (mount.kind === 'mount') {
      moveSpeed += mount.speed;

      if (mount.enchantment) {
        const ench = mount.enchantment as MountEnchantment;
        if (ench.speed) {
          moveSpeed += ench.speed;
        }
      }
    }
  } else {
    moveSpeed -= 200;
  }

  if (breakthrough.qiCondensation?.art?.enchantment) {
    const item = getFullItem(breakthrough.qiCondensation?.art);
    const ench = item.enchantment as CondensationArtEnchantment;
    if (ench?.speed) {
      moveSpeed += ench.speed;
    }
  }

  return moveSpeed;
};

export const getMoveSpeedMultiplier = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): number => {
  const moveSpeed = getMoveSpeed(player, breakthrough);
  return Math.pow(0.8, moveSpeed / 200);
};

export const getReadableMoveSpeed = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): string => {
  const multiplier = getMoveSpeedMultiplier(player, breakthrough);
  const absoluteMultiplier = Math.floor((1 / multiplier) * 100) - 100;

  if (absoluteMultiplier < 0) {
    return '' + formatNumber(absoluteMultiplier);
  }

  return '+' + formatNumber(absoluteMultiplier);
};
