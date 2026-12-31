import { TileMonsters } from '../../types/expedition';
import { taiKongExpeditionName } from '../locations/locationNames';
import { taiKongMonsters } from '../monsters/expedition/taiKongMonsters/taiKongMonsters';

export const tileMonsterMap: Record<string, TileMonsters> = {
  [taiKongExpeditionName]: taiKongMonsters,
};
