import { Technique } from '../../../../types';
import { eternalMoonlight, eternalSunlight, meteor } from '../celestial';

import icon from '../../../../assets/techniques/celestial/TerminalImpact.png';

export const terminalImpact: Technique = {
  vfxPriority: 'featured',
  name: 'Terminal Impact',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  costs: [
    {
      buff: eternalSunlight,
      amount: 1,
    },
    {
      buff: eternalMoonlight,
      amount: 1,
    },
  ],
  tooltip:
    'For each meteor you have with <num>3</num> stacks, gain a new <name>Meteor</name> with <num>1</num> stack (Maximum of <num>9</num>).',
  effects: [
    {
      kind: 'buffSelf',
      buff: meteor,
      amount: {
        value: 1,
        stat: undefined,
      },
      instances: {
        value: 1,
        stat: undefined,
        eqn: 'instances_Meteor_3',
        max: {
          value: 9,
          stat: undefined,
        },
      },
    },
  ],
};
