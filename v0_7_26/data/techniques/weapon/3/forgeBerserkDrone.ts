import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard, puppetFlag, puppetPolarizationAbsorbEqn } from '../weapon';

import icon from '../../../../assets/techniques/weapon/berserkDrone.png';
import {
  create30PercentUpgradeMap,
  createDamageUpgradeMap,
  createStacksUpgradeMap,
} from '../../mastery/createUpgradeMap';
import berserkDroneAttackImageAsset from '../../../../assets/techniques/weapon/berserkDrone-attack.png';

const berserkDrone: Buff = {
  name: 'Berserk Drone',
  icon: icon,
  canStack: false,
  stats: undefined,
  type: 'weapon',
  buffType: puppetFlag,
  additionalTooltip: 'This is a <name>Puppet</name>.',
  guardianIntercept: {
    percent: {
      value: 20,
      stat: undefined,
      additiveEqn: puppetPolarizationAbsorbEqn,
      upgradeKey: 'intercept',
    },
    maxHp: { value: 1.35, stat: 'power', upgradeKey: 'maxhp' },
  },
  tooltip: `After each technique deal {damage.amount} damage.
  <br/>
  If it survives to the end of the round, the drone will collapse into {buffSelf.amount} of {buffSelf.buff}.`,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
  combatImage: {
    image: icon,
    attackImage: { image: berserkDroneAttackImageAsset },
    position: 'guardian',
  },
};

export const forgeBerserkDrone: Technique = {
  name: 'Forge Berserk Drone',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: berserkDrone,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createDamageUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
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
