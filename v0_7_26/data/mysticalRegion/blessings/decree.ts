import { Blessing, Buff } from '../../../types';
import decreeIcon from '../../../assets/blessing/decree.png';
import disruptIcon from '../../../assets/blessing/disruptedAdministration.png';

const decreeBuff: Buff = {
  name: 'Decree',
  icon: decreeIcon,
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip: `After each technique gain a stack. When <num>8</num> stacks are reached gain <name>Imparted Decree</name> and reset stacks to <num>1</num>.<br>Additionally, at the end of each round <num>30%</num> chance to inflict <name>Disrupted Administration</name>.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 8,
      },
      buff: {
        name: 'Imparted Decree',
        icon: decreeIcon,
        canStack: false,
        stats: {
          damageBoost: {
            value: 100,
            stat: undefined,
          },
        },
        afterTechniqueEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'less',
        count: 8,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 8,
      },
      amount: {
        value: -7,
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'buffTarget',
      condition: {
        kind: 'chance',
        percentage: 30,
      },
      buff: {
        name: 'Disrupted Administration',
        icon: disruptIcon,
        canStack: false,
        stats: {
          vulnerability: {
            value: 20,
            stat: undefined,
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const decreeBlessing: Blessing = {
  buff: decreeBuff,
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
