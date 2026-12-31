import { Blessing, Buff } from '../../../types';
import edictIcon from '../../../assets/blessing/edict.png';
import forbiddenIcon from '../../../assets/blessing/forbiddenAid.png';

const edictBuff: Buff = {
  name: 'Edict',
  icon: edictIcon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Forbidden Aid',
        icon: forbiddenIcon,
        canStack: true,
        stats: {
          healingBoost: {
            value: -2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: -50,
              stat: undefined,
            },
          },
          barrierBoost: {
            value: -2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: -50,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const edictBlessing: Blessing = {
  buff: edictBuff,
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
