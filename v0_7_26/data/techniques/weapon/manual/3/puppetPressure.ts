import { Buff, Technique } from '../../../../../types';
import { metalShard, puppetFlag } from '../../weapon';
import puppetPressureIconAsset from '../../../../../assets/techniques/weapon/puppetPressure.png';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

const armyDebuff: Buff = {
  name: `Automaton Suppression`,
  icon: puppetPressureIconAsset,
  canStack: true,
  stats: {
    weaponResistance: {
      value: -5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: -35,
        stat: undefined,
        upgradeKey: 'maxPuppetDebuff',
      },
    },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
  type: 'weapon',
};

const persistentBuff: Buff = {
  name: 'Puppet Pressure',
  icon: puppetPressureIconAsset,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffTarget',
      buff: armyDebuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: puppetFlag,
      },
    },
  ],
  stacks: 1,
  type: 'weapon',
};

export const puppetPressure: Technique = {
  name: `Puppet Pressure`,
  icon: puppetPressureIconAsset,
  type: 'weapon',
  realm: 'qiCondensation',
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
      buff: persistentBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    maxPuppetDebuff: createUpgradeMapSimple(
      'maxPuppetDebuff',
      'incandescent',
      `Increase maximum debuff by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: -5,
        transcendent: -10,
      },
      (change: number) => change * -1,
    ),
  },
};
