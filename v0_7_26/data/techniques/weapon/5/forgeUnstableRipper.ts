import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../weapon';

import { create30PercentUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/weapon/forgeUnstableRipper.png';
import forgeUnstableRipperAttackImageAsset from '../../../../assets/techniques/weapon/forgeUnstableRipper-attack.png';

const unstableRipper: Buff = {
  name: 'Unstable Ripper',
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
    maxHp: { value: 3.6, stat: 'power', upgradeKey: 'maxhp' },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        upgradeKey: 'power',
      },
      damageType: 'disruption',
    },
    {
      kind: 'damage',
      amount: {
        value: 0.22,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    attackImage: { image: forgeUnstableRipperAttackImageAsset },
    position: 'guardian',
  },
};

export const forgeUnstableRipper: Technique = {
  vfxPriority: 'featured',
  name: 'Forge Unstable Ripper',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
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
      buff: unstableRipper,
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
