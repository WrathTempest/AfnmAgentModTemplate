import { ExpeditionTiles } from '../../../types/expedition';
import { taiKongExpeditionName } from '../locationNames';
import { taiKongExpeditionTiles } from './taiKong/taiKongExpeditionTiles';
import { universalExpeditionTiles } from './universalTiles';

export const tilesByExpeditionMap: Record<string, ExpeditionTiles[]> = {
  [taiKongExpeditionName]: [...universalExpeditionTiles, ...taiKongExpeditionTiles],
};
