import { Technique } from '../../../../types';
import { createHealingUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedBurning } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/Ignition.png';

export const ignition: Technique = {
  name: 'Ignition',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: adjustedBurning,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.7,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', adjustedBurning.name, 1),
    heal: createHealingUpgradeMap('heal', 'resplendent'),
  },
};
