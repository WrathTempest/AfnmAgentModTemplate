import { Technique } from '../../../../types';
import { ironBlossom, razorBlossom, rot } from '../blossom';
import { flag } from '../../../../util/flag';

import icon from '../../../../assets/techniques/blossom/lifeFromDecay.png';

export const lifeFromDecay: Technique = {
  name: 'Life from Decay',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  requirements: [
    {
      buff: rot,
      amount: 2,
    },
  ],
  tooltip:
    'Consume all <name>Rot</name>, and gain <num>1</num> stack of <name>Razor Blossom</name> and <name>Iron Blossom</name> per <num>2</num> stacks of <name>Rot</name> consumed.',
  effects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(rot.name)} / 2)`,
      },
    },
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(rot.name)} / 2)`,
      },
    },
    {
      kind: 'consumeSelf',
      buff: rot,
      amount: {
        value: 1,
        stat: undefined,
        scaling: rot.name,
      },
    },
  ],
};
