import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/heavenPiercingRods.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const heavenPiercingRodsBuff: Buff = {
  name: 'Heaven-Piercing Rods',
  icon,
  type: 'celestial',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    '<name>Celestial Rod</name> impacts deal <num>30%</num> more damage. In addition, each impact first deals an additional hit of <name>Disruption Damage</name> at <num>50%</num> of this increased damage. At the end of each round lose a stack.',
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const heavenPiercingRods: Technique = {
  name: 'Heaven-Piercing Rods',
  icon,
  type: 'celestial',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: heavenPiercingRodsBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', heavenPiercingRodsBuff.name, 1),
  },
};
