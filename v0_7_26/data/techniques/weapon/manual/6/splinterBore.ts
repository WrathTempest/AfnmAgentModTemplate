import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/weapon/twinFragmentCannon.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const splinterBoreBuff: Buff = {
  name: 'Splinter Bore',
  icon,
  type: 'weapon',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Fragment Cannon</name> fires, the damage is increased by <num>5%</num> per fragment consumed in that shot. Additionally, its <name>Metal Shard</name> upkeep is increased by <num>1</num>. At the end of each round lose a stack.',
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};

export const splinterBore: Technique = {
  name: 'Splinter Bore',
  icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: splinterBoreBuff,
      amount: { value: 3, stat: undefined, upgradeKey: 'stacks' },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', splinterBoreBuff.name, 1),
  },
};
