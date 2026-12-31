import { PlayerEntity } from '../types/entity';
import { MountEnchantment } from '../types/item';
import { getFullItem } from './getFullItem';

/**
 * Gets the exploration bonus from the player's equipped mount.
 * This is an additive bonus - if the mount has explorationBonus: 1,
 * then 1 exploration counts as 2 (base 1 + bonus 1).
 */
export const getExplorationBonus = (player: PlayerEntity): number => {
  let bonus = 0;

  if (player.mount) {
    const mount = getFullItem(player.mount);
    if (mount.kind === 'mount') {
      if (mount.explorationBonus) {
        bonus += mount.explorationBonus;
      }

      if (mount.enchantment) {
        const ench = mount.enchantment as MountEnchantment;
        if (ench.explorationBonus) {
          bonus += ench.explorationBonus;
        }
      }
    }
  }

  return bonus;
};

/**
 * Gets the total exploration amount (base 1 + any bonuses).
 * Use this when dispatching markExploration.
 */
export const getExplorationAmount = (player: PlayerEntity): number => {
  return 1 + getExplorationBonus(player);
};
