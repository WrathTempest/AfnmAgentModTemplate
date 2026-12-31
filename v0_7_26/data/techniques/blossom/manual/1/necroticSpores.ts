import { Buff, Technique } from '../../../../../types';
import { sporeBuffType, sporeScaling } from '../../blossom';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blossom/necroticSpores.png';

export const necroticSporesBuff: Buff = {
  name: 'Necrotic Spores',
  icon,
  type: 'blossom',
  buffType: sporeBuffType,
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'After each technique take {afterTechnique.damageSelf.amount} damage per stack. At the end of each round lose <num>half</num> the stacks.',
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
        upgradeKey: 'power',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
};

export const necroticSpores: Technique = {
  name: 'Necrotic Spores',
  icon,
  type: 'blossom',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  tooltip:
    'Inflict {buffTarget.amount} of {buffTarget.buff} per <num>30</num> stacks of any <name>Fungal</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: necroticSporesBuff,
      amount: { value: 1, stat: undefined, eqn: sporeScaling },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
