import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/cloud/gatheringSquall.png';

export const stormMantle: BattleBuff = {
  name: 'Storm Mantle',
  icon,
  canStack: true,

  stats: {
    damageBoost: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};
