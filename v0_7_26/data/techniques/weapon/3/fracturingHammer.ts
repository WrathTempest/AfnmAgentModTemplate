import { hammerVfx } from '../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/fracturingHammer.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const fracturingHammer: Technique = {
  vfx: [hammerVfx],
  name: 'Fracturing Hammer',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  stanceRestriction: 'finisher',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
  },
};
