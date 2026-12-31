import { fangToken } from './fangToken';
import { firmamentLull } from './firmamentLull';
import { flameToken } from './flameToken';
import { formationToken } from './formationToken';
import { researchGlyphItemList } from './researchGlyphs';
import { serpentToken } from './serpentToken';
import { shenTianAccessToken } from './shenTianAccessToken';
import { twistedRemnant } from './twistedRemnant';
import { uncutYuMaiShards } from './uncutYuMaiShard';
import { treasureSlips } from './treasureSlips';
import { taiKongExpeditionToken } from './taiKongExpeditionToken';

export const tokens = [
  firmamentLull,
  fangToken,
  flameToken,
  formationToken,
  taiKongExpeditionToken,
  serpentToken,
  shenTianAccessToken,
  twistedRemnant,
  ...uncutYuMaiShards,
  ...researchGlyphItemList,
  ...Object.values(treasureSlips),
];
