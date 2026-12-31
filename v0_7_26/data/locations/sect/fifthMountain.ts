import { GameLocation } from '../../../types';

import image from '../../../assets/locations/bg/fifthMountain.png';
import icon from '../../../assets/locations/icon/fifthMountain.png';
import { qitanWufeng } from '../../monsters/pillarCreation/qitanWufeng';
import { qiciNierou } from '../../monsters/pillarCreation/qiciNierou';
import { fifthMountainName } from '../locationNames';
import {
  qiciNierouCulling,
  qitanWufengCulling,
} from '../../quests/sectLocations/fifthMountainMissions';

export const fifthMountain: GameLocation = {
  name: fifthMountainName,
  battleArena: 'petalGrove',
  description:
    "The qi of the fifth mountain is so dense it pools in rivulets, forming small streams of pure energy. Beasts feast upon this natural bounty, gaining a power that could threaten the world if the sect didn't actively cull their numbers.",
  realm: 'pillarCreation',
  realmProgress: 'Early',
  image,
  icon,
  screenEffect: 'driftingLeaves',
  music: 'Settingoff',
  ambience: 'Spring',
  position: { x: -382, y: 458 },
  size: 'small',
  unlocks: [],
  missions: [
    {
      quest: qitanWufengCulling.name,
      condition: '1',
      realm: 'pillarCreation',
      rarity: 'mundane',
    },
    {
      quest: qiciNierouCulling.name,
      condition: '1',
      realm: 'pillarCreation',
      rarity: 'mundane',
    },
  ],
  enemies: [
    {
      enemy: qitanWufeng,
      condition: '1',
      rarity: 'mundane',
      intro: [
        {
          kind: 'text',
          text: "A massive tiger emerges from behind a cascading stream of pure qi, its fur crackling with absorbed energy and muscles bulging unnaturally from its feast on the mountain's bounty. Its eyes blaze with accumulated power as it fixes its predatory gaze on you and lets out a bone-shaking roar.",
        },
      ],
    },
    {
      enemy: qiciNierou,
      condition: '1',
      rarity: 'mundane',
      intro: [
        {
          kind: 'text',
          text: "What you initially mistake for a boulder beside a qi stream suddenly unfurls into a writhing mass of flesh, dozens of spiked tentacles emerging from its amorphous form as it feeds. The creature's surface ripples with absorbed energy before several barbed appendages whip through the air toward you with deadly intent.",
        },
      ],
    },
  ],
};
