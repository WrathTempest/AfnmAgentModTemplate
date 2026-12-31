import type { BattleBuff } from '../../../../types/battleArt';
import frostShardIcon from '../../../../assets/battleArts/cloud/frostShard.png';

export const frostbite: BattleBuff = {
  name: 'Frostbite',
  icon: frostShardIcon,
  school: 'cloud',

  canStack: true,

  stats: {
    vulnerability: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 30, stat: undefined },
    },
  },
};
