import { Buff, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { fragrantBlossom, seedBloomComplete } from '../blossom';
import seedCycleIconAsset from '../../../../assets/techniques/blossom/SeedCycle.png';

const buff: Buff = {
  name: 'Seed Cycle',
  icon: seedCycleIconAsset,
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip: `When a type of <name>Seed</name> finishes blooming, consume <num>8</num> stacks of <name>${fragrantBlossom.name}</name> to replant <num>1</num> stack of that seed type. At the end of each round lose a stack.`,
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: seedBloomComplete,
      effects: [
        {
          kind: 'defer',
          condition: {
            kind: 'condition',
            condition: `${flag(fragrantBlossom.name)} >= 8`,
          },
          effects: [
            {
              kind: 'buffSelf',
              buff: { kind: 'triggerSource' },
              amount: { value: 1, stat: undefined },
            },
          ],
        },
        {
          kind: 'consumeSelf',
          buff: fragrantBlossom,
          amount: { value: 8, stat: undefined },
          condition: {
            kind: 'condition',
            condition: `${flag(fragrantBlossom.name)} >= 8`,
          },
        },
      ],
    },
  ],
};

export const seedCycle: Technique = {
  name: 'Seed Cycle',
  icon: seedCycleIconAsset,
  type: 'blossom',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', buff.name, 1),
  },
};
