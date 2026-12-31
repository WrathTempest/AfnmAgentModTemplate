import { Buff, Technique } from '../../../../../types';
import { createTemporaryHealthUpgradeMap } from '../../../mastery/createUpgradeMap';
import { techniqueCompleteTrigger } from '../../../../../util/triggerKeys';
import { momentum } from '../../3/spinningKick';
import { blindingCharge } from '../../2/aggressiveAdvance';
import icon from '../../../../../assets/techniques/fist/deadlyRevolution.png';

// Grant the converted stacks after old Momentum has expired in the post-technique phase.
const pendingMomentum: Buff = {
  name: 'Deadly Revolution',
  icon,
  canStack: false,
  stats: undefined,
  stacks: 1,
  triggeredBuffEffects: [
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: momentum,
          amount: { value: 1, stat: undefined, scaling: 'stacks' },
        },
        { kind: 'negate' },
      ],
    },
  ],
};

export const deadlyRevolution: Technique = {
  name: 'Deadly Revolution',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  childBuffs: [{ condition: '1', buff: momentum }],
  requirements: [
    {
      buff: blindingCharge,
      amount: 1,
    },
  ],
  tooltip: `Gain {temporaryHealth.amount} temporary health. Consume all <name>Blinding Charge</name> to gain {buffSelf.amount} of <name>Momentum</name> per stack consumed.`,
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.7,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      buff: pendingMomentum,
      hideBuff: true,
      amount: {
        value: 2,
        stat: undefined,
        scaling: blindingCharge.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: blindingCharge,
      amount: {
        value: 1,
        stat: undefined,
        scaling: blindingCharge.name,
      },
    },
  ],
  upgradeMasteries: {
    barrier: createTemporaryHealthUpgradeMap('barrier', 'empowered'),
  },
};
