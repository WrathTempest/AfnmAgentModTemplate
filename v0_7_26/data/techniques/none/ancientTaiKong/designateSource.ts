import { Technique } from '../../../../types';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { adjustedFuelTheFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/DesignateSource.png';

export const designateSource: Technique = {
  name: 'Designate Source',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffTarget',
      buff: adjustedFuelTheFlame,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', adjustedFuelTheFlame.name, 1),
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
