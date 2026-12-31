import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedAshMantle } from './sharedTaiKongBuffs';
import iconAsset from '../../../../assets/techniques/taiKong/AshenBurst.png';

export const ashenBurst: Technique = {
  name: 'Ashen Burst',
  icon: iconAsset,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  requirements: [
    {
      buff: adjustedAshMantle,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
        scaling: adjustedAshMantle.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: adjustedAshMantle,
      amount: {
        value: 1,
        stat: undefined,
        scaling: adjustedAshMantle.name,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'transcendent'),
  },
};
