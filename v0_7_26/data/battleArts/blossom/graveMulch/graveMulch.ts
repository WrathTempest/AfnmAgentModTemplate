import type { BattleBuff } from '../../../../types/battleArt';
import sporeBearingThornIcon from '../../../../assets/battleArts/blossom/sporeBearingThorn.png';

export const graveMulch: BattleBuff = {
  name: 'Grave Mulch',
  icon: sporeBearingThornIcon,
  school: 'blossom',

  canStack: true,
  ownedStats: {
    family: 'fungalSites',
    label: 'your fungi',
    stats: {
      damageReduction: {
        value: 1.54,
        stat: undefined,
        scaling: 'stacks',
        max: { value: 20, stat: undefined },
      },
    },
  },
};
