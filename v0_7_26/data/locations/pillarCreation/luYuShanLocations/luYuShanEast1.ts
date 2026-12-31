import { GameLocation } from '../../../../types';
import { luYuShanEast4 } from './luYuShanEast4';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanEast1.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanEast1.png';
import { fangxie } from '../../../monsters/lifeFlourishing/fangxie';
import { xiaolian } from '../../../monsters/lifeFlourishing/xiaolian';

export const luYuShanEast1: GameLocation = {
  name: 'luYuShanEast1',
  battleArena: 'redPass',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'DryScrub',
  position: {
    x: 2673,
    y: -6161,
  },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `The tracks you were following end within a jagged rocky expanse, the walls dotted with low foliage and gaps. You hear faint skittering, but see nothing moving.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEast4.name,
        },
      ],
      location: luYuShanEast4,
      distance: 160,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: fangxie,
      intro: [
        {
          kind: 'text',
          text: `You step carefully while following tracks and soon pause to catch your breath. Looking at a nearby stone you see the light starting to ripple and suddenly a tongue flies out towards you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: xiaolian,
      intro: [
        {
          kind: 'text',
          text: `Pausing to take a rest, you notice a hole in the ground. As you peer into it a blur rushes out in a flurry of feathers and talons.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
