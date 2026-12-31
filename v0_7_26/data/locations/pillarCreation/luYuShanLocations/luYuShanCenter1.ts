import { GameLocation } from '../../../../types';
import { flameOfPurityQuestGiven, purityCaveDiscovered } from '../../../quests/questFlags';
import { purityCave } from './purityCave';
import { luYuShanRangeDesc, luYuShanRangeName } from './rangeNameAndDesc';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanCenter.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanCenter.png';
import { baiXiong } from '../../../monsters/pillarCreation/baiXiong';
import { zhiQiang } from '../../../monsters/pillarCreation/zhiQiang';
import { luYuShanVitalityWardEncounter } from '../../../events/luYuShanVitalityWardEncounter';
import {
  baiXiongCulling,
  zhiQiangCulling,
} from '../../../quests/pillarCreationLocations/luYuShanMissions';

export const luYuShanCenter1: GameLocation = {
  name: 'luYuShanCenter1',
  battleArena: 'sulfurFlat',
  displayName: luYuShanRangeName,
  description: luYuShanRangeDesc,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  size: 'tiny',
  screenEffect: 'smoke',
  music: 'North',
  ambience: 'CaveMouth',
  position: {
    x: -700,
    y: -5340,
  },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `You sense a trace fluctuation of flame energy as you are navigating the various caves. As you zero in on its location, you finally find a tucked away cave, one of the smallest in the entire area.`,
        },
        {
          kind: 'flag',
          flag: purityCaveDiscovered,
          value: '1',
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: purityCave.name,
        },
      ],
      location: purityCave,
      distance: 10,
      exploration: 1,
      condition: `${flameOfPurityQuestGiven} == 1`,
    },
  ],
  events: [luYuShanVitalityWardEncounter],
  missions: [
    {
      quest: baiXiongCulling.name,
      condition: '1',
      rarity: 'mundane',
      realm: 'pillarCreation',
    },
    {
      quest: zhiQiangCulling.name,
      condition: '1',
      rarity: 'mundane',
      realm: 'pillarCreation',
    },
  ],
  enemies: [
    {
      enemy: baiXiong,
      intro: [
        {
          kind: 'text',
          text: `As you are standing in the center of countless cave openings, the wind echoes and sings in eerie and unsettling ways, with each passing moment a new \'melody\' rings out. Almost losing yourself, you realize the wind is unnatural and lean back just in time to avoid a Bai Xiong swooping in at your throat.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: zhiQiang,
      intro: [
        {
          kind: 'text',
          text: `You are resting during your exploration through the range when a Zhi Qiang flashes out from under a rock towards you. Its fangs are bared in flight, and you jump back while noticing its venom being flung from the wild movements.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
