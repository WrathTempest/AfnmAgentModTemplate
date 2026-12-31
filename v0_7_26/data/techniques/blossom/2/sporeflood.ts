import { Buff, Technique } from '../../../../types';
import { sporefloodName } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import icon from '../../../../assets/techniques/blossom/sporeflood.png';

export const sporefloodBuff: Buff = {
  name: sporefloodName,
  icon,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'Your <name>Fungals</name> grow <num>twice</num> as fast, but for <num>triple</num> the <name>Rot</name> cost. At the end of each round lose a stack.',
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const sporeflood: Technique = {
  name: sporefloodName,
  icon,
  type: 'blossom',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: sporefloodBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', sporefloodName, 1),
  },
};
