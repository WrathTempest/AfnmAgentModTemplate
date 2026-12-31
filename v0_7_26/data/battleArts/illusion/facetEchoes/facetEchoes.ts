import type { BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/techniques/illusion/CrystalForm.png';
export const facetEchoes: BattleBuff = {
  name: 'Facet Echoes',
  icon,
  school: 'illusion',
  canStack: true,
  stats: {
    actionSpeed: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
