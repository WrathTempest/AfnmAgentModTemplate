import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/blood/BloodyAmplification.png';
import { amplificationType, bloodCorruption } from '../blood';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const bloodyAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Bloody Amplification',
  icon: iconAsset,
  type: 'blood',
  realm: 'meridianOpening',
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.9,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Bloody Amplification',
        icon: iconAsset,
        canStack: false,
        buffType: amplificationType,
        stats: {
          power: {
            value: 0.3,
            stat: 'power',
            upgradeKey: 'power',
          },
          bloodBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'bloodBoost',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createUpgradeMapStepped(
      'power',
      'resplendent',
      'Increase power by <num>{change}%</num>',
      0.15,
      false,
      (change) => Math.floor(change * 100),
    ),
    bloodBoost: createUpgradeMapStepped(
      'bloodBoost',
      'resplendent',
      'Increase blood boost by <num>{change}%</num>',
      15,
    ),
  },
};
