import { Buff, Technique } from '../../../../types';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';
import { metalShard } from '../weapon';
import reflectiveReforgingIconAsset from '../../../../assets/techniques/weapon/ReflectiveReforging.png';

const reflectiveReforgingBuff: Buff = {
  name: 'Reflective Reforging',
  icon: reflectiveReforgingIconAsset,
  canStack: true,
  type: 'weapon',
  stats: {
    barrierBoost: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 40,
        stat: undefined,
        upgradeKey: 'barrierBoost',
      },
    },
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 40,
        stat: undefined,
        upgradeKey: 'barrierMitigation',
      },
    },
  },
  stacks: 1,
};

export const reflectiveReforging: Technique = {
  name: 'Reflective Reforging',
  icon: reflectiveReforgingIconAsset,
  type: 'weapon',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  costs: [
    {
      buff: metalShard,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: reflectiveReforgingBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    barrierBoost: createUpgradeMapSimple(
      'barrierBoost',
      'resplendent',
      `Increase barrier boost cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
      (value: number) => value,
    ),
    barrierMitigation: createUpgradeMapSimple(
      'barrierMitigation',
      'resplendent',
      `Increase barrier effectiveness cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
      (value: number) => value,
    ),
  },
};
