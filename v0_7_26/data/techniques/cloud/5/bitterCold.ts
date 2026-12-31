import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, blizzardAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/bitterCold.png';
import { createStacksInflictedUpgradeMap } from '../../mastery/createUpgradeMap';

const bitterColdDebuff: Buff = {
  name: 'Bitter Cold',
  icon: icon,
  canStack: true,
  type: 'cloud',
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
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

export const bitterCold: Technique = {
  name: 'Bitter Cold',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: bitterColdDebuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', bitterColdDebuff.name, 1),
  },
};
