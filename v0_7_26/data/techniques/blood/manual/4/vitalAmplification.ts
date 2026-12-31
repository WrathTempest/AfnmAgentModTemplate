import { Technique } from '../../../../../types';
import { createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import { amplificationType, bloodCorruption } from '../../blood';
import icon from '../../../../../assets/techniques/blood/vitalAmplification.png';

export const vitalAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Vital Amplification',
  icon,
  type: 'blood',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.9, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Vital Amplification',
        icon,
        type: 'blood',
        buffType: amplificationType,
        canStack: false,
        stats: {
          maxhp: { value: 0.5, stat: 'maxhp', upgradeKey: 'maxhp' },
          dr: { value: 25, stat: undefined, upgradeKey: 'dr' },
        },
        stacks: 1,
      },
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 10, stat: undefined },
    },
  ],
  upgradeMasteries: {
    maxhp: createUpgradeMapStepped(
      'maxhp',
      'resplendent',
      'Increase max health bonus by <num>{change}%</num>',
      0.15,
      false,
      (change) => Math.round(change * 100),
    ),
    dr: createUpgradeMapStepped(
      'dr',
      'resplendent',
      'Increase damage resistance by <num>{change}%</num>',
      15,
    ),
  },
};
