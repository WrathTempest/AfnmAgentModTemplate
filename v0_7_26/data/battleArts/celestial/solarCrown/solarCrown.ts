import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/sunweavingRay.png';
export const solarCrown: BattleBuff = {
  name: 'Solar Crown',
  icon,
  school: 'celestial',
  canStack: true,
  stats: {
    damageBoost: {
      value: 0.588,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 15, stat: undefined },
    },
  },
};
