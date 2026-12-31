import { Technique } from '../../../../../../types';
import { meteorDelay } from '../../../celestial';

import icon from '../../../../../../assets/techniques/celestial/RefusaltoFall.png';

export const refusalToFall: Technique = {
  name: 'Refusal to Fall',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  dropletCost: 1,
  tooltip:
    'Remove a stack from each <name>Meteor</name> with more than one stack. <name>Meteors</name> deal <num>50%</num> more damage for each stack they’ve lost this way.',
  effects: [
    {
      kind: 'trigger',
      triggerKey: meteorDelay,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
