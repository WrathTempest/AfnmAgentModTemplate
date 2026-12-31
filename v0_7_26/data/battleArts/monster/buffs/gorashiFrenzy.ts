import type { BattleBuff } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';

export const gorashiFrenzy: BattleBuff = {
  name: 'Gorashi Frenzy',
  icon: cry,
  canStack: true,
  stats: {
    damageBoost: { value: 5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 3, stat: undefined, scaling: 'stacks' },
  },
  maxStacks: { value: 8, stat: undefined },
};
