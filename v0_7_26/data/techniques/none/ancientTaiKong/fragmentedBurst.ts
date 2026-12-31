import { Technique } from '../../../../types';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { adjustedFuelTheFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/FragmentedBurst.png';

export const fragmentedBurst: Technique = {
  name: 'Fragmented Burst',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'target.' + adjustedFuelTheFlame.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: adjustedFuelTheFlame,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', adjustedFuelTheFlame.name, 1),
    power: createPowerUpgradeMap('power', 'transcendent'),
  },
};
