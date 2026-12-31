import { Buff, Technique } from '../../../../../types';
import {
  createBarrierUpgradeMap,
  createHealingUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/profaneMending.png';

export const profaneMendingBuff: Buff = {
  name: 'Profane Mending',
  icon,
  type: 'blood',
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip:
    'After you lose health from a <name>Profane</name> buff, heal the same amount. Removed at the end of the round.',
  triggeredBuffEffects: [
    {
      trigger: 'takeSelfDamage',
      effects: [
        {
          kind: 'heal',
          condition: { kind: 'condition', condition: 'triggeringBuffType_Profane > 0' },
          amount: { value: 1, stat: undefined, eqn: 'damage', cantUpgrade: true },
          affectedByHealingBoost: false,
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'negate' }],
};

export const profaneMending: Technique = {
  name: 'Profane Mending',
  icon,
  type: 'blood',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  tooltip:
    'For each different <name>Profane</name> buff you have active, both heal {heal.amount} health and gain {barrier.amount} barrier. Gain <name>Profane Mending</name> until the end of the round.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'unique_Profane',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'unique_Profane',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      buff: profaneMendingBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
  upgradeMasteries: {
    heal: createHealingUpgradeMap('heal', 'empowered'),
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
  },
};
