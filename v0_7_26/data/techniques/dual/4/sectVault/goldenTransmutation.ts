import type { Buff } from '../../../../../types/buff';
import type { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { flow } from '../../../fist/flow';
import {
  create30PercentUpgradeMap,
  createDamageUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { puppetFlag, puppetPolarizationAbsorbEqn } from '../../../weapon/weapon';

import sentinelIcon from '../../../../../assets/techniques/weapon/GoldenSentinel.png';

export const goldenSentinel: Buff = {
  name: 'Golden Sentinel',
  icon: sentinelIcon,
  type: ['weapon', 'fist'],
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  allowMultipleInstances: true,
  maxInstances: 3,
  canStack: false,
  stacks: 1,
  isDroplet: true,
  stats: {
    damageBoost: { value: 15, stat: undefined },
  },
  guardianIntercept: {
    percent: {
      value: 20,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 6.3, stat: 'power', upgradeKey: 'maxhp' },
  },
  tooltip: 'Before each technique deal {damage.amount} damage.',
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power', upgradeKey: 'power' },
    },
  ],
  combatImage: {
    image: sentinelIcon,
    position: 'guardian',
  },
};

export const goldenTransmutation: Technique = {
  vfxPriority: 'featured',
  name: 'Golden Transmutation',
  icon: sentinelIcon,
  type: ['fist', 'weapon'],
  realm: 'coreFormation',
  dropletCost: 2,
  maxInstances: 1,
  disableCrystalDrop: true,
  costs: [{ buff: flow, amount: 9 }],
  tooltip:
    'Destroy your <name>Puppet</name> with the least health. If one is destroyed, gain a <name>Golden Sentinel</name>. You can have up to <num>3</num> <name>Golden Sentinels</name>.',
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: puppetFlag,
      mode: 'lowestHealth',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'trigger',
      triggerKey: 'puppetDestroyed',
      amount: { value: 1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
    {
      kind: 'trigger',
      triggerKey: 'guardianDestroyed',
      amount: { value: 1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
    {
      kind: 'buffSelf',
      buff: goldenSentinel,
      amount: { value: 1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0 && unique_${flag(goldenSentinel.name)} < 3`,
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
