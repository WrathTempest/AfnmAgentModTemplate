import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createHealingUpgradeMap,
  createPowerUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/cascadeProtocol.png';
import { contingencyTrigger } from '../contingency';

export const cascadeProtocol: Technique = {
  vfxPriority: 'featured',
  name: 'Cascade Protocol',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'pillarCreation',
  costs: [
    {
      buff: qiVial,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Cascade Contingency',
        icon,
        canStack: true,
        stats: undefined,
        type: 'none',
        buffType: 'Contingency',
        tooltip:
          'Each time any contingency triggers, deal {damage.amount} damage. At the end of each round lose a stack.',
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
            trigger: contingencyTrigger,
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 1,
                  stat: 'power',
                  upgradeKey: 'power',
                },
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
    power: createPowerUpgradeMap('power', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    heal: createHealingUpgradeMap('heal', 'empowered'),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Cascade Contingency', 1),
  },
};
