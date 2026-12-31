import type { BattleBuff } from '../../../../types/battleArt';
import claw from '../../../../assets/monster/techniques/attack1.png';

export const ratascarScratches: BattleBuff = {
  name: 'Ratascar Scratches',
  icon: claw,
  canStack: true,
  stats: undefined,
  duration: { value: 5, stat: undefined },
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
          amount: { value: 0.035, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};
