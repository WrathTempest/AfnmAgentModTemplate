import { Buff, Technique } from '../../../../../types';
import { rot, seedBloom } from '../../blossom';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/decayingSeeds.png';

export const decayingSeedsBuff: Buff = {
  name: 'Decaying Seeds',
  icon,
  type: 'blossom',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'When a <name>Seed</name> blooms, gain {triggered.buffSelf.amount} of {triggered.buffSelf.buff}. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: seedBloom,
      effects: [{ kind: 'buffSelf', buff: rot, amount: { value: 1, stat: undefined } }],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const decayingSeeds: Technique = {
  name: 'Decaying Seeds',
  icon,
  type: 'blossom',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: decayingSeedsBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', decayingSeedsBuff.name, 1),
  },
};
