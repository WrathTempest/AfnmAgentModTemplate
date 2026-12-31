import { weaponVfx } from '../../../vfx/techniques/weapon';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/igniteFurnace.png';

const blazingFurnace: Buff = {
  vfx: [weaponVfx],
  name: 'Blazing Furnace',
  icon: icon,
  canStack: false,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'ground',
  },
};

export const igniteFurnace: Technique = {
  name: 'Ignite Furnace',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: blazingFurnace,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
