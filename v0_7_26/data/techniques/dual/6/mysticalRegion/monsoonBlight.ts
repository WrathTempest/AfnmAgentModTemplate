import { Technique } from '../../../../../types/technique';
import { toxicBlossom } from '../../../blossom/blossom';
import { clouds, monsoonAspect } from '../../../cloud/cloud';

import icon from '../../../../../assets/techniques/dual/MonsoonBlight.png';

export const monsoonBlight: Technique = {
  name: 'Monsoon Blight',
  icon,
  type: ['cloud', 'blossom'],
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: toxicBlossom,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 3,
          increment: 2,
          additiveEqn: '1',
          stat: undefined,
          scaling: monsoonAspect.name,
          buff: monsoonAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};
