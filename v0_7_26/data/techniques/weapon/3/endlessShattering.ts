import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalFragment } from '../weapon';

import icon from '../../../../assets/techniques/weapon/endlessShattering.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const endlessShatteringBuff: Buff = {
  name: 'Endless Shattering',
  icon: icon,
  canStack: false,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const endlessShattering: Technique = {
  name: 'Endless Shattering',
  icon: icon,
  type: 'weapon',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: endlessShatteringBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', metalFragment.name, 1),
  },
};
