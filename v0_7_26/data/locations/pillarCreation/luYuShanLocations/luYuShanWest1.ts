import { GameLocation } from '../../../../types';
import { luYuShanWest3 } from './luYuShanWest3';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanWest1.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanWest1.png';
import { tianKong } from '../../../monsters/lifeFlourishing/tianKong';
import { qiuying } from '../../../monsters/lifeFlourishing/qiuying';

export const luYuShanWest1: GameLocation = {
  name: 'luYuShanWest1',
  battleArena: 'ashPass',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'SummitGusts',
  position: { x: -2717, y: -5050 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Heading down from the plateau you find a alcove of dried trees. Naturally protected from wind, this vast and brittle forest stands as a vestige of what once was.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWest3.name,
        },
      ],
      location: luYuShanWest3,
      distance: 160,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: tianKong,
      intro: [
        {
          kind: 'text',
          text: `You stop to listen to the hooting call of a nearby Tian Kong. Realizing it is rapidly approaching, you ready yourself for combat.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: qiuying,
      intro: [
        {
          kind: 'text',
          text: `You hastily duck your head, a swift gale rushing past just as you do. You snap your head up to see a Qiuying flying in the sky, poised to strike.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
