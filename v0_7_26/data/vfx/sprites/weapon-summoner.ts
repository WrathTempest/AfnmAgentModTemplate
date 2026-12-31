import type { VfxSprite } from '../../../types/vfx';
import weaponSummonerAsset from '../../../assets/vfx/battle/weapon/identity/weapon-summoner.png';

export const weaponSummonerSprite: VfxSprite = {
  name: 'weapon-summoner',
  image: weaponSummonerAsset,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
  ...{},
};
