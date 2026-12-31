import refuseShowerHiddenBaseSceneImage from '../../../assets/locations/isometric/refuseShowerHiddenBase.jpg';
import { GameLocation } from '../../../types/location';
import { refuseShowerHiddenBaseName } from '../locationNames';

import icon from '../../../assets/locations/icon/refuseShower.png';
import bg from '../../../assets/locations/bg/refuseShowerHiddenBase.png';
import buffImage from '../../../assets/house/chaoticQi.png';

import { getRealmQi } from '../../../util/getMaxQi';
import { BedRounded } from '@mui/icons-material';
import { getNumericReward } from '../../../util/getNumericReward';
import { getScaledStat } from '../../../util/entityUtils';
import { expectedDefensePerSkin } from '../../../types/stat';
import { refuseShowerHiddenBaseSeal } from '../../items/transportSeals/refuseBaseTransportSeal';
import iconAsset from '../../../assets/locations/icon/MeditativeDisruption.png';

export const refuseShowerHiddenBase: GameLocation = {
  locationArt: refuseShowerHiddenBaseSceneImage,
  name: refuseShowerHiddenBaseName,
  battleArena: 'serviceAlley',
  description:
    'A well hidden base within ruins inside of the Refuse Shower. Its exact location was hidden by a shrouding formation, exposed after being discovered for the crimes it was previously used to commit.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Shenhenda',
  ambience: 'Wind',
  size: 'tiny',
  position: { x: 551, y: -2450 },
  unlocks: [],
  buildings: [
    {
      kind: 'house',
      houseDef: {
        name: 'Hidden Base',
        description:
          'Located in the ruins of the Refuse Shower, this hidden chamber is filled with the chaotic qi found throughout the area. It is isolated and defended by shrouding and defensive formations, giving all inhabitants the ultimate degree of peace of mind.',
        background: bg,
        screenEffect: 'dust',
        transportSeal: refuseShowerHiddenBaseSeal,
        qiDensity: getRealmQi('qiCondensation', 'Late') * 1.5,
        fixedRooms: [
          {
            kind: 'buff',
            name: 'Rest Chamber',
            description: `This room is at the center of the condensation arrays within the base. A double-edged sword in a sense, the chaotic nature of the surrounding qi has also been concentrated, causing strange instabilities in the body of any who meditate here.`,
            icon: BedRounded,
            buffs: [
              {
                name: `Chaotic Rest`,
                icon: buffImage,
                canStack: true,
                stats: {
                  defense: {
                    value: Math.floor(
                      getScaledStat('qiCondensation', 'Early', expectedDefensePerSkin) * -1.5,
                    ),
                    stat: undefined,
                  },
                },
                stacks: 2,
                stacksAreDays: true,
              },
            ],
            moneyCost: getNumericReward(3, 'qiCondensation', 'Late'),
            buildMonths: 0,
            realm: 'qiCondensation',
            rarity: 'empowered',
          },
        ],
        freeRooms: `5`,
      },
      unlockCondition: `1`,
      condition: '1',
    
      position: { x: 0.6398546351551696, y: 0.3979529204543758 },
},
    {
      kind: 'altar',
      condition: '1',
      buff: {
        name: 'Meditative Disruption',
        icon: iconAsset,
        canStack: true,
        stats: {},
        stacks: 1,
        beforeTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.5,
              stat: 'power',
              scaling: 'stacks',
            },
            damageType: 'disruption',
          },
        ],
      },
      breakthroughReward: {
        combatStats: {
          maxbarrier: { value: 0.05, stat: 'maxbarrier' },
        },
      },
    
      position: { x: 0.43836640213288147, y: 0.6776902064394787 },
},
  ],

  worldMap: { generation: 'ignore' },
};
