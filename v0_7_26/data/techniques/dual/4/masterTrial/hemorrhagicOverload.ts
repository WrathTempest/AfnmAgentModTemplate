import { Technique } from '../../../../../types/technique';

import icon from '../../../../../assets/techniques/dual/hemorrhagicOverload.png';
import { createStacksUpgradeMap, createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import { Buff } from '../../../../../types/buff';
import { bloodCorruption, bloodReinforcement } from '../../../blood/blood';
import { flow } from '../../../fist/flow';

const hemorrhagicOverloadBuff: Buff = {
  name: 'Hemorrhagic Overload',
  icon: icon,
  canStack: true,
  stats: {
    dr: {
      value: 30,
      stat: undefined,
      upgradeKey: 'drBuff',
    },
    power: {
      value: 0.3,
      stat: 'power',
      upgradeKey: 'powerBuff',
    },
  },
  beforeTechniqueEffects: [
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

export const hemorrhagicOverload: Technique = {
  name: 'Hemorrhagic Overload',
  icon: icon,
  type: ['fist', 'blood'],
  realm: 'coreFormation',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'flowStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'reinforcementStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: hemorrhagicOverloadBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplyByStanceLength: true,
      },
    },
  ],
  upgradeMasteries: {
    drBuff: createUpgradeMapStepped(
      'drBuff',
      'empowered',
      'Increase damage resistance by <num>{change}%</num>',
      15,
    ),
    powerBuff: createUpgradeMapStepped(
      'power',
      'empowered',
      'Increase power bonus by <num>{change}%</num>',
      0.15,
      false,
      (value) => Math.floor(value * 100),
    ),
    flowStacks: createStacksUpgradeMap('flowStacks', 'empowered', flow.name, 3),
    reinforcementStacks: createStacksUpgradeMap(
      'reinforcementStacks',
      'empowered',
      bloodReinforcement.name,
      3,
    ),
  },
};
