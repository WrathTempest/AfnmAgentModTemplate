import { depravedVfx } from '../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReinforcement, bloodReservoir } from '../blood';

import icon from '../../../../assets/techniques/blood/depravedCulmination.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const depravedCulmination: Technique = {
  vfx: [depravedVfx],
  name: 'Depraved Culmination',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 1,
    },
  ],
  tooltip:
    'Deal {damage.amount} damage for each <name>Blood Corruption</name> that would deal damage to you this round.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        // Mirror the clamp Blood Corruption uses on its own formula (#11613).
        eqn: `max(0, ${flag(bloodCorruption.name)} - ${flag(bloodReinforcement.name)} - floor(${flag(bloodReservoir.name)} / 5))`,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
