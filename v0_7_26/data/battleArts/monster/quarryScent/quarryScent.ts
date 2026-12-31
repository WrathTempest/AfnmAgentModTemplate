import type { BattleBuff } from '../../../../types/battleArt';
import barbSpitIcon from '../../../../assets/battleArts/monster/barbSpit.png';

export const quarryScent: BattleBuff = {
  name: 'Quarry Scent',
  icon: barbSpitIcon,
  school: 'none',

  canStack: true,
  stats: {
    vulnerability: {
      value: 3.85,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 20, stat: undefined },
    },
  },
};
