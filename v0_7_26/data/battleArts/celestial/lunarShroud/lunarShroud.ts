import type { BattleBuff } from '../../../../types/battleArt';
import nightweavingRayIcon from '../../../../assets/battleArts/celestial/nightweavingRay.png';

export const lunarShroud: BattleBuff = {
  name: 'Lunar Shroud',
  icon: nightweavingRayIcon,
  school: 'celestial',

  canStack: true,

  stats: {
    actionSpeed: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 15, stat: undefined },
    },
  },
};
