import bonePileAltarSceneImage from '../../../assets/locations/isometric/bonePileAltar.jpg';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/bonePile.png';
import bg from '../../../assets/locations/bg/bonePile.png';

import altarBuffIcon from '../../../assets/altar/MeditativeNecrosis.png';
import { bonePileAltarName } from '../locationNames';

export const bonePileAltar: GameLocation = {
  locationArt: bonePileAltarSceneImage,
  name: bonePileAltarName,
  battleArena: 'barrowEarth',
  description:
    'Hidden deep within the Bone Pile lies a small chamber, warmed by an eternal flame that burns without fuel. The ancient altar within holds power for those cultivators daring enough to face the guardians of this forgotten place.',
  image: bg,
  icon: icon,
  screenEffect: 'smoke',
  music: 'Crypt',
  ambience: 'Crypt',
  size: 'tiny',
  position: { x: -1732, y: -1043 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: '1',
      buff: {
        name: 'Meditative Necroblaze',
        icon: altarBuffIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.2,
            stat: 'power',
            scaling: 'stacks',
          },
          critchance: {
            value: 2,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      breakthroughReward: {
        craftingStats: {
          qiCostReduction: {
            value: 5,
            stat: undefined,
          },
        },
      },
    },
  ],

  worldMap: { generation: 'ignore' },
};
