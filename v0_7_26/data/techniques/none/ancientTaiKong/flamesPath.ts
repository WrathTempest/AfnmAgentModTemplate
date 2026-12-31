import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedWanderingFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/FlamesPath.png';

export const flamesPath: Technique = {
  name: "Flame's Path",
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.666,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: adjustedWanderingFlame,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', adjustedWanderingFlame.name, 1),
  },
};
