import { PlayerEntity } from '../types/entity';
import { BreakthroughState } from '../types/breakthrough';
import { getDestinies } from './getDestinies';

export const getLifeSpan = (player: PlayerEntity, _breakthrough: BreakthroughState) => {
  let lifespan = player.socialStats.lifespan;

  for (const destiny of getDestinies(player)) {
    if (destiny?.lifespan) {
      lifespan += destiny.lifespan;
    }
  }

  return lifespan;
};
