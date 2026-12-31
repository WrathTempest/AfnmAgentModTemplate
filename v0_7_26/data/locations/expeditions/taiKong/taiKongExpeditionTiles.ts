import { ExpeditionTiles } from '../../../../types/expedition';
import { taiKongBoonBaneTiles } from './taiKongBoonBaneTiles';
import { taiKongBuffTiles } from './taiKongBuffTiles';
import { taiKongCombatTiles } from './taiKongCombatTiles';
import { taiKongDebuffTiles } from './taiKongDebuffTiles';
import { taiKongPuzzleTiles } from './taiKongPuzzleTiles';
import { taiKongTweakedTiles } from './taiKongRestBossExtractTiles';
import { taiKongTreasureTiles } from './taiKongTreasureTiles';

export const taiKongExpeditionTiles: ExpeditionTiles[] = [
  ...taiKongTreasureTiles,
  ...taiKongTweakedTiles,
  ...taiKongDebuffTiles,
  ...taiKongCombatTiles,
  ...taiKongBoonBaneTiles,
  ...taiKongBuffTiles,
  ...taiKongPuzzleTiles,
];
