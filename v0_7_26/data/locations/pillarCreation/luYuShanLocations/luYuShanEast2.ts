import { GameLocation } from '../../../../types';
import { luYuShanEast3 } from './luYuShanEast3';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanEast2.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanEast2.png';
import { luyin } from '../../../monsters/lifeFlourishing/luyin';
import { shunyi } from '../../../monsters/lifeFlourishing/shunyi';

export const luYuShanEast2: GameLocation = {
  name: 'luYuShanEast2',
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
  ambience: 'CaveMouth',
  position: {
    x: 2145,
    y: -5430,
  },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Traveling to the end of the cave you find nothing in particular, looking upwards you begin your climb out. As you surface, you find yourself in a hole of scattered bones. It appears this was once the lair of some beast, an uncrossable land of death for most of this area's inhabitants.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEast3.name,
        },
      ],
      location: luYuShanEast3,
      distance: 160,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: luyin,
      intro: [
        {
          kind: 'text',
          text: `You take a moment to land, but the boulder you choose is unstable and begins to roll away. Jumping to the side to recover, you find a massive Luyin was resting underneath.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: shunyi,
      intro: [
        {
          kind: 'text',
          text: `Out of a side nook, comes a lumbering form. Growling with anger at being disturbed, the Shunyi begins to charge towards you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
