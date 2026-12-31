import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { clouds, monsoonAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/deluge.png';
import { createStacksInflictedUpgradeMap } from '../../mastery/createUpgradeMap';

const delugeDebuff: Buff = {
  name: 'Deluge',
  icon: icon,
  canStack: true,
  type: 'cloud',
  stats: {
    weakness: {
      value: 15,
      stat: undefined,
    },
    vulnerability: {
      value: 15,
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

export const deluge: Technique = {
  name: 'Deluge',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: delugeDebuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', delugeDebuff.name, 1),
  },
};
