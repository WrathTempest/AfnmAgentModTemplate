import { Technique } from '../../../../types';
import { aspectType, clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/seedStorm.png';

export const stormSeed: Technique = {
  vfxPriority: 'featured',
  name: 'Storm Seed',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  costs: [
    {
      buff: clouds,
      amount: 6,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Storm Seed',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip: `After each technique add <num>1</num> stack to every <name>Storm Aspect</name> buff currently on you. Removed at the end of the round.`,
        afterTechniqueEffects: [
          {
            kind: 'modifyBuffGroup',
            group: aspectType,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
