import { Technique } from '../../../../types';
import { stabilisedInfusion } from '../stabilisedInfusion';

import icon from '../../../../assets/techniques/fist/StabiliseInfusions.png';

export const stabiliseInfusions: Technique = {
  name: 'Stabilise Infusions',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: stabilisedInfusion,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
