import { nightfallVfx } from '../../../vfx/signatures/nightfall';
import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/nightfall.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const nightfall: Technique = {
  vfx: [nightfallVfx],
  name: 'Nightfall',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
    {
      buff: sunlight,
      mode: 'equal',
      amount: 0,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', moonlight.name, 2),
  },
};
