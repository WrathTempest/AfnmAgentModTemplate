import type { VfxIdentity } from '../../../types/vfx';
import { weaponSummonerSprite } from '../sprites/weapon-summoner';
export const weaponIdentity: VfxIdentity = {
  name: 'weapon',
  layers: [
    {
      sprite: weaponSummonerSprite,
      layer: 'back',
      x: 0,
      y: -44,
      width: 94,
      height: 98,
      alpha: 0.88,
      sway: 0.035,
      drift: 0,
    },
  ],
};
