import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalFragment, metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeAutomaton.png';
import { create30PercentUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';
import forgeAutomatonAttackImageAsset from '../../../../assets/techniques/weapon/forgeAutomaton-attack.png';

const unstableAutomaton: Buff = {
  name: 'Unstable Automaton',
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
    maxHp: { value: 3.5, stat: 'power', upgradeKey: 'maxhp' },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.22,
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
    attackImage: { image: forgeAutomatonAttackImageAsset },
    position: 'guardian',
  },
};

export const forgeUnstableAutomaton: Technique = {
  vfxPriority: 'featured',
  name: 'Forge Unstable Automaton',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: unstableAutomaton,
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
