import { Technique } from '../../../../types/technique';
import { deadlyFocus } from '../deadlyFocus';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/visualiseVictory.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const visualiseVictory: Technique = {
  name: 'Visualise Victory',
  icon: icon,
  type: 'fist',
  realm: 'meridianOpening',
  costs: [
    {
      buff: flow,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', deadlyFocus.name, 3),
  },
};
