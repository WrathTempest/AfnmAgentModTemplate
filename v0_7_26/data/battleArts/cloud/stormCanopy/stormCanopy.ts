import type { BattleBuff } from '../../../../types/battleArt';
import gatheringSquallIcon from '../../../../assets/battleArts/cloud/gatheringSquall.png';

export const stormCanopy: BattleBuff = {
  name: 'Storm Canopy',
  icon: gatheringSquallIcon,
  school: 'cloud',

  canStack: true,

  stats: {
    damageBoost: {
      value: 1.57,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
