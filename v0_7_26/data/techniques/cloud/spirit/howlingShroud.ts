import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/howlingShroud.png';

export const howlingShroud: Technique = {
  name: 'Howling Shroud',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  dropletCost: 2,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Howling Shroud',
        icon: icon,
        canStack: false,
        stats: undefined,
        type: 'cloud',
        isDroplet: true,
        tooltip:
          'Before each technique, if you have at least <num>1</num> stack of <name>Clouds</name>, consume <num>1</num> stack to gain {barrier.amount} barrier and <num>1</num> stack of <name>Gale</name>.',
        beforeTechniqueEffects: [
          {
            kind: 'barrier',
            condition: {
              kind: 'buff',
              buff: clouds,
              mode: 'more',
              count: 1,
            },
            amount: {
              value: 0.24,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: clouds,
              mode: 'more',
              count: 1,
            },
            buff: galeAspect,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'consumeSelf',
            buff: clouds,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
