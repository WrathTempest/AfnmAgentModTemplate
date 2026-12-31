import { Technique } from '../../../../types/technique';
import { sunlight, moonlight, celestialRotation, solarAttunement } from '../celestial';

import icon from '../../../../assets/techniques/celestial/heavenlyBlast.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const heavenlyBlast: Technique = {
  name: 'Heavenly Blast',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  requirements: [
    {
      buff: sunlight,
      amount: 1,
    },
  ],
  maxInstances: 1,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.75,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: solarAttunement,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', solarAttunement.name, 1),
  },
};
