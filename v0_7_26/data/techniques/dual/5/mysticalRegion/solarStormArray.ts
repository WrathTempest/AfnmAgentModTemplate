import { Technique } from '../../../../../types';
import { moonlight, sunlight } from '../../../celestial/celestial';
import { blizzardAspect, thunderAspect } from '../../../cloud/cloud';
import { createMaxIncreaseUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/solarStormArray.png';

export const solarStormArray: Technique = {
  name: 'Solar Storm Array',
  icon: icon,
  type: ['cloud', 'celestial'],
  realm: 'pillarCreation',
  tooltip:
    'Gain <name>Thunder</name> equal to your <name>Sunlight</name> stacks (Maximum of {[0].max}). Gain <name>Blizzard</name> equal to your <name>Moonlight</name> stacks (Maximum of {[1].max}).',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
        max: {
          value: 10,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
        max: {
          value: 10,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap(
      'maxStacks',
      'empowered',
      [thunderAspect.name, blizzardAspect.name],
      3,
    ),
  },
};
