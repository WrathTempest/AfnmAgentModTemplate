import { GameLocation } from '../../../../types';
import { luYuShanEast5 } from './luYuShanEast5';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanEast4.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanEast4.png';
import { huilang } from '../../../monsters/lifeFlourishing/huilang';
import { zhaolian } from '../../../monsters/lifeFlourishing/zhaolian';

export const luYuShanEast4: GameLocation = {
  name: 'luYuShanEast4',
  battleArena: 'heatedRidge',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'MudVents',
  position: { x: 3947, y: -5079 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Finding your way out of the mess of boulders and rocks, you spot a nearby peak. Its pinnacle point is mostly flat, so it may be a good resting point.`,
        },
        {
          kind: 'unlockLocation',
          location: luYuShanEast5.name,
        },
      ],
      location: luYuShanEast5,
      distance: 190,
      exploration: 1,
    },
  ],
  enemies: [
    {
      enemy: huilang,
      intro: [
        {
          kind: 'text',
          text: `The walls surrounding you are marred with scratches, tiny claw marks everywhere. As you pass a burrow, a creature rushes out to scratch at you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: zhaolian,
      intro: [
        {
          kind: 'text',
          text: `The sound of rocks rubbing against eachother slowly grows louder, until a scaled beast appears ahead of you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
