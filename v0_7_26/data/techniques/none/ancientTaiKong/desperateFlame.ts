import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedWanderingFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/DesperateFlame.png';

export const desperateFlame: Technique = {
  name: 'Desperate Flame',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
        scaling: 'target.' + adjustedWanderingFlame.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: adjustedWanderingFlame,
      amount: {
        value: 1,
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
