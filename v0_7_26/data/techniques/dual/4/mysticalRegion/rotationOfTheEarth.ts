import { Technique } from '../../../../../types';
import { celestialRotation } from '../../../celestial/celestial';
import { rippleForce } from '../../../fist/rippleForce';

import icon from '../../../../../assets/techniques/dual/rotationOfTheEarth.png';

export const rotationOfTheEarth: Technique = {
  name: 'Rotation Of The Earth',
  icon: icon,
  type: ['celestial', 'fist'],
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Rotation Of The Earth',
        icon: icon,
        canStack: false,
        type: 'celestial',
        stats: undefined,
        tooltip:
          'Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> <name>Ripple Force</name>. Removed at the end of the round.',
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: rippleForce,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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
