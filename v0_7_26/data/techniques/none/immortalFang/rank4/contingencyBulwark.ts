import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import { createBarrierUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { contingencyTrigger } from '../contingency';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/ContingencyBulwark.png';

export const contingencyBulwark: Technique = {
  vfxPriority: 'featured',
  name: 'Contingency Bulwark',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: qiVial,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Contingency Bulwark',
        icon,
        canStack: true,
        stats: undefined,
        type: 'none',
        buffType: 'Contingency',
        tooltip:
          'Each time any contingency triggers, gain {barrier.amount} barrier. At the end of each round lose a stack.',
        triggeredBuffEffects: [
          {
            trigger: contingencyTrigger,
            effects: [
              {
                kind: 'barrier',
                amount: {
                  value: 1.5,
                  stat: 'power',
                  upgradeKey: 'barrier',
                },
              },
            ],
          },
        ],
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'duration',
      },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Contingency Bulwark', 1),
  },
};
