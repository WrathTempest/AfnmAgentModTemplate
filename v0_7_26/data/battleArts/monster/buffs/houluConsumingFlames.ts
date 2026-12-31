import type { BattleBuff } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';

export const houluConsumingFlames: BattleBuff = {
  name: 'Houlu Consuming Flames',
  icon: fire,
  canStack: true,
  stats: undefined,
  duration: { value: 8, stat: undefined },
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
          amount: { value: 0.0685, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
