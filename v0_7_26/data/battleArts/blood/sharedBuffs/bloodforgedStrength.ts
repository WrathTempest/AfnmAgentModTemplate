import type { BattleBuff } from '../../../../types/battleArt';
import corruptingCutIcon from '../../../../assets/battleArts/blood/corruptingCut.png';

export const bloodforgedStrength: BattleBuff = {
  name: 'Bloodforged Strength',
  icon: corruptingCutIcon,
  school: 'blood',

  canStack: true,

  stats: {
    damageBoost: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 30, stat: undefined },
    },
  },
};
