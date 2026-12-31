import { Technique } from '../../../../types/technique';
import { eclipseVfx } from '../../../vfx/techniques/eclipse';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/eclipticBlast.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const eclipticBlast: Technique = {
  vfx: [eclipseVfx],
  name: 'Ecliptic Blast',
  icon: icon,
  type: 'celestial',
  realm: 'meridianOpening',
  tooltip: 'Deal {amount} damage per <name>Sunlight</name> and <name>Moonlight</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.06,
        stat: 'power',
        scaling: sunlight.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.06,
        stat: 'power',
        scaling: moonlight.name,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
