import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { lunarAttunement, solarAttunement } from '../celestial';

import icon from '../../../../assets/techniques/celestial/stellarAttunement.png';

export const stellarAttunement: Technique = {
  name: 'Stellar Attunement',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Stellar Attunement',
        icon: icon,
        canStack: false,
        tooltip:
          'Boost multiplied by your <name>Solar Attunement</name> plus <name>Lunar Attunement</name>',
        stats: {
          celestialBoost: {
            value: 5,
            stat: undefined,
            eqn: `${flag(solarAttunement.name)} + ${flag(lunarAttunement.name)}`,
            upgradeKey: 'buffPower',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    buffPower: createUpgradeMapSimple(
      'buffPower',
      'resplendent',
      `Increase boost by a further <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 1,
        incandescent: 2,
        transcendent: 3,
      },
      (value: number) => Math.floor(value),
    ),
  },
};
