import { eclipticAnnihilationVfx } from '../../../vfx/signatures/eclipse';
import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/eclipticAnnihiliation.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const eclipticAnnihilation: Technique = {
  vfx: [eclipticAnnihilationVfx],
  name: 'Ecliptic Annihilation',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  tooltip:
    'Deal {damage.amount} damage per <name>Sunlight</name> and <name>Moonlight</name> then remove all <name>Sunlight</name> and <name>Moonlight</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        scaling: moonlight.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        scaling: sunlight.name,
        upgradeKey: 'power',
      },
    },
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
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
