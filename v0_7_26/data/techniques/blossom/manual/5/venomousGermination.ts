import { Buff, Technique } from '../../../../../types';
import { razorBlossom, seedBloom, toxicBlossom } from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/venomousGermination.png';

export const venomousGerminationBuff: Buff = {
  name: 'Venomous Germination',
  icon,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'After your <name>Seeds</name> finish blooming, gain {[0].amount} of {[0].buff} and {[1].amount} of {[1].buff} for each stack that bloomed. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: seedBloom,
      effects: [
        {
          kind: 'defer',
          scope: 'roundStart',
          effects: [
            {
              kind: 'buffSelf',
              buff: razorBlossom,
              amount: { value: 2, stat: undefined },
            },
            {
              kind: 'buffSelf',
              buff: toxicBlossom,
              amount: { value: 2, stat: undefined },
            },
          ],
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const venomousGermination: Technique = {
  name: 'Venomous Germination',
  icon,
  type: 'blossom',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: venomousGerminationBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', venomousGerminationBuff.name, 1),
  },
};
