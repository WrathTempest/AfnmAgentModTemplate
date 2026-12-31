import { PlayerEntity } from '../types/entity';

export const getTotalStances = (player: PlayerEntity): number => {
  return 2 + Math.floor((player.socialStats.battlesense ?? 0) / 10);
};
