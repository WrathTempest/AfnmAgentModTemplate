import { harmonicAnnihilationVfx } from '../../../vfx/signatures/eclipse';
import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/harmonicAnnihilation.png';

export const harmonicAnnihilation: Technique = {
  vfx: [harmonicAnnihilationVfx],
  name: 'Harmonic Annihilation',
  icon: icon,
  type: 'celestial',
  realm: 'pillarCreation',
  stanceRestriction: 'finisher',
  requirements: [
    {
      buff: sunlight,
      amount: 3,
    },
    {
      buff: moonlight,
      amount: 3,
    },
  ],
  tooltip:
    'If your <name>Sunlight</name> and <name>Moonlight</name> are equal, deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} == ${flag(moonlight.name)}`,
      },
      amount: {
        value: 4.8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
