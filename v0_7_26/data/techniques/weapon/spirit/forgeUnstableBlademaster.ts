import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeBlademaster.png';
import { create30PercentUpgradeMap, createDamageUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';
import forgeBlademasterAttackImageAsset from '../../../../assets/techniques/weapon/forgeBlademaster-attack.png';

const unstableBlademaster: Buff = {
  name: 'Unstable Blademaster',
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  isDroplet: true,
  guardianIntercept: {
    percent: {
      value: 20,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 7.2, stat: 'power', upgradeKey: 'maxhp' },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        upgradeKey: 'power',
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
    attackImage: { image: forgeBlademasterAttackImageAsset },
    position: 'guardian',
  },
};

const spiritOfTheBladeMaster: Buff = {
  name: "Blademaster's Spirit",
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  stacks: 1,
  initialState: {
    createCounter: '2',
  },
  tooltip: `If <name>${unstableBlademaster.name}</name> is destroyed, it is resummoned at the start of the round after <num>2</num> rounds.`,
  onRoundStartEffects: [
    {
      kind: 'setState',
      key: 'createCounter',
      condition: {
        kind: 'condition',
        condition: `${flag(unstableBlademaster.name)} == 1`,
      },
      value: {
        value: 0,
        stat: undefined,
      },
    },
    {
      kind: 'setState',
      key: 'createCounter',
      condition: {
        kind: 'condition',
        condition: `${flag(unstableBlademaster.name)} == 0`,
      },
      value: {
        value: 1,
        stat: undefined,
        eqn: 'createCounter + 1',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(unstableBlademaster.name)} == 0 && createCounter >= 2`,
      },
      buff: unstableBlademaster,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const forgeUnstableBlademaster: Technique = {
  name: 'Forge Unstable Blademaster',
  icon: icon,
  type: 'weapon',
  realm: 'pillarCreation',
  dropletCost: 2,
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
      buff: spiritOfTheBladeMaster,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: unstableBlademaster,
      hideBuff: true,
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
