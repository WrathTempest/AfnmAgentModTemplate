import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { deadlyFocus } from '../../deadlyFocus';
import techIcon from '../../../../../assets/techniques/fist/FocusedMind.png';

const critBuff: Buff = {
  name: 'Focused Mind',
  icon: techIcon,
  canStack: true,
  type: 'fist',
  stats: {
    critchance: {
      value: 5,
      stat: undefined,
      upgradeKey: 'critchance',
    },
    critmultiplier: {
      value: 30,
      stat: undefined,
      upgradeKey: 'critmult',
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
  maxStacks: 10,
};

export const focusedMind: Technique = {
  name: 'Focused Mind',
  icon: techIcon,
  type: 'fist',
  realm: 'bodyForging',
  requirements: [
    {
      buff: deadlyFocus,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: critBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', critBuff.name, 1),
  },
  disableCrystalDrop: true,
};
