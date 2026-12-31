import { Technique } from '../../../../../types';
import { frozenStormBuff } from '../../cloud';

export const frozenStorm: Technique = {
  name: 'Frozen Storm',
  icon: frozenStormBuff.icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: frozenStormBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
