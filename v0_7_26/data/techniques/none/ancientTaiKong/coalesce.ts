import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedMergedFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/Coalesce.png';

export const coalesce: Technique = {
  name: 'Coalesce',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: adjustedMergedFlame,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1.6,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', adjustedMergedFlame.name, 1),
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
