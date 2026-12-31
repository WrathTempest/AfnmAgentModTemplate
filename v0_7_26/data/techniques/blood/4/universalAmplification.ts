import { Technique } from '../../../../types';
import { amplificationType, bloodCorruption } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/UniversalAmplification.png';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

export const universalAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Universal Amplification',
  icon: iconAsset,
  type: 'blood',
  realm: 'coreFormation',
  dropletCost: 3,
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
        name: 'Universal Amplification',
        icon: iconAsset,
        canStack: false,
        buffType: amplificationType,
        stats: {
          damageBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'damageBoost',
          },
          healingBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'healingBoost',
          },
          barrierBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'barrierBoost',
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
    damageBoost: createUpgradeMapStepped(
      'damageBoost',
      'resplendent',
      'Increase damage boost by <num>{change}%</num>',
      15,
    ),
    healingBoost: createUpgradeMapStepped(
      'healingBoost',
      'resplendent',
      'Increase healing boost by <num>{change}%</num>',
      15,
    ),
    barrierBoost: createUpgradeMapStepped(
      'barrierBoost',
      'resplendent',
      'Increase barrier boost by <num>{change}%</num>',
      15,
    ),
  },
};
