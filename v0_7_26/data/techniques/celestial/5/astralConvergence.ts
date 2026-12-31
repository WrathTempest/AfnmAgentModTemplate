import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { lunarAttunement, moonlight, solarAttunement, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/astralConvergence.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const astralConvergence: Technique = {
  name: 'Astral Convergence',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  costs: [
    {
      buff: sunlight,
      amount: 1,
    },
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  tooltip: `Average the stacks of your <name>Sunlight</name> and <name>Moonlight</name>. Then gain {[4].amount} of <name>${solarAttunement.name}</name> and <name>${lunarAttunement.name}</name>.`,
  effects: [
    {
      kind: 'consumeSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: sunlight.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `(original_${flag(sunlight.name)} + original_${flag(moonlight.name)}) * 0.5`,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `(original_${flag(sunlight.name)} + original_${flag(moonlight.name)}) * 0.5`,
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
      kind: 'buffSelf',
      buff: lunarAttunement,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Attunement', 1),
  },
};
