import { Technique } from '../../../../types/technique';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';
import { transcendentFocus } from '../transcendentFocus';

export const transcendFocus: Technique = {
  name: 'Transcend Focus',
  displayName: 'Transcendent Focus',
  icon: transcendentFocus.icon,
  type: 'fist',
  realm: 'coreFormation',
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: transcendentFocus,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', transcendentFocus.name, 1),
  },
};
