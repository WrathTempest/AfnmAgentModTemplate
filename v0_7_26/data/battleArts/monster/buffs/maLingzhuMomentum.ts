import type { BattleBuff } from '../../../../types/battleArt';
import charge from '../../../../assets/monster/techniques/buff6.png';

export const maLingzhuMomentum: BattleBuff = {
  name: 'Ma Lingzhu Momentum',
  icon: charge,
  canStack: true,
  stats: {
    damageBoost: { value: 6.53, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 4, stat: undefined, scaling: 'stacks' },
  },
  maxStacks: { value: 8, stat: undefined },
};
