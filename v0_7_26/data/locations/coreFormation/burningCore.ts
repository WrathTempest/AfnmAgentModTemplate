import burningCoreSceneImage from '../../../assets/locations/isometric/burningCore.jpg';
import { GameLocation } from '../../../types/location';
import { burningCoreName } from '../locationNames';

import icon from '../../../assets/locations/icon/bifangCraneCorpse.png';
import bg from '../../../assets/locations/bg/burningCore.png';

import meditationIcon from '../../../assets/altar/meditativeIncineration.png';
import { bifangShardConfig } from '../../soulShardDelve/bifangShard';

export const burningCore: GameLocation = {
  locationArt: burningCoreSceneImage,
  name: burningCoreName,
  battleArena: 'lavaRock',
  description:
    'The ever-burning core of the corpse of the Bifang Crane. Strangely, in its depths has been constructed a small altar, where the chaotic qi roiling through this place is gathered into a usable form.',
  realm: 'coreFormation',
  realmProgress: 'Late',
  image: bg,
  screenEffect: 'bubbles',
  music: 'Lake',
  ambience: 'BoilingLake',
  icon: icon,
  size: 'small',
  unlocks: [],
  position: { x: 1689, y: 2935 },
  buildings: [
    {
      kind: 'altar',
      buff: {
        name: 'Meditative Incineration',
        icon: meditationIcon,
        canStack: true,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Incineration',
              icon: meditationIcon,
              canStack: true,
              stats: undefined,
              beforeTechniqueEffects: [
                {
                  kind: 'damageSelf',
                  amount: {
                    value: 0.1,
                    stat: 'power',
                    scaling: 'stacks',
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          damageBoost: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.36445239014788144, y: 0.5183237054617646 },
},
    {
      kind: 'soulShardDelve',
      delveKey: bifangShardConfig.key,
      condition: '1',
    
      position: { x: 0.8075343042595338, y: 0.39508694938277134 },
},
  ],

  worldMap: { generation: 'ignore' },
};
