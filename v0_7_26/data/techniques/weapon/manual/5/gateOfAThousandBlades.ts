import type { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/weapon/gateOfAThousandBlades.png';
import { bladeGateVfx } from '../../../../vfx/signatures/bladeGate';
import { dancingWeaponFlag } from '../../weapon';

const totalWeaponTemper = 'Total Weapon Temper';

export const gateOfAThousandBlades: Technique = {
  name: 'Gate of a Thousand Blades',
  icon,
  type: 'weapon',
  realm: 'pillarCreation',
  dropletCost: 2,
  disableCrystalDrop: true,
  vfx: [bladeGateVfx],
  vfxPriority: 'signature',
  tooltip:
    'Deal {damage.amount} damage for each <name>Dancing Weapon</name> you control. Increase this damage by <num>10%</num> per point of <name>Temper</name> across all your <name>Dancing Weapons</name>.',
  effects: [
    {
      kind: 'damage',
      buffStateSum: { group: dancingWeaponFlag, stateKey: 'temper', variable: totalWeaponTemper },
      amount: {
        value: 3,
        stat: 'power',
        scaling: dancingWeaponFlag,
        customScaling: { multiplier: 0.1, scaling: totalWeaponTemper },
      },
    },
  ],
};
