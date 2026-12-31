import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { fragrantBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/sustainedPlantation.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const sustainedPlantationBuff: Buff = {
  name: 'Sustained Plantation',
  icon: icon,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const sustainedPlantation: Technique = {
  name: 'Sustained Plantation',
  icon: icon,
  type: 'blossom',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sustainedPlantationBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', sustainedPlantationBuff.name, 1),
  },
};
