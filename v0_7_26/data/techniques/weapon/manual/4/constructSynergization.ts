import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { dancingWeaponFlag, metalShard, puppetFlag, temperedTrigger } from '../../weapon';
import constructSynergyIconAsset from '../../../../../assets/techniques/weapon/ConstructSynergy.png';

const synergyBuff: Buff = {
  name: 'Construct Synergy',
  icon: constructSynergyIconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `Whenever a <name>Puppet</name> is destroyed add {triggered.[0].trigger.amount} <name>Temper</name> to all your <name>Dancing Weapons</name>.<br>Whenever you <name>Temper</name> your <name>Dancing Weapons</name> repair all <name>Puppets</name> by {repair.amount} health.<br><br>Removed at the end of the round if you have no <name>Puppets</name>, or no <name>Dancing Weapons</name>.`,
  type: 'weapon',
  onRoundEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag(puppetFlag)} == 0 || ${flag(dancingWeaponFlag)} == 0`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: `puppetDestroyed`,
      effects: [
        {
          kind: 'trigger',
          triggerKey: temperedTrigger,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'temperCount',
          },
        },
      ],
    },
    {
      trigger: temperedTrigger,
      effects: [
        {
          kind: 'repair',
          group: puppetFlag,
          rule: 'all',
          amount: {
            value: 0.55,
            stat: 'power',
            upgradeKey: 'puppetHeal',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const constructSynergization: Technique = {
  name: 'Construct Synergization',
  icon: constructSynergyIconAsset,
  type: 'weapon',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  maxInstances: 1,
  costs: [
    {
      buff: metalShard,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: synergyBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    puppetHeal: createUpgradeMapSimple(
      'puppetHeal',
      'resplendent',
      'Increase repair amount by <num>{change}%</num>.',
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 0.1,
        transcendent: 0.2,
      },
      (change) => Math.floor(change * 100),
    ),
    temperCount: createUpgradeMapSimple(
      'temperCount',
      'resplendent',
      'Increase <name>Temper</name> amount by <num>{change}</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: undefined,
        transcendent: 1,
      },
    ),
  },
};
