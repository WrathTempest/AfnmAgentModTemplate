import { Technique } from '../../../../types';
import iconAsset from '../../../../assets/techniques/blood/ImmortalAmplification.png';
import { amplificationType, bloodCorruption } from '../blood';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const immortalAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Immortal Amplification',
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
        name: 'Immortal Amplification',
        icon: iconAsset,
        canStack: false,
        buffType: amplificationType,
        stats: {
          protection: {
            value: 30,
            stat: undefined,
            upgradeKey: 'protection',
          },
          barrierMitigation: {
            value: 30,
            stat: undefined,
            upgradeKey: 'barrierMit',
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
    protection: createUpgradeMapStepped(
      'protection',
      'resplendent',
      'Increase protection by <num>{change}</num>',
      15,
    ),
    barrierMit: createUpgradeMapStepped(
      'barrierMit',
      'resplendent',
      'Increase barrier effectiveness by <num>{change}%</num>',
      15,
    ),
  },
};
