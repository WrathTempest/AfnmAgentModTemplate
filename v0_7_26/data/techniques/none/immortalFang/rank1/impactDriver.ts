import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createPowerUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/impactDriver.png';
import { contingencyTrigger } from '../contingency';

export const impactDriver: Technique = {
  name: 'Impact Driver',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'qiCondensation',
  costs: [
    {
      buff: qiVial,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Desperation Contingency',
        icon,
        canStack: true,
        stats: undefined,
        type: 'none',
        buffType: 'Contingency',
        beforeTechniqueEffects: [
          {
            kind: 'barrier',
            condition: {
              kind: 'hp',
              percentage: 30,
              mode: 'less',
            },
            amount: {
              value: 1,
              stat: 'power',
              upgradeKey: 'barrier',
            },
          },
          {
            kind: 'trigger',
            condition: {
              kind: 'hp',
              percentage: 30,
              mode: 'less',
            },
            triggerKey: contingencyTrigger,
            amount: {
              value: 1,
              stat: undefined,
            },
            hidden: true,
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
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
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Desperation Contingency', 1),
  },
};
