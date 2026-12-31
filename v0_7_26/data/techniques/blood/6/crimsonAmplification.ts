import { Technique } from '../../../../types';
import { amplificationType, bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/CrimsonAmplification.png';

export const crimsonAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Crimson Amplification',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.9,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Crimson Amplification',
        icon: icon,
        canStack: false,
        buffType: amplificationType,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: bloodCorruption.name,
          },
          vulnerability: {
            value: 10,
            stat: undefined,
            scaling: bloodCorruption.name,
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
  ],
};
