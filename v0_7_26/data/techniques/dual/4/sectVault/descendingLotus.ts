import { descendingLotusVfx } from '../../../../vfx/signatures/gapProfiles';
import type { Buff } from '../../../../../types/buff';
import type { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { fungalBuffType, rot } from '../../../blossom/blossom';
import { flow } from '../../../fist/flow';
import { createMaxIncreaseUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/blossom/DescendingLotus.png';

const descendingLotusRotCap = 15;
const descendingLotusRotCapCondition = 'rotGained < count';

export const descendingLotusBuff: Buff = {
  name: 'Descending Lotus',
  icon,
  type: ['blossom', 'fist'],
  canStack: false,
  stats: undefined,
  stacks: 1,
  initialState: { rotGained: '0' },
  tooltip:
    'Each time you deal damage, gain {triggered.[0].buffSelf.amount} of <name>Rot</name>, up to <num>{triggered.[0].condition.count}</num> stacks per round. Removed at the end of the round.',
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'buffSelf',
          buff: rot,
          amount: { value: 1, stat: undefined },
          condition: {
            kind: 'condition',
            condition: descendingLotusRotCapCondition,
            count: descendingLotusRotCap,
            upgradeKey: 'rotCap',
          },
        },
        {
          kind: 'setState',
          key: 'rotGained',
          value: { value: 1, stat: undefined, eqn: 'rotGained + 1' },
          condition: {
            kind: 'condition',
            condition: descendingLotusRotCapCondition,
            count: descendingLotusRotCap,
            upgradeKey: 'rotCap',
          },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'negate' }],
};

export const descendingLotus: Technique = {
  vfx: [descendingLotusVfx],
  name: 'Descending Lotus',
  icon,
  type: ['blossom', 'fist'],
  realm: 'coreFormation',
  dropletCost: 1,
  maxInstances: 1,
  disableCrystalDrop: true,
  costs: [{ buff: flow, amount: 5 }],
  tooltip:
    'Gain <name>Descending Lotus</name> and deal {damage.amount} damage, increased by <num>2%</num> per stack of any <name>Fungal</name>.',
  effects: [
    {
      kind: 'buffSelf',
      buff: descendingLotusBuff,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      amount: {
        value: 5.5,
        stat: 'power',
        eqn: `1 + 0.02 * ${flag(fungalBuffType)}`,
      },
    },
  ],
  upgradeMasteries: {
    rotCap: createMaxIncreaseUpgradeMap('rotCap', 'empowered', rot.name, 5),
  },
};
