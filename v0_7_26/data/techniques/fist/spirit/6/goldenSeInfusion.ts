import { Technique } from '../../../../../types';
import iconAsset from '../../../../../assets/techniques/fist/GoldenSeInfusion.png';
import { goldenSeInfusionBuff } from '../../goldenSeInfusionBuff';

export const goldenSeInfusion: Technique = {
  name: 'Golden Se Infusion',
  icon: iconAsset,
  type: 'fist',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: goldenSeInfusionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
