import { Technique } from '../../../../../types/technique';
import { Buff } from '../../../../../types/buff';

import icon from '../../../../../assets/techniques/dual/cosmicVine.png';

import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { fragrantBlossom, ironBlossom, razorBlossom } from '../../../blossom/blossom';
import { sunlight, moonlight } from '../../../celestial/celestial';

const cosmicVineBuff: Buff = {
  name: 'Cosmic Vine',
  icon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      condition: {
        kind: 'buff',
        buff: sunlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: ironBlossom,
      condition: {
        kind: 'buff',
        buff: moonlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  tooltip: `After each technique if there is <name>${sunlight.name}</name> gain <num>1</num> stack of <name>Razor Blossom</name> and if there is <name>${moonlight.name}</name> gain <num>1</num> stack of <name>Iron Blossom</name>. At the end of each round lose a stack.`,
  stacks: 1,
};

export const cosmicVine: Technique = {
  name: 'Cosmic Vine',
  icon,
  type: ['blossom', 'celestial'],
  realm: 'coreFormation',
  costs: [
    {
      buff: fragrantBlossom,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: cosmicVineBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', cosmicVineBuff.name, 1),
  },
};
