import { Blessing, Buff } from '../../../types';
import mandateIcon from '../../../assets/blessing/mandate.png';
import overreachIcon from '../../../assets/blessing/overreachingMandate.png';

const mandateBuff: Buff = {
  name: 'Mandate',
  icon: mandateIcon,
  canStack: true,
  tooltip: `At the end of each round gain a stack.<br>Additionally, <num>30%</num> chance to inflict <name>Overreaching Mandate</name>.`,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onStackGainEffects: [
    {
      kind: 'buffTarget',
      condition: {
        kind: 'chance',
        percentage: 30,
      },
      buff: {
        name: 'Overreaching Mandate',
        icon: overreachIcon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.1,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const mandateBlessing: Blessing = {
  buff: mandateBuff,
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
