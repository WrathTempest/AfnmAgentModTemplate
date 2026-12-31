import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { metalShard, puppetFlag } from '../../weapon';
import puppetSalvageIconAsset from '../../../../../assets/techniques/weapon/PuppetSalvage.png';

const buff: Buff = {
  name: 'Puppet Salvage',
  icon: puppetSalvageIconAsset,
  canStack: true,
  stats: undefined,
  tooltip: `When a <name>Puppet</name> is destroyed consume a stack to repair all <name>Puppets</name> by {repair.amount} and gain {triggered.[0].buffSelf.amount} of <name>${metalShard.name}</name>.`,
  type: 'weapon',
  triggeredBuffEffects: [
    {
      trigger: 'puppetDestroyed',
      effects: [
        {
          kind: 'repair',
          amount: {
            value: 3.5,
            stat: 'power',
          },
          rule: 'all',
          group: puppetFlag,
        },
        {
          kind: 'buffSelf',
          buff: metalShard,
          amount: {
            value: 7,
            stat: undefined,
            upgradeKey: 'shards',
          },
        },
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const puppetSalvage: Technique = {
  name: 'Puppet Salvage',
  icon: puppetSalvageIconAsset,
  type: 'weapon',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: buff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    shards: createUpgradeMapSimple(
      'shards',
      'resplendent',
      `Increase <name>${metalShard.name}s</name> recovered by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 2,
      },
    ),
    stacks: createStacksUpgradeMap('stacks', 'resplendent', buff.name, 1),
  },
};
