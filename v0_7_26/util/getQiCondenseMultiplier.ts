import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { CondensationArtEnchantment } from '../types/item';
import { getFullItem } from './getFullItem';

export const getQiCondenseMultiplier = (
  player: PlayerEntity,
  breakthrough: BreakthroughState,
): number => {
  let efficiency = player.socialStats.condenseEfficiency ?? 0;

  const art = breakthrough.qiCondensation?.art
    ? getFullItem(breakthrough.qiCondensation.art)
    : undefined;
  if (art && art.kind === 'condensation_art') {
    if (art.enchantment) {
      const ench = art.enchantment as CondensationArtEnchantment;
      efficiency += ench.condenseEfficiency ?? 0;
    }
  }

  return 1 + efficiency / 100;
};
