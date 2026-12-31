import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { clouds, galeAspect } from '../../cloud';
import attundedWindsIconAsset from '../../../../../assets/techniques/cloud/AttundedWinds.png';

const barrierBuff: Buff = {
  name: 'Attuned Winds',
  icon: attundedWindsIconAsset,
  canStack: true,
  stats: {
    barrierDR: {
      value: 10,
      stat: undefined,
      upgradeKey: 'maxBarrierAmount',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const attunedWinds: Technique = {
  name: 'Attunded Winds',
  displayName: 'Attuned Winds',
  icon: attundedWindsIconAsset,
  type: 'cloud',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: barrierBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      isAdditionalTooltip: true,
      buff: galeAspect,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', barrierBuff.name, 1),
    maxBarrierAmount: createUpgradeMapSimple(
      'maxBarrierAmount',
      'incandescent',
      `Increase <name>Barrier Resistance</name> by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: 2,
        empowered: 4,
        resplendent: 6,
        incandescent: 8,
        transcendent: 10,
      },
    ),
  },
};
