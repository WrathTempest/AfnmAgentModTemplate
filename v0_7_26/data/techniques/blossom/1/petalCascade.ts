import { petalCascadeVfx } from '../../../vfx/signatures/petal-cascade';
import { Technique } from '../../../../types/technique';
import { fragrantBlossom, overgrowthBonus } from '../blossom';

import icon from '../../../../assets/techniques/blossom/petalCascade.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const petalCascade: Technique = {
  vfx: [petalCascadeVfx],
  vfxPriority: 'featured',
  name: 'Petal Cascade',
  icon: icon,
  type: 'blossom',
  realm: 'bodyForging',
  tooltip:
    'Deal {[0].amount} damage per {buff}, then consume all {buff}. Damage is increased by <num>50%</num> if you have <num>90</num> stacks of {buff}.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.27,
        stat: 'power',
        scaling: fragrantBlossom.name,
        upgradeKey: 'power',
        eqn: overgrowthBonus(fragrantBlossom.name),
      },
    },
    {
      kind: 'consumeSelf',
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: fragrantBlossom.name,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
