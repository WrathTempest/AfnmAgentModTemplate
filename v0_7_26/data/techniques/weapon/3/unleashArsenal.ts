import { arsenalVfx } from '../../../vfx/signatures/arsenal';
import { Technique } from '../../../../types/technique';

import { dancingWeaponFlag, metalFragment } from '../weapon';

import icon from '../../../../assets/techniques/weapon/unleashArsenal.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const unleashArsenal: Technique = {
  vfx: [arsenalVfx],
  name: 'Unleash Arsenal',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  tooltip:
    'Deal {damage.amount} damage per <name>Dancing Weapon</name> and gain <num>1</num> <name>Metal Fragment</name> per <name>Dancing Weapon</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.44,
        stat: 'power',
        scaling: dancingWeaponFlag,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
        scaling: dancingWeaponFlag,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
