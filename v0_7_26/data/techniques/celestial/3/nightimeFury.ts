import { Technique } from '../../../../types/technique';
import { celestialRotation, lunarAttunement, moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/nightimeFury.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const nightimeFury: Technique = {
  name: 'Nightime Fury',
  displayName: 'Night-time Fury',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  maxInstances: 1,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: lunarAttunement,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1.15,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', lunarAttunement.name, 1),
  },
};
