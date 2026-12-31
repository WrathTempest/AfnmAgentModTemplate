import { fragrantVfx } from '../../../../../vfx/techniques/fragrant';
import { Technique } from '../../../../../../types';
import { fungalBuffType, rot } from '../../../blossom';

import icon from '../../../../../../assets/techniques/blossom/fungalHeart.png';
import iconBig from '../../../../../../assets/techniques/blossom/fungalheartBig.png';
import { flag } from '../../../../../../util/flag';

export const fungalHeart: Technique = {
  name: 'Fungal Heart',
  icon: icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  dropletCost: 3,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfx: [fragrantVfx],
        name: 'Fungal Heart',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip: `Before each technique, consume <num>1</num> <name>Rot</name> to grow all other <name>Fungals</name> by <num>1</num> stack.`,
        beforeTechniqueEffects: [
          {
            kind: 'modifyBuffGroup',
            condition: {
              kind: 'condition',
              condition: `${flag(rot.name)} > 0`,
            },
            group: fungalBuffType,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'consumeSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(rot.name)} > 0`,
            },
            buff: rot,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
        combatImage: {
          position: 'ground',
          image: iconBig,
          scale: 1,
        },
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
