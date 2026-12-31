import { conflagrationVfx } from '../../../vfx/signatures/conflagration';
import { Technique } from '../../../../types';
import { createCostUpgradeMap, createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedMergedFlame } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/Conflagration.png';

export const conflagration: Technique = {
  vfx: [conflagrationVfx],
  name: 'Conflagration',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  requirements: [
    {
      buff: adjustedMergedFlame,
      amount: 10,
      upgradeKey: 'stacks',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.25,
        stat: 'power',
        scaling: adjustedMergedFlame.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: adjustedMergedFlame,
      amount: {
        value: 10,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createCostUpgradeMap('stacks', 'empowered', adjustedMergedFlame.name, -1),
    power: createPowerUpgradeMap('power', 'transcendent'),
  },
};
