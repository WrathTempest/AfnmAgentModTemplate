import { GameLocation } from '../../../../types';
import { luYuShanWest5 } from './luYuShanWest5';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanWest4.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanWest4.png';
import { lingren } from '../../../monsters/lifeFlourishing/lingren';
import { xiaozhong } from '../../../monsters/lifeFlourishing/xiaozhong';

export const luYuShanWest4: GameLocation = {
  name: 'luYuShanWest4',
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
  ambience: 'SaltFlatWind',
  position: { x: -3518, y: -5578 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Exporing upwards and following what once was the source of the waterfall, you find what appears to be a nesting grounds. The area is quiet, but who knows for how long.`,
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
      enemy: lingren,
      intro: [
        {
          kind: 'text',
          text: `You stand back and observe a Lingren slowly moving ahead of you. You crouch low and attempt to wait it out, but its legs ripple and shoot it off the ground, heading directly at you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: xiaozhong,
      intro: [
        {
          kind: 'text',
          text: `A massive beast shadow looms over you from behind. Acting on pure instinct, you dive forward narrowly avoiding being skewered by sharp tusks.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
