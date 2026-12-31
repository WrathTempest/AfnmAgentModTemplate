import { GameLocation } from '../../../../types';
import { luYuShanEast5 } from './luYuShanEast5';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanEast3.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanEast3.png';
import { mijun } from '../../../monsters/lifeFlourishing/mijun';
import { luming } from '../../../monsters/lifeFlourishing/luming';

export const luYuShanEast3: GameLocation = {
  name: 'luYuShanEast3',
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
  position: { x: 4296, y: -5846 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Finding your way out of the bone filled abode, you spot a nearby peak. Its pinnacle point is mostly flat, so it may be a good resting point.`,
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
      enemy: mijun,
      intro: [
        {
          kind: 'text',
          text: `From under a pile of bones wiggles a Mijun. Startled by you appearance, it jumps towards you attempting you scare you off.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: luming,
      intro: [
        {
          kind: 'text',
          text: `Your steps scatter the surrounding bones and echoing throughout the area. Just as you prepare to move on, the bone beneath you rumble and shake, and a Luming burrow out from beneath you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
