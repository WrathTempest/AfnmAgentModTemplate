import { Technique } from '../../../../../types';
import { bloodEcho } from '../../../blood/bloodEcho';
import { clouds, thunderAspect } from '../../../cloud/cloud';
import iconAsset from '../../../../../assets/techniques/cloud/OzoneExudation.png';

export const ozoneExudation: Technique = {
  name: 'Ozone Exudation',
  icon: iconAsset,
  type: ['cloud', 'blood'],
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: bloodEcho,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 2,
          increment: 1,
          additiveEqn: '1',
          stat: undefined,
          scaling: thunderAspect.name,
          buff: thunderAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};
