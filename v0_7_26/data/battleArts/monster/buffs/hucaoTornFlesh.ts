import type { BattleBuff } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';

export const hucaoTornFlesh: BattleBuff = {
  name: 'Hucao Torn Flesh',
  icon: fang,
  canStack: true,
  stats: undefined,
  duration: { value: 4, stat: undefined },
  maxStacks: { value: 8, stat: undefined },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      source: 'applier',
      effects: [
        {
          kind: 'damage',
          damageType: 'corrupt',
          amount: { value: 0.0737, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
