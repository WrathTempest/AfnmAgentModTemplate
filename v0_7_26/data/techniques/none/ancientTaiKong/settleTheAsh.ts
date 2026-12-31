import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedAshMantle } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/SettleTheAsh.png';

export const settleTheAsh: Technique = {
  name: 'Settle The Ash',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: adjustedAshMantle,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1.45,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', adjustedAshMantle.name, 1),
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
