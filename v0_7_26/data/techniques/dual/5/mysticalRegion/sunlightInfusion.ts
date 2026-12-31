import { Technique } from '../../../../../types';
import { ironBlossom, razorBlossom } from '../../../blossom/blossom';
import { sunlight, moonlight, celestialRotation } from '../../../celestial/celestial';
import { createMaxIncreaseUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/sunlightInfusion.png';

export const sunlightInfusion: Technique = {
  name: 'Sunlight Infusion',
  displayName: 'Sunlit Overgrowth',
  icon: icon,
  type: ['blossom', 'celestial'],
  realm: 'pillarCreation',
  tooltip:
    'Double your <name>Razor Blossom</name> and <name>Iron Blossom</name> (Maximum gain of {max} each). Convert all {source} to {target}.',
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: ironBlossom.name,
        max: {
          value: 7,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: razorBlossom.name,
        max: {
          value: 7,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
    {
      kind: 'convertSelf',
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap(
      'maxStacks',
      'empowered',
      [ironBlossom.name, razorBlossom.name],
      3,
    ),
  },
};
