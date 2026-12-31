import { Technique } from '../../../../types';
import { bloodCorruption } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/Congeal.png';
import { createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const congeal: Technique = {
  name: 'Congeal',
  icon: iconAsset,
  type: 'blood',
  realm: 'bodyForging',
  tooltip:
    'Heal for {heal.amount} health per {buffSelf.buff} (up to a maximum of <num>20</num> stacks). This healing has <num>+30%</num> bulwark overheal.<br/>Then gain {buffSelf.amount} of {buffSelf.buff}.',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: bloodCorruption.name,
        scalingMax: {
          value: 20,
          stat: undefined,
        },
        upgradeKey: 'healing',
      },
      statChanges: {
        overheal: {
          value: 30,
          stat: undefined,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    healing: createHealingUpgradeMap('healing', 'empowered'),
  },
};
