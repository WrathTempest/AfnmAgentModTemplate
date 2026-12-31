import { Technique } from '../../../../../types';
import {
  lunarAttunement,
  moonlight,
  solarAttunement,
  sunlight,
} from '../../../celestial/celestial';
import { metalShard } from '../../../weapon/weapon';
import { flag } from '../../../../../util/flag';

import icon from '../../../../../assets/techniques/dual/animatedTelescope.png';

export const forgeAnimatedTelescope: Technique = {
  vfxPriority: 'featured',
  name: 'Forge Animated Telescope',
  icon: icon,
  type: ['celestial', 'weapon'],
  realm: 'coreFormation',
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Animated Telescope',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Before each technique, if there is <name>Moonlight</name> then gain <num>1</num> stack of <name>Lunar Attunement</name>, and if there is <name>Sunlight</name> then gain <num>1</num> stack of <name>Solar Attunement</name>.<br/> Additionally, before each technique consume {consumeSelf.amount} of {consumeSelf.buff}. If there is not enough {consumeSelf.buff} to consume, or both attunements are at their maximum, the telescope breaks.',
        condition: {
          kind: 'buff',
          buff: metalShard,
          count: 2,
          mode: 'more',
        },
        removeOnConditionFailed: true,
        beforeTechniqueEffects: [
          {
            kind: 'consumeSelf',
            buff: metalShard,
            amount: {
              value: 2,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: moonlight,
              count: 1,
              mode: 'more',
            },
            buff: lunarAttunement,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: sunlight,
              count: 1,
              mode: 'more',
            },
            buff: solarAttunement,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        afterTechniqueEffects: [
          {
            kind: 'negate',
            condition: {
              kind: 'condition',
              condition: `${flag(lunarAttunement.name)} >= ${lunarAttunement.maxStacks} && ${flag(solarAttunement.name)} >= ${solarAttunement.maxStacks}`,
            },
          },
        ],
        stacks: 1,
        priority: -5,
        combatImage: {
          image: icon,
          position: 'ground',
        },
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
