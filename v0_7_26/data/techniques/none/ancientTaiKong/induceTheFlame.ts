import { Technique } from '../../../../types';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { adjustedBrand } from './sharedTaiKongBuffs';
import icon from '../../../../assets/techniques/buffs/ServiceBrand.png';

export const induceTheFlame: Technique = {
  name: 'Induce The Flame',
  icon: icon,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: adjustedBrand,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', adjustedBrand.name, 1),
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
