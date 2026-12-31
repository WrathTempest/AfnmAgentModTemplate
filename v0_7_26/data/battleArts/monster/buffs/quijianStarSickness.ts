import type { BattleBuff } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';

export const quijianStarSickness: BattleBuff = {
  name: 'Quijian Star Sickness',
  icon: star,
  canStack: true,
  stats: { weakness: { value: 12, stat: undefined } },
  duration: { value: 7, stat: undefined },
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
          amount: { value: 0.025, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
