import { Technique } from '../../../../types';
import { meteor } from '../celestial';

import icon from '../../../../assets/techniques/celestial/CallMeteor.png';

export const callMeteor: Technique = {
  name: 'Call Meteor',
  icon: icon,
  type: 'celestial',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: meteor,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
