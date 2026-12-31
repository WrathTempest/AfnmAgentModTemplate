import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createStacksUpgradeMap,
  createPowerUpgradeMap,
  createBarrierUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/shieldReinforcer.png';
import { contingencyTrigger } from '../contingency';

export const shieldReinforcer: Technique = {
  name: 'Shield Reinforcer',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'qiCondensation',
  costs: [
    {
      buff: qiVial,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Barrier Contingency',
        icon,
        canStack: true,
        stats: undefined,
        type: 'none',
        buffType: 'Contingency',
        tooltip:
          'Each time you deal damage, gain {barrier.amount} barrier. At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'use.damage',
            effects: [
              {
                kind: 'barrier',
                amount: {
                  value: 0.8,
                  stat: 'power',
                  upgradeKey: 'triggerBarrier',
                },
              },
              {
                kind: 'trigger',
                triggerKey: contingencyTrigger,
                amount: {
                  value: 1,
                  stat: undefined,
                },
                hidden: true,
              },
            ],
          },
        ],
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Barrier Contingency', 1),
    triggerBarrier: createBarrierUpgradeMap('triggerBarrier', 'empowered'),
  },
};
