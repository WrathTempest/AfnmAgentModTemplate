import { weaponVfx } from '../../../vfx/techniques/weapon';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { dancingWeaponFlag, metalFragment } from '../weapon';

import icon from '../../../../assets/techniques/weapon/spinGrinder.png';

const metalGrinder: Buff = {
  vfx: [weaponVfx],
  name: 'Metal Grinder',
  icon: icon,
  canStack: false,
  stats: undefined,
  beforeTechniqueEffects: [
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
  stacks: 1,
  combatImage: {
    position: 'ground',
    image: icon,
  },
};

export const spinGrinder: Technique = {
  name: 'Forge Grinder',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: metalGrinder,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
