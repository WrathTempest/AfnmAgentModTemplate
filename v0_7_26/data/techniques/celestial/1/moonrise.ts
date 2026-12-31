import { Technique } from '../../../../types/technique';
import { celestialRotation, lunarAttunement, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/moonlight.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const moonrise: Technique = {
  name: 'Moonrise',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  effects: [
    {
      kind: 'buffSelf',
      buff: lunarAttunement,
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
        condition: `${flag(sunlight.name)} > 0`,
      },
      source: sunlight,
      target: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
      triggerKey: celestialRotation,
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', moonlight.name, 1),
    attuneStacks: createStacksUpgradeMap('attuneStacks', 'empowered', lunarAttunement.name, 1),
  },
};
