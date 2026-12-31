import { GameLocation } from '../../../../types';
import {
  heavenlySwordSectName,
  luYuShanEastUpperPassName,
  rogueTradeHubName,
} from '../../locationNames';
import { heavenlySwordSect } from '../heavenlySwordSect';
import { rogueTradeHub } from '../rogueTradeHub';

import bg from '../../../../assets/locations/bg/luYuShanBGs/luYuShanUpperPass.png';
import icon from '../../../../assets/locations/icon/luYuShanIcons/luYuShanUpperPass.png';
import { zhuhuang } from '../../../monsters/pillarCreation/zhuhuang';
import { yuhou } from '../../../monsters/pillarCreation/yuhou';
import { luYuShanVitalityWardEncounter } from '../../../events/luYuShanVitalityWardEncounter';

export const luYuShanEastUpper: GameLocation = {
  name: luYuShanEastUpperPassName,
  battleArena: 'summitScree',
  description:
    'Once a vibrant and flourishing mountain range, now desolate, barren, and empty. This pass leads out of the harsh wastes, into the dangerous northern expanse of the world.',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'mist',
  music: 'North',
  ambience: 'HighPass',
  position: { x: 136, y: -6463 },
  unlocks: [
    {
      event: [
        {
          kind: 'text',
          text: `Taking the eastward fork, you are startled to find what appears to be a settlement. Bustling with activity, and countless battle hardened individuals. The sense of danger you can feel from each cultivator shocks you. This appears to be a gathering hub of experts.`,
        },
        {
          kind: 'unlockLocation',
          location: rogueTradeHubName,
        },
      ],
      location: rogueTradeHub,
      distance: 40,
      exploration: 1,
    },
    {
      event: [
        {
          kind: 'text',
          text: `Taking the westward fork, you climb endlessly. As you continue to rise more and more mountains are left below you. With each passing step you ascend further into the clouds, much of the chaotic qi you always felt dispersing. The purity of Cloud and Celestial qi on this mountain is staggering, and as you keep climbing, finally, you come across grand, ornate, and powerful looking gates.`,
        },
        {
          kind: 'unlockLocation',
          location: heavenlySwordSectName,
        },
      ],
      location: heavenlySwordSect,
      distance: 40,
      exploration: 2,
    },
  ],
  events: [luYuShanVitalityWardEncounter],
  enemies: [
    {
      enemy: zhuhuang,
      intro: [
        {
          kind: 'text',
          text: `Your steps through the pass come to a pause. Around the corner walks the unmistakable form of the Zhuhuang, it stares at you and prepares to charge.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: yuhou,
      intro: [
        {
          kind: 'text',
          text: `A tiny scratching of rocks is all you hear before you are pounced on. Rolling away, your head darts up and you spot your attacker. A sly and deadly Yuhou arched and ready to pounce on you again.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
