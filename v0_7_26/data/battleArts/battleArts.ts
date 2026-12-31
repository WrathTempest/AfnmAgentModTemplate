import { sectMonsterArts } from './monster/sectMonsterArts';
import type { BattleArt } from '../../types/battleArt';
import { fistArts } from './fist/fistArts';
import { noneArts } from './none/noneArts';
import { bloodArts } from './blood/bloodArts';
import { blossomArts } from './blossom/blossomArts';
import { cloudArts } from './cloud/cloudArts';
import { weaponArts } from './weapon/weaponArts';
import { celestialArts } from './celestial/celestialArts';
import { enlightenmentArts } from './enlightenment/enlightenmentArts';
import { illusionArts } from './illusion/illusionArts';
import { fateArts } from './fate/fateArts';
import { monsterArts } from './monster/monsterArts';
import { creationArts } from './creations/creationArts';

export const battleArts: BattleArt[] = [
  ...bloodArts,
  ...blossomArts,
  ...fistArts,
  ...cloudArts,
  ...weaponArts,
  ...celestialArts,
  ...enlightenmentArts,
  ...illusionArts,
  ...fateArts,
  ...noneArts,
  ...monsterArts,
  ...sectMonsterArts,
  ...creationArts,
];

export const battleArtMap = battleArts.reduce<Record<string, BattleArt>>(
  (map, art) => {
    map[art.name] = art;
    return map;
  },
  {},
);
