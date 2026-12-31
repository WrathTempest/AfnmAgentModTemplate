import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalFragment, metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeGuardian.png';
import { create30PercentUpgradeMap, createBarrierUpgradeMap } from '../../mastery/createUpgradeMap';
import forgeGuardianAttackImageAsset from '../../../../assets/techniques/weapon/forgeGuardian-attack.png';

const unstableGuardian: Buff = {
  name: 'Unstable Guardian',
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  guardianIntercept: {
    percent: {
      value: 25,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 6.3, stat: 'power', upgradeKey: 'maxhp' },
  },
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.27,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    attackImage: { image: forgeGuardianAttackImageAsset },
    position: 'guardian',
  },
};

const unstableGuardianOnlyIntercept: Buff = {
  name: 'Unstable Guardian',
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  guardianIntercept: {
    percent: {
      value: 30,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 6.3, stat: 'power', upgradeKey: 'maxhp' },
  },
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    position: 'guardian',
  },
};

export const forgeUnstableGuardian: Technique = {
  vfxPriority: 'featured',
  name: 'Forge Unstable Guardian',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: unstableGuardian,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createBarrierUpgradeMap('power', 'empowered'),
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
    interceptOnly: {
      rarity: 'transcendent',
      mundane: undefined,
      qitouched: undefined,
      empowered: undefined,
      resplendent: undefined,
      incandescent: undefined,
      transcendent: {
        kind: 'overwriteEffects',
        tooltip: 'The puppet no longer provides barrier, but increases its damage interception.',
        newEffects: [
          {
            kind: 'buffSelf',
            buff: unstableGuardianOnlyIntercept,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      },
    },
  },
};
