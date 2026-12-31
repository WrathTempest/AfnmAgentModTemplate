import { Buff, Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { ironBlossom } from '../blossom';

import icon from '../../../../assets/techniques/blossom/crushingUndergrowth.png';

const crushingUndergrowthBuff: Buff = {
  name: 'Crushing Undergrowth',
  icon: icon,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.09,
        stat: 'power',
        scaling: ironBlossom.name,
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
  stacks: 1,
};

export const crushingUndergrowth: Technique = {
  name: 'Crushing Undergrowth',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: crushingUndergrowthBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', crushingUndergrowthBuff.name, 1),
  },
};
