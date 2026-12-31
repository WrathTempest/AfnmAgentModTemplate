import { Buff, Technique } from '../../../../../types';
import { sporeBuffType, sporeScaling } from '../../blossom';
import icon from '../../../../../assets/techniques/blossom/debilitatingSpores.png';

export const debilitatingSporesBuff: Buff = {
  name: 'Debilitating Spores',
  icon,
  type: 'blossom',
  buffType: sporeBuffType,
  canStack: true,
  stacks: 1,
  stats: {
    blossomResistance: { value: -1, stat: undefined, scaling: 'stacks' },
    weakness: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 100, stat: undefined },
    },
    vulnerability: { value: 1, stat: undefined, scaling: 'stacks' },
  },
  tooltip: 'At the end of each round lose <num>half</num> the stacks.',
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
};

export const debilitatingSpores: Technique = {
  name: 'Debilitating Spores',
  icon,
  type: 'blossom',
  realm: 'coreFormation',
  disableCrystalDrop: true,
  tooltip:
    'Inflict {buffTarget.amount} of {buffTarget.buff} per <num>30</num> stacks of any <name>Fungal</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: debilitatingSporesBuff,
      amount: { value: 1, stat: undefined, eqn: sporeScaling },
    },
  ],
};
