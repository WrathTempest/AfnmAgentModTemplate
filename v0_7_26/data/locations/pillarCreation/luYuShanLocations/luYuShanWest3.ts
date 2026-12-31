import { GameLocation } from '../../../../types';
import { luYuShanWest5 } from './luYuShanWest5';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanWest3.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanWest3.png';
import { baijin } from '../../../monsters/lifeFlourishing/baijin';
import { huankai } from '../../../monsters/lifeFlourishing/huankai';

export const luYuShanWest3: GameLocation = {
  name: 'luYuShanWest3',
  battleArena: 'basaltRidge',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'DryBranches',
  position: { x: -4248, y: -4597 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `As you make your way out of the forested region you find yourself in what appears to be a nesting ground. The area is quiet, but who knows for how long.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWest5.name,
        },
      ],
      location: luYuShanWest5,
      distance: 190,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: baijin,
      intro: [
        {
          kind: 'text',
          text: `You hear the unsettling calls of a Baijin up ahead and assume its staking claim to the territory surrounding its meal. That is, until you realize its flying towards you, looking to make <i>you</i> a meal.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: huankai,
      intro: [
        {
          kind: 'text',
          text: `From amongst a pile of trees walks a Huankai. Proud and serene, usually docile unless approached wrongly. It just so happens, you've done just that.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
