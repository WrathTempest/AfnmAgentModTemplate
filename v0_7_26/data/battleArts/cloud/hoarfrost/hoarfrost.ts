import type { BattleBuff } from '../../../../types/battleArt';
import frostShardIcon from '../../../../assets/battleArts/cloud/frostShard.png';

export const hoarfrost: BattleBuff = {
  name: 'Hoarfrost',
  icon: frostShardIcon,
  school: 'cloud',

  canStack: true,

  stats: {
    actionSpeed: {
      value: 1.34,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
