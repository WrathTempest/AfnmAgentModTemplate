import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import {
  dancingWeaponFlag,
  metalFragment,
  metalShard,
  puppetFlag,
  puppetPolarizationAbsorbEqn,
} from '../weapon';

import { create30PercentUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/weapon/UnstableWeaponlord.png';
import unstableWeaponlordAttackImageAsset from '../../../../assets/techniques/weapon/UnstableWeaponlord-attack.png';

const unstableWeaponlord: Buff = {
  name: 'Unstable Weaponlord',
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  guardianIntercept: {
    percent: {
      value: 10,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 4.5, stat: 'power', upgradeKey: 'maxhp' },
  },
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
    {
      kind: 'damage',
      amount: {
        value: 0.09,
        stat: 'power',
        scaling: dancingWeaponFlag,
        upgradeKey: 'power',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    attackImage: { image: unstableWeaponlordAttackImageAsset },
    position: 'guardian',
  },
};

export const forgeUnstableWeaponlord: Technique = {
  vfxPriority: 'featured',
  name: 'Forge Unstable Weaponlord',
  icon: icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 6,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: unstableWeaponlord,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createDamageUpgradeMap('power', 'empowered'),
    intercept: create30PercentUpgradeMap(
      'intercept',
      'resplendent',
      'Increase damage intercepted by <num>{change}%</num>',
    ),
    maxhp: create30PercentUpgradeMap(
      'maxhp',
      'resplendent',
      'Increase puppet health by <num>{change}%</num>',
    ),
  },
};
