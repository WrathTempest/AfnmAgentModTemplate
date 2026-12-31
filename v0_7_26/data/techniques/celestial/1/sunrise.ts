import { Technique } from '../../../../types/technique';
import { celestialRotation, moonlight, solarAttunement, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/sunlight.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const sunrise: Technique = {
  name: 'Sunrise',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: solarAttunement,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'attuneStacks',
      },
    },
    {
      kind: 'convertSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(moonlight.name)} > 0`,
      },
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', sunlight.name, 1),
    attuneStacks: createStacksUpgradeMap('attuneStacks', 'empowered', solarAttunement.name, 1),
  },
};
