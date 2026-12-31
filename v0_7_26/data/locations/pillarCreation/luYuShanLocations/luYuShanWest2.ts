import { GameLocation } from '../../../../types';
import { luYuShanWest4 } from './luYuShanWest4';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanWest2.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanWest2.png';
import { huansheng } from '../../../monsters/lifeFlourishing/huansheng';
import { wuYao } from '../../../monsters/lifeFlourishing/wuYao';

export const luYuShanWest2: GameLocation = {
  name: 'luYuShanWest2',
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
  ambience: 'SingingWind',
  position: { x: -2641, y: -5719 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Reaching the end of the valley you find a dry lake bed, and what appears to have once been a waterfall that fed into it.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanWest4.name,
        },
      ],
      location: luYuShanWest4,
      distance: 160,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: huansheng,
      intro: [
        {
          kind: 'text',
          text: `The booming sounds of thumping ring out below, and you come to a pause to investigate. Just as you do, you spot a small boulder rapidly rushing up towards you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: wuYao,
      intro: [
        {
          kind: 'text',
          text: `You catch the soft swish of a delicate tail in your peripheral and as you turn to look a Wu Yao pounces toward you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
