import { weaponVfx } from '../../../vfx/techniques/weapon';
import { Buff, Technique } from '../../../../types';
import { magnetizedMetal, dancingWeaponFlag } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeReinforcementOrb.png';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';

const ReinforcementOrb: Buff = {
  vfx: [weaponVfx],
  name: 'Reinforcement Orb',
  icon: icon,
  canStack: false,
  stats: {
    weaponBoost: {
      value: 10,
      stat: undefined,
      scaling: dancingWeaponFlag,
      upgradeKey: 'weaponBoost',
    },
  },
  tooltip:
    'At the end of each round consume {consumeSelf.amount} of {consumeSelf.buff}. If there is not enough {consumeSelf.buff} to consume, the orb breaks.',
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: magnetizedMetal,
        count: 1,
        mode: 'less',
      },
    },
    {
      kind: 'consumeSelf',
      buff: magnetizedMetal,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  priority: -5,
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'ground',
  },
};

export const forgeReinforcementOrb: Technique = {
  name: 'Forge Reinforcement Orb',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  maxInstances: 1,
  requirements: [
    {
      buff: magnetizedMetal,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: ReinforcementOrb,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    weaponBoost: createUpgradeMapStepped(
      'weaponBoost',
      'resplendent',
      'Increase weapon boost by <num>{change}%</num>',
      5,
    ),
  },
};
