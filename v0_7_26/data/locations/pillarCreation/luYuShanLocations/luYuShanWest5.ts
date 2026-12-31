import { GameLocation } from '../../../../types';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanWest5.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanWest5.png';
import { baishi } from '../../../monsters/lifeFlourishing/baishi';
import { huoer } from '../../../monsters/lifeFlourishing/huoer';
import { fengHao } from '../../../monsters/lifeFlourishing/fengHao';

export const luYuShanWest5: GameLocation = {
  name: 'luYuShanWest5',
  battleArena: 'basaltRidge',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'MountainStorm',
  position: { x: -6099, y: -4527 },
  unlocks: [],
  enemies: [
    {
      enemy: baishi,
      intro: [
        {
          kind: 'text',
          text: `Laughter like yipping rings out and echoes off the mountains and stone walls. Climbing over a small ledge, a hungry Baishi stares you down.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: huoer,
      intro: [
        {
          kind: 'text',
          text: `You spot a beast above, an odd fusion of fish and bird. It flies around serenely, before tucking its wings and diving directly at you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
  mapEvents: [
    {
      event: [
        {
          kind: 'text',
          text: `A twisting current has isolated the tallest peak in this mountain range. You cut through the whipping winds as they alternate between temperature extremes, before finding the eye of the storm. A legendary existance, a ${fengHao.name}, is perched up controlling the weather to devastating effect.`,
        },
        {
          kind: 'text',
          text: `While the safety of the region is important, the thrill of being one to hunt and defeat a foe such as this gets your blood racing. You withdraw your artefact and equipment as the beast turns towards you. With a deafening howl you both charge forth at eachother!`,
        },
        {
          kind: 'combat',
          enemies: [fengHao],
          victory: [
            {
              kind: 'text',
              text: `The howl of the winds slowly ceases and the sky begins to clear. Light cuts through the remnants of the storm, landing on the now ruined body of the ${fengHao.name}. A fierce struggle has ruined the mountain peak, but you stand victorious over your prey.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The ${fengHao.name} controls the winds and the rain, lightning blasting down ceaselessly. You can handle no more and are forced to flee for your life.`,
            },
          ],
        },
      ],
      name: fengHao.name,
      realm: 'lifeFlourishing',
      condition: '1',
      image: fengHao.image,
      persist: 2,
      cooldown: { min: 3, max: 5 },
    },
  ],
};
