import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/weapon/guidingSword.png';

export const edgeDirectives: BattleBuff = {
  name: 'Edge Directives',
  icon,
  school: 'weapon',
  canStack: true,
  ownedStats: {
    family: 'flyingBlades',
    label: 'your flying swords',
    stats: {
      actionSpeed: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
        max: { value: 10, stat: undefined },
      },
    },
  },
};
