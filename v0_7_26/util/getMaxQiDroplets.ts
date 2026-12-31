import { realms } from '../types';
import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { CondensationArtEnchantment } from '../types/item';
import { getFullItem } from './getFullItem';
import { getPillarCreationStats } from './getPillarCreationStats';

export const getMaxQiDroplets = (
  player: Pick<PlayerEntity, 'realm'> &
    Partial<Pick<PlayerEntity, 'clothing' | 'mount' | 'cauldron' | 'talismans' | 'artefacts'>>,
  breakthrough: BreakthroughState,
  pillarMaxDroplets?: number,
): number => {
  if (!breakthrough.qiCondensation?.vessel) {
    return 0;
  }

  let max = 0;

  const art = breakthrough.qiCondensation?.art
    ? getFullItem(breakthrough.qiCondensation.art)
    : undefined;
  if (art && art.kind === 'condensation_art') {
    max += art.maxDroplets;

    if (art.enchantment) {
      const ench = art.enchantment as CondensationArtEnchantment;
      max += ench.maxDroplets ?? 0;
    }
  }

  const equipment = [
    player.clothing,
    ...(player.talismans ?? []),
    ...(player.artefacts ?? []),
    player.mount,
    player.cauldron,
  ];
  for (const itemDesc of equipment) {
    if (!itemDesc) {
      continue;
    }
    max += getFullItem(itemDesc)?.maxDroplets ?? 0;
  }

  if (realms.indexOf(player.realm) > realms.indexOf('pillarCreation')) {
    max += pillarMaxDroplets ?? getPillarCreationStats(breakthrough).maxDroplets ?? 0;
  }

  return max;
};
