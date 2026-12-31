import { Buff, Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createHealingUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { contingencyTrigger } from '../contingency';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/ReciprocalCirculation.png';

const restorativePrimer: Buff = {
  name: 'Restorative Primer',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: 'Increase your next healing by <num>50%</num>. Then, remove this buff.',
  techniqueAmplifierEffects: [
    {
      amplifier: { stat: undefined, value: 1.5 },
      appliesTo: ['heal'],
      effects: [{ kind: 'negate' }],
    },
  ],
  stacks: 1,
};

const wardPrimer: Buff = {
  name: 'Ward Primer',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: 'Increase your next barrier gain by <num>50%</num>. Then, remove this buff.',
  techniqueAmplifierEffects: [
    {
      amplifier: { stat: undefined, value: 1.5 },
      appliesTo: ['barrier'],
      effects: [{ kind: 'negate' }],
    },
  ],
  stacks: 1,
};

const reciprocalCirculationBuff: Buff = {
  name: 'Reciprocal Circulation',
  icon,
  canStack: true,
  stats: undefined,
  tooltip:
    'Each time you gain barrier, gain <name>Restorative Primer</name>. Each time you restore health, gain <name>Ward Primer</name>. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: 'barrierGained',
      effects: [
        {
          kind: 'buffSelf',
          buff: restorativePrimer,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
    {
      trigger: 'healthHealed',
      effects: [
        {
          kind: 'buffSelf',
          buff: wardPrimer,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const equilibriumCondition = 'hp / maxhp < 0.3 && barrier == 0';

const equilibriumContingency: Buff = {
  name: 'Equilibrium Contingency',
  icon,
  canStack: true,
  stats: undefined,
  buffType: 'Contingency',
  tooltip:
    'After each technique, if you are below <num>30%</num> health and have no barrier, gain {barrier.amount} barrier and restore {heal.amount} health. At the end of each round lose a stack.',
  afterTechniqueEffects: [
    {
      kind: 'barrier',
      condition: { kind: 'condition', condition: equilibriumCondition },
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'contingencyBarrier',
      },
    },
    {
      kind: 'heal',
      condition: { kind: 'condition', condition: equilibriumCondition },
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'contingencyHeal',
      },
    },
    {
      kind: 'trigger',
      condition: { kind: 'condition', condition: equilibriumCondition },
      triggerKey: contingencyTrigger,
      amount: { value: 1, stat: undefined },
      hidden: true,
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

export const reciprocalCirculation: Technique = {
  vfxPriority: 'featured',
  name: 'Reciprocal Circulation',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: qiVial,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: reciprocalCirculationBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'circulationDuration',
      },
    },
    {
      kind: 'buffSelf',
      buff: equilibriumContingency,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'contingencyDuration',
      },
    },
  ],
  upgradeMasteries: {
    circulationDuration: createStacksUpgradeMap(
      'circulationDuration',
      'empowered',
      reciprocalCirculationBuff.name,
      1,
    ),
    contingencyDuration: createStacksUpgradeMap(
      'contingencyDuration',
      'empowered',
      equilibriumContingency.name,
      1,
    ),
    contingencyBarrier: createBarrierUpgradeMap('contingencyBarrier', 'empowered'),
    contingencyHeal: createHealingUpgradeMap('contingencyHeal', 'empowered'),
  },
};
