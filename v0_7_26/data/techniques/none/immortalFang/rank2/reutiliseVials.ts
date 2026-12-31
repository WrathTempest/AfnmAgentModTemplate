import { Technique } from '../../../../../types';

import icon from '../../../../../assets/techniques/none/reutiliseVials.png';
import { qiVial } from '../qiVial';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const reutiliseVials: Technique = {
  name: 'Reutilise Vials',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'coreFormation',
  costs: [
    {
      buff: qiVial,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Reutilise Vials',
        icon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: qiVial,
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Reutilise Vials', 1),
  },
};
