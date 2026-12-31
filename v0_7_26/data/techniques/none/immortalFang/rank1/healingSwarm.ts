import { immortalFangVfx } from '../../../../vfx/techniques/immortal-fang';
import { Technique } from '../../../../../types';
import {
  createHealingUpgradeMap,
  createPowerUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/healingSwarm.png';
import { contingencyTrigger } from '../contingency';

export const healingSwarm: Technique = {
  name: 'Healing Swarm',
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
      kind: 'buffSelf',
      buff: {
        name: 'Healing Swarm',
        icon,
        type: 'none',
        canStack: true,
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'heal',
            amount: {
              value: 0.3,
              stat: 'power',
              upgradeKey: 'power',
            },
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
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        vfx: [immortalFangVfx],
        name: 'Healing Contingency',
        icon,
        canStack: true,
        type: 'none',
        buffType: 'Contingency',
        stats: undefined,
        afterTechniqueEffects: [
          {
            kind: 'heal',
            condition: {
              kind: 'hp',
              percentage: 25,
              mode: 'less',
            },
            amount: {
              value: 1.0,
              stat: 'power',
              upgradeKey: 'emergencyHeal',
            },
          },
          {
            kind: 'trigger',
            condition: {
              kind: 'hp',
              percentage: 25,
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
        onRoundStartEffects: [],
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
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Healing Swarm', 1),
    duration: createStacksUpgradeMap('duration', 'empowered', 'Healing Contingency', 1),
    emergencyHeal: createHealingUpgradeMap('emergencyHeal', 'empowered', 'Healing Contingency'),
  },
};
