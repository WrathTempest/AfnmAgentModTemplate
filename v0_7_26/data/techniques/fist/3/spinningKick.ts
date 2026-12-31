import { Technique } from '../../../../types/technique';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/spinningKick.png';
import {
  createDamageUpgradeMap,
  createTemporaryHealthUpgradeMap,
} from '../../mastery/createUpgradeMap';
import { Buff } from '../../../../types';

const spinningKickBuff: Buff = {
  name: 'Spinning Kick',
  icon,
  canStack: false,
  effectHint: 'Marker to track if the last technique was Spinning Kick.',
  stats: undefined,
  stacks: 1,
};

export const momentum: Buff = {
  name: 'Momentum',
  icon,
  canStack: true,
  maxStacks: 8,
  stats: {
    power: {
      value: 0.5,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 4,
        stat: 'power',
      },
    },
  },
  tooltip: 'Removed after the next technique if the technique was not <name>Spinning Kick</name>.',
  afterTechniqueEffects: [
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: spinningKickBuff,
        count: 0,
        mode: 'equal',
        hideBuff: true,
      },
    },
    {
      kind: 'consumeSelf',
      buff: spinningKickBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
  ],
  stacks: 1,
};

export const spinningKick: Technique = {
  name: 'Spinning Kick',
  icon: icon,
  type: 'fist',
  realm: 'qiCondensation',
  costs: [
    {
      buff: flow,
      amount: 1,
    },
  ],
  maxInstances: 4,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.88,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.88,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      buff: spinningKickBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'buffSelf',
      buff: momentum,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createDamageUpgradeMap('power', 'empowered'),
    barrier: createTemporaryHealthUpgradeMap('barrier', 'empowered'),
  },
};
