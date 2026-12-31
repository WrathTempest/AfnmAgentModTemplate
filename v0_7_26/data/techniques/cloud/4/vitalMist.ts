import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, mistAspect } from '../cloud';

import { createStacksUpgradeMap, createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/cloud/vitalMist.png';

const vitalMistBuff: Buff = {
  name: 'Vital Mist',
  icon: icon,
  type: 'cloud',
  canStack: true,
  stats: {
    healingBoost: {
      value: 1,
      stat: undefined,
      scaling: mistAspect.name,
      max: {
        value: 50,
        stat: undefined,
        upgradeKey: 'max',
      },
    },
    overheal: {
      value: 1,
      stat: undefined,
      scaling: mistAspect.name,
      max: {
        value: 50,
        stat: undefined,
        upgradeKey: 'maxOverheal',
      },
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

export const vitalMist: Technique = {
  name: 'Vital Mist',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: vitalMistBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', vitalMistBuff.name, 1),
    max: createUpgradeMapSimple(
      'max',
      'resplendent',
      `Increase maximum healing boost by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
    ),
    maxOverheal: createUpgradeMapSimple(
      'maxOverheal',
      'resplendent',
      `Increase maximum bulwark overheal by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 10,
        incandescent: 15,
        transcendent: 20,
      },
    ),
  },
};
