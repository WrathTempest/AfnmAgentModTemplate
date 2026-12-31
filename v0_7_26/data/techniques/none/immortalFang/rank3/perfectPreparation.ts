import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createPowerUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/perfectPreparation.png';
import { contingencyTrigger } from '../contingency';

export const perfectPreparation: Technique = {
  vfxPriority: 'featured',
  name: 'Perfect Preparation',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'pillarCreation',
  costs: [
    {
      buff: qiVial,
      amount: 3,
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
        name: 'Perfection Contingency',
        icon,
        canStack: true,
        type: 'none',
        buffType: 'Contingency',
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'barrier',
            condition: {
              kind: 'hp',
              percentage: 100,
              mode: 'equal',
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
              percentage: 100,
              mode: 'equal',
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
    duration: createStacksUpgradeMap('duration', 'empowered', 'Perfection Contingency', 1),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
